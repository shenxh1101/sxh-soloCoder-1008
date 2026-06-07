-- 创建数据库
CREATE DATABASE IF NOT EXISTS training_institution CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE training_institution;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(50) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(100),
  role ENUM('admin', 'teacher', 'staff') NOT NULL DEFAULT 'staff',
  campus VARCHAR(100),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_role (role),
  INDEX idx_campus (campus)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 创建学员表
CREATE TABLE IF NOT EXISTS students (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  gender ENUM('male', 'female', 'other'),
  birthday DATE,
  phone VARCHAR(20) NOT NULL,
  backup_phone VARCHAR(20),
  wechat VARCHAR(50),
  email VARCHAR(100),
  emergency_contact VARCHAR(50),
  emergency_phone VARCHAR(20),
  tags TEXT,
  source ENUM('online_ad', 'referral', 'walk_in', 'wechat', 'school_promotion', 'other') NOT NULL DEFAULT 'other',
  campus VARCHAR(100),
  address TEXT,
  remark TEXT,
  total_hours DECIMAL(10,1) NOT NULL DEFAULT 0,
  consumed_hours DECIMAL(10,1) NOT NULL DEFAULT 0,
  remaining_hours DECIMAL(10,1) NOT NULL DEFAULT 0,
  arrears_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone),
  INDEX idx_campus (campus),
  INDEX idx_source (source),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 创建课程表
CREATE TABLE IF NOT EXISTS courses (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  type ENUM('one_on_one', 'small_group', 'large_group', 'online', 'offline') NOT NULL DEFAULT 'small_group',
  duration INT NOT NULL DEFAULT 60,
  capacity INT NOT NULL DEFAULT 10,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  campus VARCHAR(100),
  classroom VARCHAR(100),
  teacher_id VARCHAR(36) NOT NULL,
  assistant_id VARCHAR(36),
  available_times JSON,
  max_advance_days INT NOT NULL DEFAULT 7,
  min_advance_hours INT NOT NULL DEFAULT 24,
  cancel_advance_hours INT NOT NULL DEFAULT 12,
  tags TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_teacher_id (teacher_id),
  INDEX idx_campus (campus),
  INDEX idx_type (type),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 创建排课表
CREATE TABLE IF NOT EXISTS schedules (
  id VARCHAR(36) PRIMARY KEY,
  course_id VARCHAR(36) NOT NULL,
  teacher_id VARCHAR(36) NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  capacity INT NOT NULL,
  booked_count INT NOT NULL DEFAULT 0,
  waitlist_count INT NOT NULL DEFAULT 0,
  classroom VARCHAR(100),
  campus VARCHAR(100),
  remark TEXT,
  is_cancelled BOOLEAN NOT NULL DEFAULT FALSE,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_course_time (course_id, start_time),
  INDEX idx_teacher_time (teacher_id, start_time),
  INDEX idx_campus (campus),
  INDEX idx_is_cancelled (is_cancelled),
  INDEX idx_is_completed (is_completed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 创建预约表
CREATE TABLE IF NOT EXISTS bookings (
  id VARCHAR(36) PRIMARY KEY,
  student_id VARCHAR(36) NOT NULL,
  schedule_id VARCHAR(36) NOT NULL,
  status ENUM('confirmed', 'waitlist', 'cancelled', 'attended', 'absent', 'leave') NOT NULL DEFAULT 'confirmed',
  waitlist_position INT,
  consumed_hours DECIMAL(10,1) NOT NULL DEFAULT 1,
  leave_reason TEXT,
  cancel_reason TEXT,
  original_schedule_id VARCHAR(36),
  reschedule_reason TEXT,
  check_in_time DATETIME,
  after_class_note TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_schedule (student_id, schedule_id),
  INDEX idx_schedule_status (schedule_id, status),
  INDEX idx_student_status (student_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 创建通知表
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(36) PRIMARY KEY,
  student_id VARCHAR(36) NOT NULL,
  schedule_id VARCHAR(36),
  type ENUM('class_reminder', 'waitlist_promoted', 'payment_reminder', 'feedback_invitation', 'course_cancelled', 'course_rescheduled') NOT NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at DATETIME,
  channel VARCHAR(50),
  send_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  sent_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_read (student_id, is_read),
  INDEX idx_type (type),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入默认管理员用户
INSERT INTO users (id, username, password, name, role, is_active) VALUES 
(UUID(), 'admin', '$2b$10$...', '系统管理员', 'admin', TRUE)
ON DUPLICATE KEY UPDATE username=username;
