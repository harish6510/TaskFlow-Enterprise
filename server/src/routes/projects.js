const express = require('express');
const prisma = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects - Get projects accessible by user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    let whereClause = {};
    if (!isAdmin) {
      whereClause = {
        OR: [
          { ownerId: userId },
          { members: { some: { userId: userId } } }
        ]
      };
    }

    const projects = await prisma.project.findMany({
      where: whereClause,
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatarUrl: true }
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true, role: true }
            }
          }
        },
        _count: {
          select: { tasks: true, members: true }
        },
        tasks: {
          select: { status: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Format output with progress calculation
    const formattedProjects = projects.map(project => {
      const totalTasks = project.tasks.length;
      const completedTasks = project.tasks.filter(t => t.status === 'DONE').length;
      const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return {
        ...project,
        totalTasks,
        completedTasks,
        progressPercent
      };
    });

    res.json(formattedProjects);
  } catch (error) {
    console.error('Fetch projects error:', error);
    res.status(500).json({ message: 'Error fetching projects' });
  }
});

// GET /api/projects/:id - Project details with tasks and members
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatarUrl: true }
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true, role: true }
            }
          }
        },
        tasks: {
          include: {
            assignee: {
              select: { id: true, name: true, avatarUrl: true }
            },
            creator: {
              select: { id: true, name: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Access check: Admin or owner or member
    const isOwner = project.ownerId === req.user.id;
    const isMember = project.members.some(m => m.userId === req.user.id);
    const isAdmin = req.user.role === 'ADMIN';

    if (!isAdmin && !isOwner && !isMember) {
      return res.status(403).json({ message: 'Access denied: You are not a member of this project' });
    }

    const totalTasks = project.tasks.length;
    const completedTasks = project.tasks.filter(t => t.status === 'DONE').length;
    const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      ...project,
      totalTasks,
      completedTasks,
      progressPercent
    });
  } catch (error) {
    console.error('Get project detail error:', error);
    res.status(500).json({ message: 'Error fetching project details' });
  }
});

// POST /api/projects - Create new project
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, dueDate, status, memberIds } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        status: status || 'IN_PROGRESS',
        dueDate: dueDate ? new Date(dueDate) : null,
        ownerId: req.user.id,
        members: {
          create: Array.isArray(memberIds)
            ? memberIds.map(userId => ({ userId }))
            : []
        }
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        members: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } }
      }
    });

    res.status(201).json(project);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Error creating project' });
  }
});

// PUT /api/projects/:id - Update project
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, status, dueDate } = req.body;

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // RBAC: Only Admin or Project Owner can edit project info
    if (req.user.role !== 'ADMIN' && existing.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied: Only project owner or Admin can modify project details' });
    }

    const updated = await prisma.project.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(status && { status }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null })
      }
    });

    res.json(updated);
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Error updating project' });
  }
});

// DELETE /api/projects/:id - Delete project (Admin or Project Owner)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role !== 'ADMIN' && existing.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied: Only project owner or Admin can delete project' });
    }

    await prisma.project.delete({ where: { id } });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Error deleting project' });
  }
});

// POST /api/projects/:id/members - Add member to project
router.post('/:id/members', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }

    const existingMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: { projectId: id, userId }
      }
    });

    if (existingMember) {
      return res.status(400).json({ message: 'User is already a project member' });
    }

    const member = await prisma.projectMember.create({
      data: {
        projectId: id,
        userId
      },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } }
      }
    });

    res.status(201).json(member);
  } catch (error) {
    console.error('Add project member error:', error);
    res.status(500).json({ message: 'Error adding project member' });
  }
});

// DELETE /api/projects/:id/members/:userId - Remove member from project
router.delete('/:id/members/:userId', authenticateToken, async (req, res) => {
  try {
    const { id, userId } = req.params;

    await prisma.projectMember.deleteMany({
      where: {
        projectId: id,
        userId
      }
    });

    res.json({ message: 'Member removed from project' });
  } catch (error) {
    console.error('Remove project member error:', error);
    res.status(500).json({ message: 'Error removing member' });
  }
});

module.exports = router;
