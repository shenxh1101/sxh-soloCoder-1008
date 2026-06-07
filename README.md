# 培训机构课程预约和提醒管理系统

## 项目简介

本项目是一个面向培训机构的后端服务，用于统一管理课程预约和提醒。系统对外提供学员、课程、排课、通知、课时变动、统计、课时包、订单、欠费事件、校区十类核心能力，支持完整的业务流程管理。

## 技术栈

- **框架**: NestJS 10.x
- **数据库**: MySQL 8.0+
- **ORM**: TypeORM 0.3.x
- **认证**: JWT + Passport.js
- **任务调度**: NestJS Schedule
- **API 文档**: Swagger/OpenAPI
- **参数校验**: Class-Validator + Class-Transformer
- **日期处理**: Day.js
- **密码加密**: bcrypt
- **事务管理**: TypeORM QueryRunner
- **并发控制**: 悲观锁 (Pessimistic Write Lock)

## 功能模块

### 1. 学员管理
- 创建学员档案（姓名、联系方式、标签、报名来源等）
- 学员信息的增删改查
- 学员停用/启用（软删除，保留历史数据）
- 课时充值与消耗管理
- **课时包购买（支持选择课时包，自动创建订单并完成支付）**
- 欠费学员查询
- 标签统计与管理
- 课时变动流水记录

### 2. 课程管理
- 课程设置（班型、课时、容量、任课老师）
- 可预约时间配置
- 上课提醒时间配置（按课程自定义提前小时数）
- 课程标签管理
- 老师列表查询

### 3. 校区管理
- 校区创建与管理
- **校区级默认提醒时间配置**
- **校区级低余额阈值配置**
- 校区启用/停用

### 4. 课时包管理
- 课时包创建（购买课时、赠送课时、价格）
- 通用包/校区专属包设置
- 课时包启用/停用
- 按校区查询可用课时包

### 5. 课时订单管理
- 订单创建（记录购买课时、赠送课时、订单金额、优惠金额）
- **订单支付（事务+悲观锁，防重复提交和并发支付）**
- 订单取消/退款
- 支付状态追踪（待支付、已支付、已取消、已退款）
- 操作人记录
- 按学员/状态/时间范围查询订单

### 6. 排课管理
- 排课创建与管理
- 可预约空位查询
- 课程预约提交
- **候补队列管理（自动转正，课时不足时记录欠费事件并继续处理）**
- 调课、请假、取消预约
- 学员签到与缺勤标记
- 取消排课时自动恢复学员课时并记录流水
- **停用学员历史预约正常处理（不报错）**

### 7. 通知管理
- **上课提醒（优先级：课程配置 > 校区配置 > 系统默认，默认24小时）**
- 候补转正通知（课时不足时记录欠费提示并继续处理）
- 欠费提醒（每7天一次）
- 课后反馈邀请（课后4小时）
- 课程取消/调课通知
- 通知已读标记
- **手动触发上课提醒（防重复，同一节课同一学员只发一次）**

### 8. 欠费事件管理
- **自动记录欠费/低余额事件（候补转正失败、预约失败、余额低于阈值）**
- **事件状态流转：未处理 → 已联系 → 已缴费**
- **充值后自动标记相关欠费事件为已处理**
- 欠费事件查询（按学员、状态、类型、时间范围）
- 欠费统计（欠费学员数、待跟进金额）

### 9. 课时变动记录
- 记录每次课时增减（充值、预约、取消、请假、调课、排课取消、手动调整、课时包购买）
- 支持按学员、类型、日期范围查询
- 统计总充值、总消耗、总退还、净消耗
- **变动前后余额准确计算（事务中读最新值）**
- **按时间顺序还原余额变化（默认升序排列）**
- **余额重新计算工具（修复数据一致性）**

### 10. 统计分析
- 到课率统计（只算已签到，未签到的已预约不算已到课）
- 请假率统计（按状态精确计算）
- 缺勤率统计（按状态精确计算）
- 取消数统计（按状态精确计算）
- 老师课时统计（排除已取消排课）
- 班级满员情况统计
- 学员课时消耗统计（只算已签到，排除已取消排课）
- **欠费统计（欠费学员数、待跟进金额、各状态事件数）**
- 综合统计数据（与明细口径一致）
- 每日趋势统计（与明细口径一致）
- 多维度筛选（日期、校区、课程、老师、学员），所有接口口径统一

