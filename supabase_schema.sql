-- 1. Drop existing tables if they exist to start fresh
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS channels;
DROP TABLE IF EXISTS time_logs;
DROP TABLE IF EXISTS task_users;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS sprints;
DROP TABLE IF EXISTS project_members;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS users;

-- 2. Create Users Table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT,
  dept TEXT,
  status TEXT DEFAULT 'Active',
  email TEXT UNIQUE NOT NULL,
  avatar TEXT,
  location TEXT,
  joined TEXT,
  bio TEXT,
  velocity FLOAT DEFAULT 0,
  quality FLOAT DEFAULT 0,
  tasksDone INTEGER DEFAULT 0,
  loggedTime INTEGER DEFAULT 0
);

-- 3. Create Projects Table
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#2563EB',
  description TEXT,
  leadId TEXT REFERENCES users(id),
  status TEXT DEFAULT 'Active',
  startDate TEXT,
  dueDate TEXT,
  totalEstimated INTEGER DEFAULT 0,
  totalLogged INTEGER DEFAULT 0
);

CREATE TABLE project_members (
  projectId TEXT REFERENCES projects(id) ON DELETE CASCADE,
  userId TEXT REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (projectId, userId)
);

-- 5. Create Sprints Table
CREATE TABLE sprints (
  id BIGINT PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'planned',
  startDate TEXT,
  endDate TEXT,
  projectId TEXT REFERENCES projects(id) ON DELETE CASCADE
);

-- 6. Create Tasks Table
CREATE TABLE tasks (
  id BIGINT PRIMARY KEY,
  key TEXT NOT NULL,
  projectId TEXT REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  priority TEXT DEFAULT 'Medium',
  color TEXT DEFAULT '#F59E0B',
  type TEXT DEFAULT 'task',
  comments INTEGER DEFAULT 0,
  attachments INTEGER DEFAULT 0,
  status TEXT DEFAULT 'backlog',
  estimatedHours INTEGER DEFAULT 0,
  loggedHours INTEGER DEFAULT 0,
  sprintId BIGINT REFERENCES sprints(id) ON DELETE SET NULL,
  description TEXT
);

CREATE TABLE task_users (
  taskId BIGINT REFERENCES tasks(id) ON DELETE CASCADE,
  userId TEXT REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (taskId, userId)
);

CREATE TABLE time_logs (
  id BIGINT PRIMARY KEY,
  taskId BIGINT REFERENCES tasks(id) ON DELETE CASCADE,
  userId TEXT REFERENCES users(id) ON DELETE CASCADE,
  date TEXT,
  hours FLOAT NOT NULL,
  note TEXT
);

-- 9. Create Channels Table
CREATE TABLE channels (
  id BIGINT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT DEFAULT 'public'
);

-- 10. Create Messages Table
CREATE TABLE messages (
  id BIGINT PRIMARY KEY,
  channelId BIGINT REFERENCES channels(id) ON DELETE CASCADE,
  userId TEXT REFERENCES users(id) ON DELETE CASCADE,
  time TEXT,
  text TEXT NOT NULL
);

-- Disable Row Level Security for ease of prototype development
-- If RLS is enabled, we would need to create policies.
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE projects DISABLE ROW LEVEL SECURITY;
ALTER TABLE project_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE sprints DISABLE ROW LEVEL SECURITY;
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE task_users DISABLE ROW LEVEL SECURITY;
ALTER TABLE time_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE channels DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;

-- 12. Seed default data

-- 12. Seed default data
INSERT INTO public.channels (id, name, type) 
VALUES (1, 'General', 'public')
ON CONFLICT (id) DO NOTHING;
