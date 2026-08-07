const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Check if users exist
  const count = await prisma.user.count();
  if (count > 0) {
    console.log('Database already contains data, skipping seed.');
    return;
  }

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const memberPassword = await bcrypt.hash('member123', 10);

  // 1. Create Admin User
  const admin = await prisma.user.create({
    data: {
      name: 'Alex Rivera (Admin)',
      email: 'admin@taskflow.com',
      password: hashedPassword,
      role: 'ADMIN',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex'
    }
  });

  // 2. Create Team Members
  const member1 = await prisma.user.create({
    data: {
      name: 'Sarah Chen',
      email: 'sarah@taskflow.com',
      password: memberPassword,
      role: 'MEMBER',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah'
    }
  });

  const member2 = await prisma.user.create({
    data: {
      name: 'Marcus Vance',
      email: 'marcus@taskflow.com',
      password: memberPassword,
      role: 'MEMBER',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus'
    }
  });

  const member3 = await prisma.user.create({
    data: {
      name: 'Elena Rostova',
      email: 'elena@taskflow.com',
      password: memberPassword,
      role: 'MEMBER',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena'
    }
  });

  // 3. Create Sample Projects
  const project1 = await prisma.project.create({
    data: {
      name: 'Cloud Infrastructure Migration',
      description: 'Migrating legacy monolith services to AWS ECS microservices with automated CI/CD pipelines.',
      status: 'IN_PROGRESS',
      ownerId: admin.id,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 days
      members: {
        create: [
          { userId: member1.id },
          { userId: member2.id }
        ]
      }
    }
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Mobile App Redesign v2.0',
      description: 'Overhauling UI design system, introducing dark mode, and improving onboarding experience.',
      status: 'PLANNING',
      ownerId: admin.id,
      dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      members: {
        create: [
          { userId: member2.id },
          { userId: member3.id }
        ]
      }
    }
  });

  const project3 = await prisma.project.create({
    data: {
      name: 'Customer Portal Security Audit',
      description: 'Penetration testing, OAuth2 integration, and compliance verification for enterprise clients.',
      status: 'IN_PROGRESS',
      ownerId: member1.id,
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // Overdue!
      members: {
        create: [
          { userId: admin.id },
          { userId: member3.id }
        ]
      }
    }
  });

  // 4. Create Sample Tasks
  await prisma.task.createMany({
    data: [
      {
        title: 'Provision Terraform VPC & Subnets',
        description: 'Set up multi-AZ VPC, public and private subnets with NAT gateways.',
        status: 'DONE',
        priority: 'HIGH',
        projectId: project1.id,
        assigneeId: member1.id,
        creatorId: admin.id,
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Containerize Express API Microservices',
        description: 'Create multi-stage Dockerfiles and optimize image size.',
        status: 'IN_PROGRESS',
        priority: 'URGENT',
        projectId: project1.id,
        assigneeId: member2.id,
        creatorId: admin.id,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Figma Component Library Specs',
        description: 'Design dark theme color tokens and interactive button variants.',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        projectId: project2.id,
        assigneeId: member3.id,
        creatorId: admin.id,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Implement OAuth2 PKCE Flow',
        description: 'Audit existing JWT storage mechanism and upgrade to httpOnly cookies / PKCE flow.',
        status: 'IN_REVIEW',
        priority: 'URGENT',
        projectId: project3.id,
        assigneeId: member1.id,
        creatorId: member1.id,
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // Overdue
      },
      {
        title: 'Penetration Testing Vulnerability Scan',
        description: 'Run automated OWASP ZAP scans and resolve high-risk findings.',
        status: 'TODO',
        priority: 'HIGH',
        projectId: project3.id,
        assigneeId: member3.id,
        creatorId: admin.id,
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
      }
    ]
  });

  console.log('✅ Seed completed successfully!');
  console.log('🔑 Credentials for demo testing:');
  console.log('   Admin:  admin@taskflow.com / admin123');
  console.log('   Member: sarah@taskflow.com / member123');
}

main()
  .catch((e) => {
    console.error('Error seeding DB:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
