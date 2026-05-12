import { PrismaClient, Role, TaskPriority, TaskStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password@123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@smartbiz.local' },
    update: {},
    create: {
      email: 'admin@smartbiz.local',
      password,
      firstName: 'System',
      lastName: 'Admin',
      role: Role.ADMIN,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@smartbiz.local' },
    update: {},
    create: {
      email: 'manager@smartbiz.local',
      password,
      firstName: 'Team',
      lastName: 'Manager',
      role: Role.MANAGER,
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: 'employee@smartbiz.local' },
    update: {},
    create: {
      email: 'employee@smartbiz.local',
      password,
      firstName: 'John',
      lastName: 'Employee',
      role: Role.EMPLOYEE,
    },
  });

  const department = await prisma.department.upsert({
    where: { name: 'Operations' },
    update: {},
    create: {
      name: 'Operations',
      description: 'Core operations team',
      managerId: manager.id,
    },
  });

  await prisma.employeeProfile.upsert({
    where: { userId: manager.id },
    update: {},
    create: {
      userId: manager.id,
      departmentId: department.id,
      dateOfJoining: new Date('2024-01-10'),
      phone: '+1234567890',
    },
  });

  await prisma.employeeProfile.upsert({
    where: { userId: employee.id },
    update: {},
    create: {
      userId: employee.id,
      departmentId: department.id,
      dateOfJoining: new Date('2024-03-10'),
      phone: '+1234567891',
    },
  });

  await prisma.task.create({
    data: {
      title: 'Prepare Monthly Ops Report',
      description: 'Compile attendance and KPI data for April.',
      assigneeId: employee.id,
      creatorId: manager.id,
      departmentId: department.id,
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      priority: TaskPriority.HIGH,
      status: TaskStatus.IN_PROGRESS,
    },
  });

  await prisma.announcement.create({
    data: {
      title: 'Welcome to Smart Business Management System',
      content: 'Use your assigned credentials to log in and start tracking tasks.',
      createdBy: admin.id,
    },
  });
}

main()
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
