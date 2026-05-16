import { createClient } from '@supabase/supabase-js';
import { 
  mockUsers, mockProjects, mockTasks, 
  mockTimeLogs, mockChannels, mockMessages 
} from './src/services/mockData.js';

// Setup Supabase Client
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://nsdvzkddnqabxghzkjpa.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || 'your-service-key-here';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seed() {
  console.log('Seeding Supabase Database...');

  // 1. Seed Users
  for (const u of mockUsers) {
    const { error } = await supabase.from('users').upsert({
      id: u.id,
      name: u.name,
      role: u.role,
      dept: u.dept,
      status: u.status,
      email: u.email,
      avatar: u.avatar,
      location: u.location,
      joined: u.joined,
      bio: u.bio,
      velocity: u.velocity,
      quality: u.quality,
      tasks_done: u.tasksDone,
      logged_time: u.loggedTime
    });
    if (error) console.error('Error inserting user', u.id, error);
  }
  console.log('Users seeded');

  // 2. Seed Projects & Members
  for (const p of mockProjects) {
    const { error: pErr } = await supabase.from('projects').upsert({
      id: p.id,
      key: p.key,
      name: p.name,
      color: p.color,
      description: p.description,
      lead_id: p.lead || p.leadId || 1, // fallback to 1 if not present
      status: p.status,
      start_date: p.startDate,
      due_date: p.dueDate,
      total_estimated: p.totalEstimated,
      total_logged: p.totalLogged
    });
    if (pErr) console.error('Error inserting project', p.id, pErr);

    if (p.memberIds) {
      for (const mId of p.memberIds) {
        await supabase.from('project_members').upsert({ project_id: p.id, user_id: mId });
      }
    }
  }
  console.log('Projects and members seeded');

  // 3. Seed Sprints
  const allSprints = mockProjects.flatMap(p => 
    (p.sprints || []).map(s => ({ ...s, project_id: p.id }))
  );
  for (const s of allSprints) {
    const { error } = await supabase.from('sprints').upsert({
      id: s.id,
      name: s.name,
      status: s.status,
      start_date: s.start,
      end_date: s.end,
      project_id: s.project_id
    });
    if (error) console.error('Error inserting sprint', s.id, error);
  }
  console.log('Sprints seeded');

  // 4. Seed Tasks & Users
  for (const t of mockTasks) {
    const { error } = await supabase.from('tasks').upsert({
      id: t.id,
      key: t.key,
      project_id: t.projectId,
      title: t.title,
      priority: t.priority,
      color: t.color,
      type: t.type,
      comments: t.comments,
      attachments: t.attachments,
      status: t.status,
      estimated_hours: t.estimatedHours,
      logged_hours: t.loggedHours,
      sprint_id: t.sprintId,
      description: t.description
    });
    if (error) console.error('Error inserting task', t.id, error);

    if (t.userIds) {
      for (const uid of t.userIds) {
        await supabase.from('task_users').upsert({ task_id: t.id, user_id: uid });
      }
    }
  }
  console.log('Tasks seeded');

  // 5. Seed Time Logs
  for (const tl of mockTimeLogs) {
    const { error } = await supabase.from('time_logs').upsert({
      id: tl.id,
      task_id: tl.taskId,
      user_id: tl.userId,
      date: tl.date,
      hours: tl.hours,
      note: tl.note
    });
    if (error) console.error('Error inserting timelog', tl.id, error);
  }
  console.log('Time logs seeded');

  // 6. Channels and Messages
  for (const c of mockChannels) {
    const { error } = await supabase.from('channels').upsert({ id: c.id, name: c.name, type: c.type });
    if (error) console.error('Error inserting channel', c.id, error);
  }
  for (const m of mockMessages) {
    const { error } = await supabase.from('messages').upsert({
      id: m.id,
      channel_id: m.channelId,
      user_id: m.userId,
      time: m.time,
      text: m.text
    });
    if (error) console.error('Error inserting message', m.id, error);
  }
  console.log('Chat seeded');

  console.log('✅ Supabase Seeding Complete!');
}

seed();
