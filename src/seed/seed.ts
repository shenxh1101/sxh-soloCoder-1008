import { NestFactory } from '@nestjs/core';
import { DataSource, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dayjs from 'dayjs';
import { AppModule } from '../app.module';
import { User } from '../modules/auth/entities/user.entity';
import { Role } from '../common/enums/role.enum';
import { Student } from '../modules/student/entities/student.entity';
import { RegistrationSource } from '../common/enums/source.enum';
import { Course } from '../modules/course/entities/course.entity';
import { CourseType } from '../common/enums/course-type.enum';
import { ScheduleClass } from '../modules/schedule/entities/schedule.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  console.log('开始初始化种子数据...');

  await seedUsers(dataSource);
  await seedStudents(dataSource);
  const courseIds = await seedCourses(dataSource);
  await seedSchedules(dataSource, courseIds);

  console.log('种子数据初始化完成！');
  await app.close();
}

async function seedUsers(dataSource: DataSource) {
  console.log('正在创建用户...');
  const userRepository = dataSource.getRepository(User);

  const existingAdmin = await userRepository.findOne({ where: { username: 'admin' } });
  if (existingAdmin) {
    console.log('管理员用户已存在，跳过创建');
    return;
  }

  const hashedPassword = await bcrypt.hash('admin123', 10);

  const users = [
    {
      username: 'admin',
      password: hashedPassword,
      name: '系统管理员',
      phone: '13800138000',
      email: 'admin@example.com',
      role: Role.ADMIN,
      campus: '总部',
    },
    {
      username: 'teacher1',
      password: await bcrypt.hash('teacher123', 10),
      name: '张老师',
      phone: '13800138001',
      email: 'teacher1@example.com',
      role: Role.TEACHER,
      campus: '朝阳校区',
    },
    {
      username: 'teacher2',
      password: await bcrypt.hash('teacher123', 10),
      name: '李老师',
      phone: '13800138002',
      email: 'teacher2@example.com',
      role: Role.TEACHER,
      campus: '海淀校区',
    },
    {
      username: 'staff1',
      password: await bcrypt.hash('staff123', 10),
      name: '王助教',
      phone: '13800138003',
      email: 'staff1@example.com',
      role: Role.STAFF,
      campus: '朝阳校区',
    },
  ];

  for (const userData of users) {
    const user = userRepository.create(userData);
    await userRepository.save(user);
    console.log(`创建用户: ${user.username} (${user.name})`);
  }
}

