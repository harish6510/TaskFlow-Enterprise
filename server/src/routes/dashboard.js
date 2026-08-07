const express = require('express');
const prisma = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/stats - Dashboard analytics & overview
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    let projectWhere = {};
    let taskWhere = {};

    if (!isAdmin) {
      projectWhere = {
        OR: [
          { ownerId: userId },
          { members: { some: { userId: userId } } }
        ]
      };

      taskWhere = {
        project: projectWhere
      };
    }

    const now = new Date();

    const [
      totalProjects,
      totalTasks,
      todoTasks,
      inProgressTasks,
      inReviewTasks,
      completedTasks,
      overdueTasks,
      myAssignedTasksCount,
      urgentTasks,
      recentTasks
    ] = await Promise.all([
      prisma.project.count({ where: projectWhere }),
      prisma.task.count({ where: taskWhere }),
      prisma.task.count({ where: { ...taskWhere, status: 'TODO' } }),
      prisma.task.count({ where: { ...taskWhere, status: 'IN_PROGRESS' } }),
      prisma.task.count({ where: { ...taskWhere, status: 'IN_REVIEW' } }),
      prisma.task.count({ where: { ...taskWhere, status: 'DONE' } }),
      prisma.task.count({
        where: {
          ...taskWhere,
          status: { not: 'DONE' },
          dueDate: { lt: now }
        }
      }),
      prisma.task.count({ where: { ...taskWhere, assigneeId: userId } }),
      prisma.task.findMany({
        where: {
          ...taskWhere,
          priority: { in: ['HIGH', 'URGENT'] },
          status: { not: 'DONE' }
        },
        include: {
          project: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true, avatarUrl: true } }
        },
        take: 5,
        orderBy: { dueDate: 'asc' }
      }),
      prisma.task.findMany({
        where: taskWhere,
        include: {
          project: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true, avatarUrl: true } }
        },
        take: 6,
        orderBy: { createdAt: 'desc' }
      })
    ]);

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      totalProjects,
      totalTasks,
      todoTasks,
      inProgressTasks,
      inReviewTasks,
      completedTasks,
      overdueTasks,
      myAssignedTasksCount,
      completionRate,
      urgentTasks,
      recentTasks
    });
  } catch (error) {
    console.error('Fetch dashboard stats error:', error);
    res.status(500).json({ message: 'Error fetching dashboard statistics' });
  }
});

module.exports = router;