## 快速开始

### 环境要求

- Node.js >= 16.x
- MySQL >= 8.0
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 数据库配置

1. 创建 MySQL 数据库：

```sql
CREATE DATABASE training_institution CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 复制并修改环境配置文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库连接信息：

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=training_institution
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
```

### 数据库初始化

```bash
# 执行 SQL 初始化脚本
mysql -u root -p training_institution < src/seed/init.sql
```

### 填充种子数据

```bash
npm run seed
```

种子数据会创建以下默认账号：

| 用户名 | 密码 | 角色 | 说明 |
|--------|------|------|------|
| admin | admin123 | ADMIN | 系统管理员 |
| teacher1 | teacher123 | TEACHER | 张老师（朝阳校区） |
| teacher2 | teacher123 | TEACHER | 李老师（海淀校区） |
| staff1 | staff123 | STAFF | 王助教（朝阳校区） |

同时会创建：
- 20 个示例学员
- 5 门示例课程
- 20 个示例排课
- 示例校区和课时包

### 启动服务

```bash
# 开发模式
npm run start:dev

# 构建
npm run build

# 生产模式
npm run start:prod
```

### 访问 API 文档

启动服务后，访问 Swagger 文档：

```
http://localhost:3000/docs
```

## 角色权限说明

| 角色 | 权限说明 |
|------|----------|
| ADMIN | 所有权限，包括用户管理、数据删除、任务触发 |
| TEACHER | 查看学员、课程、排课，签到管理，查看统计 |
| STAFF | 学员管理、课程查看、排课预约、通知管理、课时包购买、订单管理 |

## API 接口说明

所有接口前缀：`/api`

需要认证的接口需在请求头中携带：
```
Authorization: Bearer <token>
```

### 认证模块

#### 1. 用户登录
- **接口**: `POST /api/auth/login`
- **权限**: 公开
- **请求体**:
```json
{
  "username": "admin",
  "password": "admin123"
}
```
- **响应**:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "username": "admin",
    "name": "系统管理员",
    "role": "admin",
    "campus": "总部"
  }
}
```

#### 2. 用户注册
- **接口**: `POST /api/auth/register`
- **权限**: ADMIN
- **请求体**:
```json
{
  "username": "teacher3",
  "password": "password123",
  "name": "王老师",
  "phone": "13800138004",
  "email": "teacher3@example.com",
  "role": "teacher",
  "campus": "朝阳校区"
}
```

#### 3. 获取当前用户信息
- **接口**: `GET /api/auth/profile`
- **权限**: 已登录用户

---

### 学员管理模块

#### 1. 创建学员档案
- **接口**: `POST /api/students`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "name": "张三",
  "gender": "male",
  "birthday": "2015-01-15",
  "phone": "13812345678",
  "backupPhone": "13912345678",
  "wechat": "zhangsan_wx",
  "email": "zhangsan@example.com",
  "emergencyContact": "张家长",
  "emergencyPhone": "13712345678",
  "tags": ["VIP", "新生"],
  "source": "online_ad",
  "campus": "朝阳校区",
  "address": "北京市朝阳区某某街道1号",
  "remark": "该学员学习认真",
  "totalHours": 50
}
```

#### 2. 分页查询学员列表
- **接口**: `GET /api/students`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**:
  - `page`: 页码，默认 1
  - `pageSize`: 每页条数，默认 10
  - `name`: 姓名模糊查询
  - `phone`: 手机号模糊查询
  - `tag`: 标签查询
  - `source`: 报名来源
  - `campus`: 校区
  - `isActive`: 是否启用（不传则默认只显示已启用）

#### 3. 获取所有学员标签
- **接口**: `GET /api/students/tags`
- **权限**: ADMIN, STAFF, TEACHER

#### 4. 获取欠费学员列表
- **接口**: `GET /api/students/arrears`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**: `campus` (可选)

#### 5. 获取学员详情
- **接口**: `GET /api/students/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 6. 更新学员信息
- **接口**: `PUT /api/students/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 7. 停用学员（软删除）
- **接口**: `DELETE /api/students/:id`
- **权限**: ADMIN
- **说明**: 不会真正删除数据，只是标记为未启用，已有预约记录保留

#### 8. 启用学员
- **接口**: `POST /api/students/:id/activate`
- **权限**: ADMIN, STAFF

