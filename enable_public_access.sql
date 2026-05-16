-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE sprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Public access" ON users;
DROP POLICY IF EXISTS "Public access" ON projects;
DROP POLICY IF EXISTS "Public access" ON project_members;
DROP POLICY IF EXISTS "Public access" ON sprints;
DROP POLICY IF EXISTS "Public access" ON tasks;
DROP POLICY IF EXISTS "Public access" ON task_users;
DROP POLICY IF EXISTS "Public access" ON time_logs;
DROP POLICY IF EXISTS "Public access" ON channels;
DROP POLICY IF EXISTS "Public access" ON messages;

-- Create policies to allow completely public (anonymous) read and write access for prototyping
CREATE POLICY "Public access" ON users FOR ALL USING (true);
CREATE POLICY "Public access" ON projects FOR ALL USING (true);
CREATE POLICY "Public access" ON project_members FOR ALL USING (true);
CREATE POLICY "Public access" ON sprints FOR ALL USING (true);
CREATE POLICY "Public access" ON tasks FOR ALL USING (true);
CREATE POLICY "Public access" ON task_users FOR ALL USING (true);
CREATE POLICY "Public access" ON time_logs FOR ALL USING (true);
CREATE POLICY "Public access" ON channels FOR ALL USING (true);
CREATE POLICY "Public access" ON messages FOR ALL USING (true);
