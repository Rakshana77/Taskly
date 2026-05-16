import { supabase } from './supabase';

export const api = {
  // Users
  createUser: async (userData) => {
    const { data, error } = await supabase
      .from('users')
      .insert({
        id: userData.id || `pending_${Date.now()}`,
        name: userData.name,
        email: userData.email,
        role: userData.role || 'Member',
        dept: userData.dept || 'Engineering',
        status: 'Active',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Projects
  createProject: async (project) => {
    const { data: newProject, error: pError } = await supabase
      .from('projects')
      .insert({
        id: project.id || `PRJ-${Date.now()}`,
        key: project.key,
        name: project.name,
        color: project.color,
        description: project.description,
        leadid: project.leadId || project.leadid,
        status: project.status || 'Active',
        startdate: new Date().toISOString(),
      })
      .select()
      .single();

    if (pError) throw pError;

    if (project.memberIds && project.memberIds.length > 0) {
      const memberInserts = project.memberIds.map(userId => ({
        projectid: newProject.id,
        userid: userId
      }));
      await supabase.from('project_members').insert(memberInserts);
    }

    return newProject;
  },

  updateProfile: async (userData, userId) => {
    const { data, error } = await supabase
      .from('users')
      .update(userData)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Tasks
  createTask: async (task) => {
    const { data: newTask, error: tError } = await supabase
      .from('tasks')
      .insert({
        id: Math.floor(Math.random() * 1000000), 
        key: task.key,
        projectid: task.projectId || task.projectid,
        title: task.title,
        priority: task.priority || 'Medium',
        color: task.color,
        type: task.type || 'task',
        status: task.status || 'backlog',
        estimatedhours: task.estimatedHours || 0,
        description: task.description || '',
      })
      .select()
      .single();

    if (tError) throw tError;

    if (task.userIds && task.userIds.length > 0) {
      const taskUserInserts = task.userIds.map(userId => ({
        taskid: newTask.id,
        userid: userId
      }));
      await supabase.from('task_users').insert(taskUserInserts);
    }

    return newTask;
  },

  updateTask: async (taskId, updates) => {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Messages
  sendMessage: async (message) => {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        id: Math.floor(Math.random() * 1000000000),
        channelid: message.channelId || message.channelid,
        userid: message.userId || message.userid,
        text: message.text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Channels
  createChannel: async (channelData) => {
    const { data, error } = await supabase
      .from('channels')
      .insert({
        id: Math.floor(Math.random() * 1000000),
        name: channelData.name,
        type: channelData.type || 'public'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Meetings (Added missing methods)
  startMeeting: async (meetingData) => {
    const code = Math.random().toString(36).substring(2, 6) + '-' + Math.random().toString(36).substring(2, 6);
    const { data, error } = await supabase
      .from('meetings')
      .insert({
        title: meetingData.title || 'Instant Meeting',
        code: code,
        status: 'active',
        created_at: new Date().toISOString()
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  getMeeting: async (code) => {
    const { data, error } = await supabase
      .from('meetings')
      .select('*')
      .eq('code', code)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Meeting not found');
    return data;
  },

  sendMeetingMessage: async (meetingId, text) => {
    // For simplicity, meeting messages use the messages table with meeting_${id} channel
    return api.sendMessage({
      channelId: `meeting_${meetingId}`,
      text: text
    });
  }
};