#### 9. 学员课时充值
- **接口**: `POST /api/students/:id/recharge`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "hours": 30,
  "remark": "续费充值"
}
```
- **说明**: 充值成功后自动记录课时变动流水

#### 10. 学员购买课时包
- **接口**: `POST /api/students/:id/purchase-package`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "packageId": "package-uuid",
  "amount": 4500,
  "discountAmount": 0,
  "paymentMethod": "cash",
  "transactionId": "pay123456",
  "remark": "购买年卡套餐"
}
```
- **说明**: 自动创建订单并完成支付，课时自动到账，相关欠费事件自动标记为已处理

---

### 课程管理模块

#### 1. 创建课程
- **接口**: `POST /api/courses`
- **权限**: ADMIN
- **请求体**:
```json
{
  "name": "少儿英语启蒙班",
  "description": "针对4-6岁儿童的英语启蒙课程",
  "type": "small_group",
  "duration": 45,
  "capacity": 8,
  "price": 150,
  "campus": "朝阳校区",
  "classroom": "A101",
  "teacherId": "teacher-uuid",
  "maxAdvanceDays": 14,
  "minAdvanceHours": 24,
  "cancelAdvanceHours": 12,
  "reminderAdvanceHours": 24,
  "tags": ["英语", "少儿", "启蒙"],
  "availableTimes": [
    { "dayOfWeek": 1, "startTime": "09:00", "endTime": "10:30" },
    { "dayOfWeek": 3, "startTime": "16:00", "endTime": "17:30" }
  ]
}
```

#### 2. 分页查询课程列表
- **接口**: `GET /api/courses`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**:
  - `page`, `pageSize`: 分页
  - `name`: 课程名称
  - `type`: 班型
  - `teacherId`: 老师ID
  - `campus`: 校区
  - `tag`: 标签
  - `isActive`: 是否启用

#### 3. 获取所有老师列表
- **接口**: `GET /api/courses/teachers`
- **权限**: ADMIN, STAFF, TEACHER

#### 4. 获取所有课程标签
- **接口**: `GET /api/courses/tags`
- **权限**: ADMIN, STAFF, TEACHER

#### 5. 获取所有校区列表
- **接口**: `GET /api/courses/campuses`
- **权限**: ADMIN, STAFF, TEACHER

#### 6. 获取课程详情
- **接口**: `GET /api/courses/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 7. 更新课程信息
- **接口**: `PUT /api/courses/:id`
- **权限**: ADMIN

#### 8. 删除课程
- **接口**: `DELETE /api/courses/:id`
- **权限**: ADMIN

---

### 校区管理模块

#### 1. 创建校区
- **接口**: `POST /api/campuses`
- **权限**: ADMIN
- **请求体**:
```json
{
  "name": "朝阳校区",
  "defaultReminderAdvanceHours": 24,
  "lowBalanceThreshold": 5
}
```

#### 2. 分页查询校区列表
- **接口**: `GET /api/campuses`
- **权限**: ADMIN, STAFF, TEACHER

#### 3. 获取校区详情
- **接口**: `GET /api/campuses/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 4. 更新校区信息
- **接口**: `PUT /api/campuses/:id`
- **权限**: ADMIN

#### 5. 删除校区
- **接口**: `DELETE /api/campuses/:id`
- **权限**: ADMIN

---

### 课时包管理模块

#### 1. 创建课时包
- **接口**: `POST /api/hour-packages`
- **权限**: ADMIN
- **请求体**:
```json
{
  "name": "年卡套餐",
  "hours": 100,
  "bonusHours": 20,
  "price": 15000,
  "campusId": "campus-uuid",
  "isUniversal": false,
  "remark": "包含100课时+赠送20课时"
}
```

#### 2. 分页查询课时包列表
- **接口**: `GET /api/hour-packages`
- **权限**: ADMIN, STAFF, TEACHER

#### 3. 获取课时包详情
- **接口**: `GET /api/hour-packages/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 4. 更新课时包信息
- **接口**: `PUT /api/hour-packages/:id`
- **权限**: ADMIN

#### 5. 删除课时包
- **接口**: `DELETE /api/hour-packages/:id`
- **权限**: ADMIN

---

### 课时订单管理模块

#### 1. 创建订单
- **接口**: `POST /api/hour-orders`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "studentId": "student-uuid",
  "packageId": "package-uuid",
  "hours": 100,
  "bonusHours": 20,
  "amount": 15000,
  "discountAmount": 0,
  "paidAmount": 15000,
  "remark": "购买年卡套餐"
}
```