async function seedStudents(dataSource: DataSource) {
  console.log('正在创建学员...');
  const studentRepository = dataSource.getRepository(Student);

  const existingCount = await studentRepository.count();
  if (existingCount > 0) {
    console.log('学员数据已存在，跳过创建');
    return;
  }

  const firstNames = ['张', '李', '王', '刘', '陈', '杨', '黄', '赵', '周', '吴'];
  const lastNames = ['伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋'];
  const sources = Object.values(RegistrationSource);
  const campuses = ['朝阳校区', '海淀校区', '西城校区'];
  const tags = ['VIP', '新生', '老生', '优秀学员', '需跟进', '补课'];

  const students: Partial<Student>[] = [];
  for (let i = 1; i <= 20; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = firstName + lastName;
    const phone = `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`;
    
    const studentTags = [];
    if (Math.random() > 0.5) {
      studentTags.push(tags[Math.floor(Math.random() * tags.length)]);
    }
    if (Math.random() > 0.7) {
      studentTags.push(tags[Math.floor(Math.random() * tags.length)]);
    }

    const totalHours = Math.floor(Math.random() * 100) + 10;
    const consumedHours = Math.floor(Math.random() * totalHours);

    students.push({
      name,
      gender: Math.random() > 0.5 ? 'male' : 'female',
      birthday: dayjs().subtract(Math.floor(Math.random() * 15) + 5, 'year').toDate(),
      phone,
      backupPhone: Math.random() > 0.5 ? `139${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}` : null,
      wechat: `wx_${phone}`,
      email: `student${i}@example.com`,
      emergencyContact: firstName + '家长',
      emergencyPhone: `137${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      tags: studentTags.join(','),
      source: sources[Math.floor(Math.random() * sources.length)],
      campus: campuses[Math.floor(Math.random() * campuses.length)],
      address: `北京市${campuses[Math.floor(Math.random() * campuses.length)]}某某街道${i}号`,
      remark: Math.random() > 0.7 ? '该学员学习认真，进步明显' : null,
      totalHours,
      consumedHours,
      remainingHours: totalHours - consumedHours,
      arrearsAmount: Math.random() > 0.7 ? Math.floor(Math.random() * 5000) : 0,
      isActive: true,
    });
  }

  for (const s of students) {
    const student = studentRepository.create(s);
    await studentRepository.save(student);
    console.log(`创建学员: ${student.name}`);
  }
}

async function seedCourses(dataSource: DataSource): Promise<string[]> {
  console.log('正在创建课程...');
  const courseRepository = dataSource.getRepository(Course);
  const userRepository = dataSource.getRepository(User);

  const existingCount = await courseRepository.count();
  if (existingCount > 0) {
    console.log('课程数据已存在，跳过创建');
    const courses = await courseRepository.find({ select: ['id'] });
    return courses.map(c => c.id);
  }

  const teachers = await userRepository.find({ where: { role: Role.TEACHER } });

  const courseData = [
    {
      name: '少儿英语启蒙班',
      description: '针对4-6岁儿童的英语启蒙课程，培养语感和学习兴趣',
      type: CourseType.SMALL_GROUP,
      duration: 45,
      capacity: 8,
      price: 150,
      campus: '朝阳校区',
      classroom: 'A101',
      teacherId: teachers[0].id,
      maxAdvanceDays: 14,
      minAdvanceHours: 24,
      cancelAdvanceHours: 12,
      tags: '英语,少儿,启蒙',
      availableTimes: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '10:30' },
        { dayOfWeek: 3, startTime: '16:00', endTime: '17:30' },
        { dayOfWeek: 6, startTime: '10:00', endTime: '11:30' },
      ],
    },
    {
      name: '小学数学思维训练',
      description: '锻炼数学思维能力，培养逻辑推理能力',
      type: CourseType.SMALL_GROUP,
      duration: 60,
      capacity: 10,
      price: 120,
      campus: '海淀校区',
      classroom: 'B201',
      teacherId: teachers[1].id,
      maxAdvanceDays: 14,
      minAdvanceHours: 24,
      cancelAdvanceHours: 12,
      tags: '数学,思维训练,小学',
      availableTimes: [
        { dayOfWeek: 2, startTime: '17:00', endTime: '18:30' },
        { dayOfWeek: 4, startTime: '17:00', endTime: '18:30' },
        { dayOfWeek: 7, startTime: '09:00', endTime: '10:30' },
      ],
    },
    {
      name: '一对一钢琴课',
      description: '个性化钢琴教学，从零开始系统学习',
      type: CourseType.ONE_ON_ONE,
      duration: 60,
      capacity: 1,
      price: 300,
      campus: '朝阳校区',
      classroom: 'C301',
      teacherId: teachers[0].id,
      maxAdvanceDays: 30,
      minAdvanceHours: 48,
      cancelAdvanceHours: 24,
      tags: '钢琴,一对一,音乐',
      availableTimes: [
        { dayOfWeek: 1, startTime: '14:00', endTime: '20:00' },
        { dayOfWeek: 3, startTime: '14:00', endTime: '20:00' },
        { dayOfWeek: 5, startTime: '14:00', endTime: '20:00' },
        { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' },
      ],
    },
    {
      name: '初中物理冲刺班',
      description: '针对中考物理的系统复习和冲刺',
      type: CourseType.LARGE_GROUP,
      duration: 90,
      capacity: 20,
      price: 180,
      campus: '海淀校区',
      classroom: 'D401',
      teacherId: teachers[1].id,
      maxAdvanceDays: 7,
      minAdvanceHours: 12,
      cancelAdvanceHours: 6,
      tags: '物理,初中,中考',
      availableTimes: [
        { dayOfWeek: 6, startTime: '14:00', endTime: '16:00' },
        { dayOfWeek: 7, startTime: '14:00', endTime: '16:00' },
      ],
    },
    {
      name: '创意美术班',
      description: '培养创造力和审美能力，多种绘画材料体验',
      type: CourseType.SMALL_GROUP,
      duration: 90,
      capacity: 12,
      price: 100,
      campus: '西城校区',
      classroom: 'E501',
      teacherId: teachers[0].id,
      maxAdvanceDays: 14,
      minAdvanceHours: 24,
      cancelAdvanceHours: 12,
      tags: '美术,创意,手工',
      availableTimes: [
        { dayOfWeek: 6, startTime: '09:00', endTime: '11:00' },
        { dayOfWeek: 7, startTime: '09:00', endTime: '11:00' },
      ],
    },
  ];

  const courseIds: string[] = [];
  for (const data of courseData) {
    const course = courseRepository.create({
      ...data,
      tags: data.tags,
    });
    const saved = await courseRepository.save(course);
    courseIds.push(saved.id);
    console.log(`创建课程: ${course.name}`);
  }

  return courseIds;
}

async function seedSchedules(dataSource: DataSource, courseIds: string[]) {
  console.log('正在创建排课...');
  const scheduleRepository = dataSource.getRepository(ScheduleClass);
  const courseRepository = dataSource.getRepository(Course);

  const existingCount = await scheduleRepository.count();
  if (existingCount > 0) {
    console.log('排课数据已存在，跳过创建');
    return;
  }

  const courses = await courseRepository.find({ where: { id: In(courseIds) }, relations: ['teacher'] });

  const now = dayjs();
  const schedules: Partial<ScheduleClass>[] = [];

  for (let i = 0; i < 20; i++) {
    const course = courses[Math.floor(Math.random() * courses.length)];
    const daysAhead = Math.floor(Math.random() * 14);
    const hour = 9 + Math.floor(Math.random() * 10);
    const startTime = now.add(daysAhead, 'day').hour(hour).minute(0).second(0);
    const endTime = startTime.add(course.duration, 'minute');

    schedules.push({
      courseId: course.id,
      teacherId: course.teacherId,
      startTime: startTime.toDate(),
      endTime: endTime.toDate(),
      capacity: course.capacity,
      bookedCount: Math.floor(Math.random() * (course.capacity + 1)),
      waitlistCount: Math.floor(Math.random() * 3),
      classroom: course.classroom,
      campus: course.campus,
      remark: Math.random() > 0.8 ? '请注意携带教材' : null,
      isCancelled: false,
      isCompleted: daysAhead < 0,
    });
  }

  for (const s of schedules) {
    const schedule = scheduleRepository.create(s);
    await scheduleRepository.save(schedule);
    console.log(`创建排课: ${dayjs(schedule.startTime).format('YYYY-MM-DD HH:mm')}`);
  }
}

bootstrap().catch(err => {
  console.error('种子数据初始化失败:', err);
  process.exit(1);
});
