import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useUser, useAuth, useClerk } from '@clerk/react';
import { supabase } from '../services/supabase';
import { api } from '../services/api';
import toast from 'react-hot-toast';
import Peer from 'peerjs';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { user, isLoaded: userLoaded } = useUser();
  const { signOut } = useClerk();
  const [activeUser, setActiveUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [channels, setChannels] = useState([]);
  const [messages, setMessages] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [activeTimers, setActiveTimers] = useState({});
  const [timeLogs, setTimeLogs] = useState([]);
  
  // VoIP Media State
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [peerInstance, setPeerInstance] = useState(null);
  const [peerId, setPeerId] = useState(null);
  const processedSignals = useRef(new Set()); 
  const [incomingCall, setIncomingCall] = useState(null);

  // PRE-START MEDIA: Ensure mic/cam are ready for calls
  const initMedia = async () => {
    if (localStream) return localStream;
    try {
      console.log('🎙️ [MEDIA] Initializing device access...');
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      return stream;
    } catch (err) {
      console.error('❌ [MEDIA] Access Denied:', err);
      toast.error('Camera/Mic permission required for calls');
      return null;
    }
  };

  const fetchData = async () => {
    // If Clerk is loaded but no user exists, we aren't loading data, so stop the spinner
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const userEmail = user.primaryEmailAddress?.emailAddress;
      let { data: profile } = await supabase.from('users').select('*').eq('id', user.id).maybeSingle();
      if (!profile) {
        const { data: profileSearch } = await supabase.from('users').select('*').eq('email', userEmail).maybeSingle();
        if (profileSearch) {
          const { data: updated } = await supabase.from('users').update({ id: user.id }).eq('email', userEmail).select().single();
          profile = updated;
        } else {
          const name = user.fullName || userEmail.split('@')[0];
          const { data: created } = await supabase.from('users').insert({
            id: user.id, name, email: userEmail, role: 'Admin', status: 'Active'
          }).select().single();
          profile = created;
        }
      }
      if (profile) setActiveUser(profile);

      const [uRes, pRes, tRes, cRes, mRes] = await Promise.all([
        supabase.from('users').select('*'),
        supabase.from('projects').select('*, members:project_members(userid)'),
        supabase.from('tasks').select('*, users:task_users(userid)'),
        supabase.from('channels').select('*'),
        supabase.from('messages').select('*').order('id', { ascending: true })
      ]);
      if (uRes.data) setUsers(uRes.data);
      if (pRes.data) setProjects(pRes.data.map(p => ({ ...p, memberIds: p.members?.map(m => m.userid) || [] })));
      if (tRes.data) setTasks(tRes.data.map(t => ({ ...t, status: t.status ? t.status.toLowerCase() : 'todo', userIds: t.users?.map(u => u.userid) || [] })));
      if (cRes.data) setChannels(cRes.data);
      if (mRes.data) setMessages(mRes.data);
    } catch (err) {
      console.error('Data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userLoaded) fetchData();
  }, [user, userLoaded]);

  // Real-time Signal Listener
  useEffect(() => {
    if (!activeUser) return;
    const signalSub = supabase.channel('realtime:signals').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'signals' }, (payload) => {
      const signal = payload.new;
      if (processedSignals.current.has(signal.id)) return;
      processedSignals.current.add(signal.id);
      const isForMe = signal.to_id === activeUser.id;
      const isChannelCall = signal.type === 'channel_call';
      if ((isForMe || isChannelCall) && signal.from_id !== activeUser.id) {
        supabase.from('signals').delete().eq('id', signal.id);
        const caller = users.find(u => u.id === signal.from_id);
        setIncomingCall({ ...signal, caller });
        // Auto-init media when call is incoming
        initMedia();
      }
    }).subscribe();
    return () => supabase.removeChannel(signalSub);
  }, [activeUser, users]);

  // PeerJS Controller
  useEffect(() => {
    if (activeUser && !peerInstance) {
      const peer = new Peer();
      peer.on('open', (id) => {
        console.log('📡 [PEER] My Secure ID is ready:', id);
        setPeerId(id);
      });
      peer.on('call', async (call) => {
        console.log('📞 [PEER] Caller is connecting to me. Responding...');
        const stream = localStream || await initMedia();
        if (stream) {
          console.log('✅ [PEER] Answering with local stream');
          call.answer(stream);
          call.on('stream', (rem) => {
            console.log('🔊 [PEER] SUCCESS! Received voice from caller');
            setRemoteStream(rem);
          });
        }
      });
      setPeerInstance(peer);
    }
  }, [activeUser, localStream]);

  const startCall = async (targetId, isChannel = false) => {
    // Senior Dev Fix: Wait for Peer ID if not ready
    if (!peerId) {
      console.log('⏳ [PEER] ID not ready. Waiting 1 second...');
      await new Promise(r => setTimeout(r, 1000));
    }

    if (!peerId) {
      toast.error('Connection engine starting. Try again in a second.');
      return;
    }

    await initMedia(); 
    try {
      const signalData = { 
        from_id: activeUser.id, 
        type: isChannel ? 'channel_call' : 'call', 
        data: { peerId: peerId } 
      };
      
      console.log('📡 [SIGNAL] Sending Handshake ID:', peerId);
      if (isChannel) signalData.channel_id = targetId; else signalData.to_id = targetId;
      await supabase.from('signals').insert(signalData);
    } catch (err) { console.error('Call signaling failed:', err); }
  };

  const answerCall = async (incoming) => {
    const stream = localStream || await initMedia();
    const remotePeerId = incoming.data?.peerId;
    
    if (remotePeerId && peerInstance && stream) {
      console.log('📡 [PEER] Handshaking with remote ID:', remotePeerId);
      const call = peerInstance.call(remotePeerId, stream);
      call.on('stream', (rem) => {
        console.log('🔊 [PEER] SUCCESS! Received voice from receiver side');
        setRemoteStream(rem);
      });
    } else {
      console.error('❌ [PEER] Handshake failed: Missing ID or Stream', { remotePeerId, stream: !!stream });
    }
  };

  const endCall = async (targetUserId) => {
    setIncomingCall(null); setRemoteStream(null);
    if (localStream) { localStream.getTracks().forEach(t => t.stop()); setLocalStream(null); }
    try {
      await supabase.from('signals').delete().or(`from_id.eq.${activeUser.id},to_id.eq.${activeUser.id}`);
    } catch (err) { console.error('End call failed:', err); }
  };

  const addProject = async (p) => {
    try {
      const n = await api.createProject({ ...p, leadId: p.lead || p.leadId });
      setProjects(prev => [...prev, { ...n, memberIds: p.memberIds || [] }]);
      toast.success('Project created successfully');
    } catch (e) {
      console.error('Failed to create project:', e);
      toast.error('Failed to create project');
    }
  };

  const logTime = (taskId, hours, note) => {
    const newLog = {
      id: Math.floor(Math.random() * 100000),
      taskId,
      userId: activeUser?.id,
      hours: parseFloat(hours),
      note,
      date: new Date().toLocaleDateString()
    };
    setTimeLogs(prev => [...prev, newLog]);
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, loggedHours: (t.loggedHours || 0) + parseFloat(hours) } : t));
    toast.success('Time logged successfully');
  };

  const getTaskTimeLogs = (taskId) => {
    return timeLogs.filter(l => l.taskId === taskId);
  };

  const getProjectTimeLogs = (projectId) => {
    const projectTaskIds = tasks.filter(t => t.projectId === projectId || t.projectid === projectId).map(t => t.id);
    return timeLogs.filter(l => projectTaskIds.includes(l.taskId));
  };

  const addTask = async (t) => {
    if (!t.key) {
      const proj = projects.find(p => p.id === (t.projectId || t.projectid));
      const prefix = proj ? proj.key : 'TSK';
      t.key = `${prefix}-${Math.floor(Math.random() * 10000)}`;
    }
    const n = await api.createTask(t);
    setTasks(prev => [...prev, n]);
  };
  const updateTaskStatus = async (id, s) => { setTasks(p => p.map(t => t.id === id ? { ...t, status: s } : t)); await api.updateTask(id, { status: s }); };
  const deleteTask = async (id) => { setTasks(p => p.filter(t => t.id !== id)); await supabase.from('tasks').delete().eq('id', id); };
  const sendMessage = async (c, t) => { const s = await api.sendMessage({ channelId: c, userId: activeUser.id, text: t }); if (s) setMessages(p => [...p, s]); };

  return (
    <AppContext.Provider value={{
      users, tasks, projects, channels, messages, meetings, activeUser, loading,
      incomingCall, setIncomingCall, activeTimers, localStream, setLocalStream, remoteStream, peerId,
      addTask, updateTaskStatus, deleteTask, sendMessage, startCall, answerCall, endCall,
      addProject, logTime, getTaskTimeLogs, getProjectTimeLogs,
      supabaseLogout: async () => { await signOut(); setActiveUser(null); }
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