#### 2. 分页查询订单列表
- **接口**: `GET /api/hour-orders`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**:
  - `studentId`: 学员ID
  - `status`: 订单状态 (pending/paid/cancelled/refunded)
  - `paymentStatus`: 支付状态 (unpaid/paid/failed/refunded)
  - `startDate`, `endDate`: 日期范围

#### 3. 获取订单详情
- **接口**: `GET /api/hour-orders/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 4. 支付订单
- **接口**: `POST /api/hour-orders/:id/pay`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "paymentMethod": "cash",
  "transactionId": "pay123456"
}
```
- **说明**: 使用悲观锁防止并发支付，防重复提交。支付成功后自动增加课时、记录流水、标记相关欠费事件为已处理。

#### 5. 取消订单
- **接口**: `POST /api/hour-orders/:id/cancel`
- **权限**: ADMIN, STAFF

#### 6. 退款订单
- **接口**: `POST /api/hour-orders/:id/refund`
- **权限**: ADMIN, STAFF

---

### 欠费事件管理模块

#### 1. 创建欠费事件
- **接口**: `POST /api/arrears-events`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "studentId": "student-uuid",
  "type": "booking_failed",
  "requiredHours": 2,
  "currentBalance": 1,
  "deficitHours": 1,
  "description": "预约失败：余额不足"
}
```

#### 2. 分页查询欠费事件列表
- **接口**: `GET /api/arrears-events`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**:
  - `studentId`: 学员ID
  - `status`: 事件状态 (pending/contacted/resolved)
  - `type`: 事件类型 (waitlist_promote_failed/booking_failed/low_balance)
  - `startDate`, `endDate`: 日期范围

#### 3. 获取欠费事件详情
- **接口**: `GET /api/arrears-events/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 4. 更新欠费事件状态
- **接口**: `PUT /api/arrears-events/:id`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "status": "contacted",
  "handleRemark": "已电话联系家长，约定下周缴费"
}
```
- **状态流转**: pending → contacted → resolved

#### 5. 获取欠费统计
- **接口**: `GET /api/arrears-events/stats`
- **权限**: ADMIN, STAFF, TEACHER

#### 6. 获取学员欠费事件列表
- **接口**: `GET /api/arrears-events/student/:studentId`
- **权限**: ADMIN, STAFF, TEACHER

---

### 排课管理模块

#### 1. 创建排课
- **接口**: `POST /api/schedules`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "courseId": "course-uuid",
  "teacherId": "teacher-uuid",
  "startTime": "2024-01-15T09:00:00.000Z",
  "endTime": "2024-01-15T10:30:00.000Z",
  "capacity": 8,
  "classroom": "A101",
  "campus": "朝阳校区",
  "remark": "请注意携带教材"
}
```

#### 2. 分页查询排课列表
- **接口**: `GET /api/schedules`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**:
  - `page`, `pageSize`: 分页
  - `courseId`: 课程ID
  - `teacherId`: 老师ID
  - `campus`: 校区
  - `startDate`, `endDate`: 日期范围
  - `isCancelled`: 是否已取消
  - `isCompleted`: 是否已完成

#### 3. 查询可预约空位
- **接口**: `GET /api/schedules/slots`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**: 同上

#### 4. 获取排课详情
- **接口**: `GET /api/schedules/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 5. 获取排课的所有预约
- **接口**: `GET /api/schedules/:id/bookings`
- **权限**: ADMIN, STAFF, TEACHER

#### 6. 更新排课信息
- **接口**: `PUT /api/schedules/:id`
- **权限**: ADMIN, STAFF

#### 7. 取消排课
- **接口**: `POST /api/schedules/:id/cancel`
- **权限**: ADMIN
- **说明**: 取消后自动恢复所有已预约学员的课时并记录流水，已停用学员也能正常处理

#### 8. 提交预约
- **接口**: `POST /api/schedules/bookings`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "studentId": "student-uuid",
  "scheduleId": "schedule-uuid"
}
```
- **说明**: 余额不足时自动记录欠费事件

#### 9. 添加候补
- **接口**: `POST /api/schedules/bookings/waitlist`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "studentId": "student-uuid",
  "scheduleId": "schedule-uuid"
}
```

#### 10. 取消预约
- **接口**: `POST /api/schedules/bookings/:id/cancel`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "reason": "学员有事无法参加"
}
```

#### 11. 预约请假
- **接口**: `POST /api/schedules/bookings/:id/leave`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "reason": "身体不适"
}
```

#### 12. 预约调课
- **接口**: `POST /api/schedules/bookings/:id/reschedule`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "newScheduleId": "new-schedule-uuid",
  "reason": "时间冲突"
}
```

#### 13. 批量签到
- **接口**: `POST /api/schedules/bookings/checkin`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "bookingIds": ["booking-uuid-1", "booking-uuid-2"],
  "checkInTime": "2024-01-15T09:05:00.000Z"
}
```

#### 14. 批量标记缺勤
- **接口**: `POST /api/schedules/bookings/absent`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "bookingIds": ["booking-uuid-1", "booking-uuid-2"]
}
```

#### 15. 分页查询预约列表
- **接口**: `GET /api/schedules/bookings/list`
- **权限**: ADMIN, STAFF, TEACHER

#### 16. 获取预约详情
- **接口**: `GET /api/schedules/bookings/:id`
- **权限**: ADMIN, STAFF, TEACHER

---

### 通知管理模块

#### 1. 手动发送通知
- **接口**: `POST /api/notifications`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "studentId": "student-uuid",
  "scheduleId": "schedule-uuid",
  "type": "class_reminder",
  "title": "上课提醒",
  "content": "明天上午9点有英语课，请准时参加"
}
```

#### 2. 分页查询通知列表
- **接口**: `GET /api/notifications`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**:
  - `page`, `pageSize`: 分页
  - `studentId`: 学员ID
  - `type`: 通知类型
  - `isRead`: 是否已读

#### 3. 获取通知统计
- **接口**: `GET /api/notifications/stats`
- **权限**: ADMIN, STAFF, TEACHER

#### 4. 获取通知详情
- **接口**: `GET /api/notifications/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 5. 批量标记已读
- **接口**: `POST /api/notifications/read`
- **权限**: ADMIN, STAFF, TEACHER
- **请求体**:
```json
{
  "ids": ["notification-uuid-1", "notification-uuid-2"]
}
```

#### 6. 标记全部已读
- **接口**: `POST /api/notifications/read-all`
- **权限**: ADMIN, STAFF, TEACHER

#### 7. 手动触发上课提醒（防重复）
- **接口**: `POST /api/notifications/send-class-reminder`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "scheduleId": "schedule-uuid",
  "studentId": "student-uuid"
}
```
- **说明**: `studentId` 可选，不传则发给该排课所有已确认预约的学员。同一节课同一学员不会重复收到提醒。

#### 8. 手动触发上课提醒任务
- **接口**: `POST /api/notifications/trigger/class-reminder`
- **权限**: ADMIN

#### 9. 手动触发欠费提醒任务
- **接口**: `POST /api/notifications/trigger/payment-reminder`
- **权限**: ADMIN

#### 10. 手动触发课后反馈邀请任务
- **接口**: `POST /api/notifications/trigger/feedback-invitation`
- **权限**: ADMIN

---

### 课时变动记录模块

#### 1. 手动创建课时变动记录
- **接口**: `POST /api/hour-transactions`
- **权限**: ADMIN, STAFF
- **请求体**:
```json
{
  "studentId": "student-uuid",
  "type": "manual_adjust",
  "hours": 5,
  "reason": "赠送课时"
}
```

#### 2. 分页查询课时变动记录
- **接口**: `GET /api/hour-transactions`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**:
  - `page`, `pageSize`: 分页
  - `studentId`: 学员ID
  - `type`: 变动类型
  - `startDate`, `endDate`: 日期范围
- **说明**: 默认按时间升序排列，可按时间顺序还原余额变化

#### 3. 获取课时变动统计
- **接口**: `GET /api/hour-transactions/stats`
- **权限**: ADMIN, STAFF, TEACHER
- **查询参数**:
  - `studentId`: 学员ID（可选）
  - `startDate`, `endDate`: 日期范围（可选）

#### 4. 获取单条记录详情
- **接口**: `GET /api/hour-transactions/:id`
- **权限**: ADMIN, STAFF, TEACHER

#### 5. 获取某个学员的所有课时变动记录
- **接口**: `GET /api/hour-transactions/student/:studentId`
- **权限**: ADMIN, STAFF, TEACHER
- **说明**: 按时间升序排列，展示余额变化轨迹

#### 6. 重新计算学员余额（修复数据）
- **接口**: `POST /api/hour-transactions/student/:studentId/recalculate`
- **权限**: ADMIN
- **说明**: 按时间顺序重新计算该学员所有流水的余额，确保数据一致性

---

### 统计分析模块

所有统计接口支持以下筛选参数：
- `startDate`: 开始日期 (YYYY-MM-DD)
- `endDate`: 结束日期 (YYYY-MM-DD)
- `campus`: 校区
- `courseId`: 课程ID
- `teacherId`: 老师ID
- `studentId`: 学员ID

**重要说明**: 所有统计接口口径统一，确保同一批数据在不同接口中结果一致。

#### 1. 获取出勤统计
- **接口**: `GET /api/statistics/attendance`
- **权限**: ADMIN, STAFF, TEACHER
- **响应**:
```json
{
  "totalBookings": 100,
  "attendedCount": 85,
  "confirmedCount": 5,
  "absentCount": 5,
  "leaveCount": 8,
  "cancelledCount": 2,
  "attendanceRate": 89.47,
  "leaveRate": 8.42,
  "absentRate": 5.26
}
```
- **说明**: 
  - `attendanceRate` = `attendedCount` / (`attendedCount` + `absentCount` + `leaveCount`)
  - `confirmedCount` 是待上课数，不计入到课率计算

#### 2. 获取老师课时统计
- **接口**: `GET /api/statistics/teacher-hours`
- **权限**: ADMIN, STAFF, TEACHER
- **响应**:
```json
[
  {
    "teacherId": "teacher-uuid",
    "teacherName": "张老师",
    "classCount": 20,
    "totalHours": 30.5,
    "campus": "朝阳校区"
  }
]
```

#### 3. 获取班级满员情况统计
- **接口**: `GET /api/statistics/class-occupancy`
- **权限**: ADMIN, STAFF, TEACHER
- **响应**:
```json
[
  {
    "scheduleId": "schedule-uuid",
    "courseName": "少儿英语启蒙班",
    "classTime": "2024-01-15T09:00:00.000Z",
    "capacity": 8,
    "bookedCount": 7,
    "occupancyRate": 87.5,
    "teacherName": "张老师",
    "campus": "朝阳校区",
    "isFull": false
  }
]
```

#### 4. 获取学员课时消耗统计
- **接口**: `GET /api/statistics/student-hours`
- **权限**: ADMIN, STAFF, TEACHER
- **响应**:
```json
[
  {
    "studentId": "student-uuid",
    "studentName": "张三",
    "consumedHours": 15.5,
    "classCount": 12,
    "remainingHours": 34.5,
    "campus": "朝阳校区"
  }
]
```
- **说明**: `consumedHours` 只统计 `ATTENDED` 状态的预约，排除已取消的排课

#### 5. 获取综合统计数据
- **接口**: `GET /api/statistics/overall`
- **权限**: ADMIN, STAFF, TEACHER
- **响应**: 包含以上所有统计数据 + 欠费统计

#### 6. 获取每日趋势统计
- **接口**: `GET /api/statistics/trend`
- **权限**: ADMIN, STAFF, TEACHER
- **响应**:
```json
[
  {
    "date": "2024-01-15",
    "attendanceRate": 90.0,
    "leaveRate": 5.0,
    "bookingCount": 20,
    "newStudentCount": 3
  }
]
```

#### 7. 获取欠费统计
- **接口**: `GET /api/statistics/arrears`
- **权限**: ADMIN, STAFF, TEACHER
- **响应**:
```json
{
  "totalCount": 50,
  "pendingCount": 20,
  "contactedCount": 15,
  "resolvedCount": 15,
  "totalArrearsAmount": 45000,
  "arrearsStudentCount": 12
}
```

## 核心业务规则

### 预约规则
1. 需在课程开始前 `minAdvanceHours` 小时前预约
2. 最多可提前 `maxAdvanceDays` 天预约
3. 取消预约需提前 `cancelAdvanceHours` 小时，否则扣除课时
4. 同一学员不能重复预约同一排课
5. 学员剩余课时不足时无法预约，**自动记录欠费事件**

### 候补转正规则
1. 当有学员取消或请假时，自动检查候补队列
2. 候补队列按加入时间排序
3. 循环处理候补队列，**课时不足的学员记录欠费事件，继续处理下一位**
4. 找到课时充足的学员后执行转正操作，记录课时变动
5. 转正后自动发送通知

### 课时包购买规则
1. 选择课时包后自动创建订单并完成支付
2. **使用悲观锁防止并发支付，防重复提交**
3. 支付成功后：学员总课时+购买课时+赠送课时，剩余课时同步增加
4. 自动记录课时变动流水（类型：RECHARGE）
5. **自动将该学员相关的待处理欠费事件标记为已解决**
6. 订单状态和课时数据保持强一致（事务保证）

### 欠费事件规则
1. **触发场景**：候补转正失败、预约失败、余额低于阈值
2. **状态流转**：未处理 (pending) → 已联系 (contacted) → 已缴费 (resolved)
3. 充值后自动解决相关欠费事件
4. 同一学员同一预约的同类欠费事件不会重复创建

### 课时变动规则
1. **预约成功**: 扣除课时，记录 `BOOKING_CONSUME`
2. **取消预约**: 退还课时，记录 `BOOKING_CANCEL_REFUND`
3. **请假**: 退还课时，记录 `LEAVE_REFUND`
4. **调课**: 先退还原课时 `RESCHEDULE_REFUND`，再扣除新课时 `RESCHEDULE_DEDUCT`
5. **取消排课**: 退还所有学员课时，记录 `SCHEDULE_CANCEL_REFUND`
6. **课时充值**: 增加课时，记录 `RECHARGE`
7. **课时包购买**: 增加课时（购买+赠送），记录 `RECHARGE`
8. **手动调整**: 记录 `MANUAL_ADJUST`
9. **余额计算**: 事务中读取最新值，确保准确

### 统计口径规则
1. **到课率**: 只统计 `ATTENDED`（已签到），`CONFIRMED`（已预约未签到）不计入
2. **有效基数**: `attendedCount` + `absentCount` + `leaveCount`
3. **课时消耗**: 只统计 `ATTENDED` 状态的预约
4. **排除已取消**: 所有统计排除 `isCancelled = true` 的排课
5. **口径统一**: `attendance`、`overall`、`trend` 三个接口使用完全相同的统计逻辑
6. **停用学员**: 统计时包含停用学员的历史数据，不报错

### 通知触发规则
1. **上课提醒**: 每小时检查，**优先级：课程配置 > 校区配置 > 系统默认**（默认24小时）
2. **欠费提醒**: 每天9点检查，每7天提醒一次
3. **课后反馈邀请**: 每小时检查，课后4小时内发送
4. **候补转正**: 转正成功后立即发送
5. **课程取消/调课**: 操作后立即发送（已停用学员也能正常收到）
6. **欠费提示**: 候补转正时课时不足立即发送
7. **手动触发**: 同一节课同一学员不重复发送

### 数据一致性规则
1. **订单支付**: 事务+悲观锁，确保订单状态、学员课时、课时流水三方一致
2. **防重复提交**: 支付前检查订单状态必须为 PENDING
3. **余额计算**: 流水记录的变动前后余额从数据库读取最新值
4. **数据修复**: 提供余额重新计算工具，按时间顺序重新计算所有流水

## 枚举值说明

### 角色 (Role)
- `admin`: 管理员
- `teacher`: 老师
- `staff`: 工作人员

### 报名来源 (RegistrationSource)
- `online_ad`: 网络广告
- `referral`: 转介绍
- `walk_in`: 上门咨询
- `wechat`: 微信推广
- `school_promotion`: 学校推广
- `other`: 其他

### 课程类型 (CourseType)
- `one_on_one`: 一对一
- `small_group`: 小班
- `large_group`: 大班
- `online`: 线上课程
- `offline`: 线下课程

### 预约状态 (BookingStatus)
- `confirmed`: 已确认
- `waitlist`: 候补中
- `cancelled`: 已取消
- `attended`: 已出席
- `absent`: 缺勤
- `leave`: 请假

### 通知类型 (NotificationType)
- `class_reminder`: 上课提醒
- `waitlist_promoted`: 候补转正
- `payment_reminder`: 欠费提醒
- `feedback_invitation`: 反馈邀请
- `course_cancelled`: 课程取消
- `course_rescheduled`: 课程调课

### 课时变动类型 (HourTransactionType)
- `recharge`: 课时充值
- `booking_consume`: 预约扣除
- `booking_cancel_refund`: 取消预约退还
- `leave_refund`: 请假退还
- `reschedule_refund`: 调课退还
- `reschedule_deduct`: 调课扣除
- `schedule_cancel_refund`: 排课取消退还
- `manual_adjust`: 手动调整

### 订单状态 (OrderStatus)
- `pending`: 待支付
- `paid`: 已支付
- `cancelled`: 已取消
- `refunded`: 已退款

### 支付状态 (PaymentStatus)
- `unpaid`: 未支付
- `paid`: 已支付
- `failed`: 支付失败
- `refunded`: 已退款

### 欠费事件状态 (ArrearsEventStatus)
- `pending`: 未处理
- `contacted`: 已联系
- `resolved`: 已缴费

### 欠费事件类型 (ArrearsEventType)
- `waitlist_promote_failed`: 候补转正失败
- `booking_failed`: 预约失败
- `low_balance`: 余额低于阈值

## 项目结构

```
src/
├── common/                    # 公共模块
│   ├── decorators/           # 装饰器
│   ├── dto/                  # 通用 DTO
│   ├── enums/                # 枚举定义
│   │   ├── order-status.enum.ts
│   │   ├── payment-status.enum.ts
│   │   ├── arrears-event-status.enum.ts
│   │   └── arrears-event-type.enum.ts
│   └── guards/               # 守卫
├── config/                   # 配置
│   └── database.config.ts    # 数据库配置
├── modules/                  # 业务模块
│   ├── auth/                 # 认证模块
│   ├── student/              # 学员模块
│   ├── course/               # 课程模块
│   ├── campus/               # 校区模块（新增）
│   ├── hour-package/         # 课时包模块（新增）
│   ├── hour-order/           # 课时订单模块（新增）
│   ├── arrears-event/        # 欠费事件模块（新增）
│   ├── schedule/             # 排课模块
│   ├── notification/         # 通知模块
│   ├── hour-transaction/     # 课时变动记录模块
│   └── statistics/           # 统计模块
├── seed/                     # 种子数据
│   ├── init.sql              # 数据库初始化脚本
│   └── seed.ts               # 种子数据脚本
├── app.module.ts             # 根模块
└── main.ts                   # 入口文件
```

## 常见问题

### 1. 如何重置数据库？
```bash
# 删除所有数据并重新填充
mysql -u root -p -e "DROP DATABASE training_institution; CREATE DATABASE training_institution CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p training_institution < src/seed/init.sql
npm run seed
```

### 2. 如何修改定时任务频率？
修改 `src/modules/notification/notification.service.ts` 中的 Cron 表达式。

### 3. 如何添加新的通知类型？
1. 在 `src/common/enums/notification-type.enum.ts` 中添加新类型
2. 在 `notification.service.ts` 中添加对应的发送逻辑

### 4. 统计数据不一致怎么办？
所有统计接口使用统一的统计逻辑，确保筛选参数一致时结果相同。如果发现数据不一致，请检查：
1. 是否排除了已取消的排课
2. 状态判断是否正确
3. 时间范围是否一致
4. 可调用课时流水的 `recalculate` 接口修复余额数据

### 5. 学员删除后数据还在吗？
学员删除采用软删除机制（设置 `isActive = false`），所有历史数据（预约记录、课时变动等）都会保留。可以通过 `isActive = false` 筛选查询已停用的学员。取消排课、查统计、查流水等操作不会因为学员已停用而报错。

### 6. 如何防止重复支付？
订单支付使用了悲观锁 (`pessimistic_write`) 和状态检查机制：
1. 支付前检查订单状态必须为 `PENDING`
2. 使用数据库事务确保所有操作原子性
3. 支付成功后订单状态更新为 `PAID`，后续支付请求会被拒绝

### 7. 上课提醒时间如何配置？
支持三级配置，优先级从高到低：
1. **课程级**: 在课程设置中配置 `reminderAdvanceHours`
2. **校区级**: 在校区设置中配置 `defaultReminderAdvanceHours`
3. **系统级**: 默认 24 小时

## 许可证

MIT License
