import React, { useState, useRef, useEffect } from 'react';
import { 
  Video, VideoOff, Mic, MicOff, Monitor, MonitorOff, 
  Phone, Users, MessageSquare, Hand, Calendar, Plus, 
  Clock, Play, Copy, Check, FileText, Smile, LayoutGrid, Layout,
  MoreHorizontal, Circle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import ParticipantsPanel from '../components/ParticipantsPanel';
import toast from 'react-hot-toast';
import Peer from 'peerjs';
import { api } from '../services/api';
import { supabase } from '../services/supabase';

const RemoteVideo = ({ stream, name }) => {
  const videoRef = useRef();
  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);
  return (
    <div style={styles.videoTile}>
      <video ref={videoRef} autoPlay playsInline style={styles.tileVideo} />
      <div style={styles.tileLabel}>{name}</div>
    </div>
  );
};

const MeetingRoom = () => {
  const { users, activeUser, meetings, socket } = useApp();
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'lobby' | 'room'
  const [activeMeeting, setActiveMeeting] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState([]);
  const [peerId, setPeerId] = useState(null);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');

  // Dashboard state
  const upcomingMeetings = [
    { id: 'm1', code: '8b2a-c4d1', title: 'Daily Standup', time: '09:00 AM', duration: '30m', attendees: 5, type: 'recurring' },
    { id: 'm2', code: 'prod-42x1', title: 'Product Review: Sprint 42', time: '11:00 AM', duration: '60m', attendees: 8, type: 'scheduled' },
    { id: 'm3', code: 'sync-1on1', title: '1:1 with Alex', time: '02:30 PM', duration: '30m', attendees: 2, type: '1on1' }
  ];

  // Room State
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [sidebarPanel, setSidebarPanel] = useState(null); // 'chat' | 'notes' | null
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { user: 'Sarah Chen', text: 'Good morning everyone!', time: '09:00' }
  ]);
  const [notes, setNotes] = useState('Meeting Notes:\n\n- Discuss sprint progress\n- Blockers?\n- Next steps');
  const [copied, setCopied] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [recording, setRecording] = useState(false);
  const [layout, setLayout] = useState('grid'); // 'grid' | 'speaker'

  const localVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const timerRef = useRef(null);
  const peerRef = useRef(null);
  const peersRef = useRef({});

  const meetingLink = `${window.location.origin}?meet=${activeMeeting?.code || 'new'}`;

  // Handle shareable links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const meetCode = params.get('meet');
    if (meetCode && meetCode !== 'new' && view === 'dashboard') {
       const autoJoin = async () => {
         try {
           const meeting = await api.getMeeting(meetCode.toLowerCase());
           setActiveMeeting(meeting);
           setView('lobby');
           // Clean up the URL
           window.history.replaceState({}, '', window.location.pathname);
         } catch (err) {
           console.error('Auto-join failed', err);
         }
       };
       autoJoin();
    }
  }, [view]);

  // Dashboard Actions
  const handleStartNew = async () => {
    try {
      console.log('MeetingRoom: Starting New Meeting via API');
      const meeting = await api.startMeeting({ 
        title: `${activeUser.name}'s Meeting`
      });
      setActiveMeeting(meeting);
      setView('lobby');
    } catch (err) {
      console.error('Failed to create meeting:', err);
      toast.error('Failed to start meeting');
    }
  };

  const handleJoinScheduled = (m) => {
    setActiveMeeting(m);
    setView('lobby');
  };

  const handleJoinWithCode = async () => {
    let code = joinCode.trim();
    if (!code) return;

    // Support full URLs (e.g. http://localhost:5173/?meet=abcd-efgh)
    if (code.includes('?meet=')) {
      const urlParams = new URLSearchParams(code.split('?')[1]);
      code = urlParams.get('meet') || code;
    } else if (code.includes('/')) {
      // Handle cases like http://localhost:5173/meet/abcd-efgh if we implement that route later
      code = code.split('/').pop();
    }

    console.log('Attempting to join with code:', code.toLowerCase());
    try {
      const meeting = await api.getMeeting(code.toLowerCase());
      console.log('Meeting found:', meeting);
      setActiveMeeting(meeting);
      setView('lobby');
      setShowJoinModal(false);
      setJoinCode('');
    } catch (err) {
      console.error('Join error:', err);
      toast.error('Invalid or expired meeting code');
    }
  };

  // Media controls
  const startCamera = async (isLobby = false) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      
      // Sync initial UI state with tracks
      stream.getAudioTracks().forEach(t => t.enabled = micOn);
      stream.getVideoTracks().forEach(t => t.enabled = camOn);
      
      return true;
    } catch (err) {
      console.error('Media error:', err);
      toast.error('Camera/mic permission denied');
      return false;
    }
  };

  useEffect(() => {
    if (view === 'lobby') {
      startCamera(true);
    }
  }, [view]);

  const meetingChannelRef = useRef(null);

  const joinMeeting = async () => {
    if (!localStreamRef.current) {
      const ok = await startCamera();
      if (!ok) return;
    }

    const peer = new Peer(undefined, {
      host: '0.peerjs.com', // Using public peerjs server as fallback if local isn't running
      secure: true
    });

    peer.on('open', id => {
      setPeerId(id);
      
      // 1. Join Supabase Channel
      const channel = supabase.channel(`meeting:${activeMeeting.id}`, {
        config: { broadcast: { self: false } }
      });

      channel
        .on('broadcast', { event: 'user-joined' }, ({ payload }) => {
          console.log('User joined via Supabase:', payload);
          const call = peer.call(payload.peerId, localStreamRef.current);
          call.on('stream', userVideoStream => {
            addRemoteStream(userVideoStream, payload.peerId, payload.name, payload.role);
          });
          peersRef.current[payload.peerId] = call;
        })
        .on('broadcast', { event: 'meeting-message' }, ({ payload }) => {
          setChatMessages(p => [...p, payload]);
        })
        .on('broadcast', { event: 'user-left' }, ({ payload }) => {
          if (peersRef.current[payload.peerId]) peersRef.current[payload.peerId].close();
          setRemoteStreams(prev => prev.filter(s => s.userId !== payload.peerId));
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            // 2. Announce presence
            channel.send({
              type: 'broadcast',
              event: 'user-joined',
              payload: { 
                peerId: id, 
                name: activeUser.name,
                userId: activeUser.id,
                role: activeUser.role
              }
            });
          }
        });

      meetingChannelRef.current = channel;
    });

    peer.on('call', call => {
      call.answer(localStreamRef.current);
      call.on('stream', userVideoStream => {
        addRemoteStream(userVideoStream, call.peer, 'Guest');
      });
    });

    peerRef.current = peer;
    setView('room');
    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    toast.success('Joined meeting');
  };

  const addRemoteStream = (stream, userId, name, role) => {
    setRemoteStreams(prev => {
      if (prev.find(s => s.userId === userId)) return prev;
      return [...prev, { stream, userId, name, role }];
    });
  };

  const leaveMeeting = () => {
    if (meetingChannelRef.current) {
      meetingChannelRef.current.send({
        type: 'broadcast',
        event: 'user-left',
        payload: { peerId }
      });
      supabase.removeChannel(meetingChannelRef.current);
      meetingChannelRef.current = null;
    }

    localStreamRef.current?.getTracks().forEach(t => t.stop());
    screenStreamRef.current?.getTracks().forEach(t => t.stop());
    localStreamRef.current = null;
    screenStreamRef.current = null;
    
    peerRef.current?.destroy();
    peerRef.current = null;
    setRemoteStreams([]);
    peersRef.current = {};

    setView('dashboard');
    setActiveMeeting(null);
    setScreenSharing(false);
    setSidebarPanel(null);
    setElapsed(0);
    setRecording(false);
    clearInterval(timerRef.current);
    toast('Meeting ended', { icon: '👋' });
  };

  const toggleMic = () => {
    if (localStreamRef.current) {
      const newState = !micOn;
      localStreamRef.current.getAudioTracks().forEach(t => { t.enabled = newState; });
      setMicOn(newState);
    } else {
      setMicOn(p => !p);
    }
  };

  const toggleCam = () => {
    if (localStreamRef.current) {
      const newState = !camOn;
      localStreamRef.current.getVideoTracks().forEach(t => { t.enabled = newState; });
      setCamOn(newState);
    } else {
      setCamOn(p => !p);
    }
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      if (localStreamRef.current) {
        const videoTrack = localStreamRef.current.getVideoTracks()[0];
        Object.values(peersRef.current).forEach(call => {
          const sender = call.peerConnection.getSenders().find(s => s.track.kind === 'video');
          if (sender) sender.replaceTrack(videoTrack);
        });
      }
      screenStreamRef.current?.getTracks().forEach(t => t.stop());
      screenStreamRef.current = null;
      setScreenSharing(false);
      toast('Screen sharing stopped');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = stream;
      const screenTrack = stream.getVideoTracks()[0];
      
      Object.values(peersRef.current).forEach(call => {
        const sender = call.peerConnection.getSenders().find(s => s.track.kind === 'video');
        if (sender) sender.replaceTrack(screenTrack);
      });

      screenTrack.onended = () => {
        setScreenSharing(false);
        if (localStreamRef.current) {
           const videoTrack = localStreamRef.current.getVideoTracks()[0];
           Object.values(peersRef.current).forEach(call => {
             const sender = call.peerConnection.getSenders().find(s => s.track.kind === 'video');
             if (sender) sender.replaceTrack(videoTrack);
           });
        }
        toast('Screen sharing stopped');
      };
      
      setScreenSharing(true);
      toast.success('Screen sharing started');
    } catch {
      toast.error('Screen share cancelled');
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(meetingLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Link copied!');
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const msg = {
      user: activeUser.name,
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    if (meetingChannelRef.current) {
      meetingChannelRef.current.send({
        type: 'broadcast',
        event: 'meeting-message',
        payload: msg
      });
    }
    
    setChatMessages(p => [...p, msg]);
    setChatInput('');

    try {
      await api.sendMeetingMessage(activeMeeting.id, chatInput);
    } catch (err) {
      console.error('Failed to persist message');
    }
  };

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const participants = [
    { ...activeUser, isMe: true },
    ...remoteStreams.map(s => ({ 
      id: s.userId, 
      name: s.name, 
      role: s.role || 'Guest', 
      status: 'Active' 
    }))
  ];

  const allMeetings = [
    ...(meetings || []).map(m => ({
      id: m.id,
      title: m.title,
      time: 'Live Now',
      duration: 'Active',
      attendees: 1,
      isLive: true
    })),
    ...upcomingMeetings
  ];

  useEffect(() => () => {
    clearInterval(timerRef.current);
    localStreamRef.current?.getTracks().forEach(t => t.stop());
    screenStreamRef.current?.getTracks().forEach(t => t.stop());
  }, []);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleData, setScheduleData] = useState({ title: '', date: '', time: '' });

  const handleSchedule = () => {
    toast.success(`Meeting "${scheduleData.title}" scheduled for ${scheduleData.date}`);
    setShowScheduleModal(false);
    setScheduleData({ title: '', date: '', time: '' });
  };
  // ── DASHBOARD VIEW ────────────────────────────────────────────────────────
  if (view === 'dashboard') {
    return (
      <div style={D.container}>
        <div style={D.header}>
          <div>
            <h1 style={D.title}>Meetings</h1>
            <p style={D.subtitle}>Connect with your team instantly or schedule for later.</p>
          </div>
          <div style={D.actions}>
            <div style={D.joinInputGroup}>
              <div style={{...D.inputWrapper, borderColor: joinCode ? 'var(--primary)' : 'var(--border)', boxShadow: joinCode ? '0 0 0 3px rgba(79, 70, 229, 0.1)' : 'none'}}>
                <Video size={18} color={joinCode ? 'var(--primary)' : 'var(--text-muted)'} />
                <input 
                   style={D.inlineInput} 
                  placeholder="Enter a code or link" 
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleJoinWithCode()}
                />
              </div>
              <button 
                style={{
                  ...D.inlineJoinBtn, 
                  backgroundColor: joinCode ? 'var(--primary)' : 'transparent',
                  color: joinCode ? 'white' : 'var(--text-muted)',
                  padding: joinCode ? '10px 24px' : '10px 16px',
                  borderRadius: 'var(--radius-md)',
                  opacity: joinCode ? 1 : 0.5,
                  cursor: joinCode ? 'pointer' : 'default',
                  border: joinCode ? 'none' : '1px solid transparent'
                }} 
                onClick={handleJoinWithCode}
                disabled={!joinCode}
              >
                Join
              </button>
            </div>
            <button style={D.primaryBtn} onClick={handleStartNew}><Video size={16}/> New Meeting</button>
            <button style={D.secBtn} onClick={() => setShowScheduleModal(true)}><Calendar size={16}/> Schedule</button>
          </div>
        </div>

        <div style={D.grid}>
          {/* Upcoming Section */}
          <div style={D.upcomingCol}>
            <h2 style={D.sectionTitle}><Calendar size={18}/> Upcoming Today</h2>
            <div style={D.cardList}>
              {allMeetings.map(m => (
                <div key={m.id} className="card" style={{...D.meetingCard, borderLeft: m.isLive ? '4px solid var(--success)' : '4px solid transparent'}}>
                  <div style={D.cardTime}>
                    <span style={{...D.timeText, color: m.isLive ? 'var(--success)' : 'var(--text-main)'}}>{m.time}</span>
                    <span style={D.durText}>{m.duration}</span>
                  </div>
                  <div style={D.cardInfo}>
                    <h3 style={D.cardTitle}>{m.title}</h3>
                    <div style={D.cardMeta}>
                      <span style={D.metaItem}><Users size={14}/> {m.attendees} attendees</span>
                      <span style={D.metaItem}>ID: {m.id.toUpperCase().slice(-6)}</span>
                    </div>
                  </div>
                  <button style={{...D.joinBtn, backgroundColor: m.isLive ? 'var(--success)' : 'var(--bg-main)'}} onClick={() => handleJoinScheduled(m)}>Join</button>
                </div>
              ))}
              <button style={D.scheduleBtn} onClick={() => toast('Schedule modal coming soon')}><Plus size={16}/> Schedule Meeting</button>
            </div>
          </div>

          {/* Quick Actions & Recent */}
          <div style={D.sideCol}>
            <div className="card" style={D.quickStart}>
              <div style={D.timeDisp}>
                <Clock size={20} color="var(--primary)"/>
                <span style={{fontSize:'18px', fontWeight:'700'}}>{new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
              </div>
              <p style={{fontSize:'14px', color:'var(--text-muted)', marginBottom:'16px'}}>No meetings for the next hour.</p>
              <button style={{...D.primaryBtn, width:'100%', justifyContent:'center', padding:'12px'}} onClick={handleStartNew}>
                <Video size={18}/> Start Instant Meeting
              </button>
            </div>

            <div style={{marginTop:'24px'}}>
              <h2 style={D.sectionTitle}><Play size={18}/> Recent Recordings</h2>
              <div style={D.recordingsList}>
                {[1,2].map(i => (
                  <div key={i} className="card" style={D.recCard} onClick={() => toast('Playing recording...')}>
                    <div style={D.recThumb}><Play size={24} color="white"/></div>
                    <div style={D.recInfo}>
                      <div style={D.recTitle}>Weekly Sync</div>
                      <div style={D.recMeta}>Yesterday · 45 mins</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── LOBBY VIEW ────────────────────────────────────────────────────────────
  if (view === 'lobby') {
    return (
      <div style={styles.lobby}>
        <div style={styles.lobbyCard} className="card">
          <div style={styles.roomInfo}>
            <div style={styles.meetIconSmall}><Video size={16} color="white"/></div>
            <div>
              <h2 style={styles.roomTitle}>{activeMeeting?.title}</h2>
              <span style={styles.timer}>Code: {activeMeeting?.code}</span>
            </div>
          </div>
          <div style={styles.previewBox}>
            <video ref={localVideoRef} autoPlay muted playsInline style={styles.previewVideo} />
            {!camOn && <div style={styles.camOffOverlay}><VideoOff size={40} color="white" /></div>}
            <div style={styles.previewControls}>
              <button style={{ ...styles.previewBtn, ...(micOn ? {} : styles.previewBtnOff) }} onClick={toggleMic}>
                {micOn ? <Mic size={18} /> : <MicOff size={18} />}
              </button>
              <button style={{ ...styles.previewBtn, ...(camOn ? {} : styles.previewBtnOff) }} onClick={toggleCam}>
                {camOn ? <Video size={18} /> : <VideoOff size={18} />}
              </button>
            </div>
          </div>

          <div style={styles.lobbyMeta}>
            <div style={styles.lobbyInfoRow}>
              <Users size={16} color="var(--text-muted)" />
              <span style={styles.lobbyInfoText}>{participants.length} team members waiting</span>
            </div>
          </div>

          <div style={styles.linkRow}>
            <div style={styles.linkBox}>
              <p style={styles.linkText}>{activeMeeting?.code}</p>
            </div>
            <button style={styles.copyBtn} onClick={copyLink}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div style={{display:'flex', gap:'12px'}}>
            <button style={styles.cancelBtn} onClick={() => setView('dashboard')}>Cancel</button>
            <button style={styles.joinBtn} onClick={joinMeeting}>
              Join Meeting
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── IN MEETING VIEW ───────────────────────────────────────────────────────
  return (
    <div style={styles.room}>
      {/* Top Header */}
      <div style={styles.roomHeader}>
        <div style={styles.roomInfo}>
          {recording && <div style={{display:'flex', alignItems:'center', gap:'6px', background:'rgba(239,68,68,0.2)', padding:'4px 8px', borderRadius:'4px', color:'#EF4444', fontSize:'12px', fontWeight:'600'}}><Circle size={10} fill="#EF4444"/> REC</div>}
          <span style={styles.roomTitle}>{activeMeeting?.title}</span>
          <span style={styles.timer}>Code: {activeMeeting?.code} · {formatTime(elapsed)}</span>
        </div>
        <div style={styles.roomHeaderRight}>
          <div style={styles.layoutToggle}>
            <button style={{...styles.layoutBtn, ...(layout==='grid'?styles.layoutBtnAct:{})}} onClick={()=>setLayout('grid')}><LayoutGrid size={16}/></button>
            <button style={{...styles.layoutBtn, ...(layout==='speaker'?styles.layoutBtnAct:{})}} onClick={()=>setLayout('speaker')}><Layout size={16}/></button>
          </div>
          <button style={{...styles.roomIconBtn, ...(sidebarPanel==='notes'?styles.iconBtnAct:{})}} onClick={() => setSidebarPanel(p=>p==='notes'?null:'notes')} title="Notes">
            <FileText size={18} />
          </button>
          <button style={{...styles.roomIconBtn, ...(sidebarPanel==='chat'?styles.iconBtnAct:{})}} onClick={() => setSidebarPanel(p=>p==='chat'?null:'chat')} title="Chat">
            <MessageSquare size={18} />
          </button>
          <button style={styles.roomIconBtn} onClick={() => setParticipantsOpen(true)} title="Participants">
            <Users size={18} />
            <span>{participants.length}</span>
          </button>
        </div>
      </div>

      <div style={{display:'flex', flex:1, overflow:'hidden'}}>
        {/* Main Video Area */}
        <div style={{...styles.videoGrid, gridTemplateColumns: screenSharing || layout==='speaker' ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))', padding: screenSharing || layout==='speaker' ? '16px 16px 16px 0' : '16px'}}>
          
          {screenSharing && (
            <div style={styles.screenTile}>
              <video ref={screenVideoRef} autoPlay playsInline style={styles.screenVideo} />
              <div style={styles.tileLabel}><Monitor size={14} /> You are sharing screen</div>
            </div>
          )}

          {(!screenSharing && layout === 'speaker' && participants.length > 1) && (
            <div style={styles.screenTile}>
               <div style={styles.avatarTileLarge}>
                  <div style={{ ...styles.avatarTileImg, backgroundColor:'var(--primary)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'48px', fontWeight:'800' }}>
                    {participants[1].name[0]}
                  </div>
                </div>
                <div style={styles.tileLabel}>{participants[1].name}</div>
            </div>
          )}

          <div style={(screenSharing || layout==='speaker') ? styles.sideCol : {display:'contents'}}>
            {/* Self tile */}
            <div style={styles.videoTile}>
              <video ref={localVideoRef} autoPlay muted playsInline style={{ ...styles.tileVideo, transform: 'scaleX(-1)' }} />
              {!camOn && <div style={styles.noVideo}><VideoOff size={28} color="white" /></div>}
              <div style={styles.tileLabel}>
                {handRaised && '✋ '}{activeUser.name} (You)
              </div>
            </div>
            {/* Remote participants */}
            {remoteStreams.map(s => (
              <RemoteVideo key={s.userId} stream={s.stream} name={s.name} />
            ))}
            {(!remoteStreams.length && !screenSharing && layout === 'grid') && participants.filter(u => u.id !== activeUser.id).slice(0, 3).map(u => (
              <div key={u.id} style={styles.videoTile}>
                <div style={styles.avatarTile}>
                  <div style={{ ...styles.avatarTileImg, backgroundColor:'var(--bg-main)', color:'var(--text-main)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'24px', fontWeight:'700', border:'1px solid var(--border)' }}>
                    {u.name[0]}
                  </div>
                </div>
                <div style={styles.tileLabel}>{u.name}</div>
                <div style={styles.tileStatus}>
                  <Mic size={12} color="white" style={{ opacity: 0.7 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Panel */}
        {sidebarPanel && (
          <div style={styles.sidebarPanel}>
            <div style={styles.sidebarHeader}>
              <h3 style={styles.sidebarTitle}>{sidebarPanel === 'chat' ? 'Meeting Chat' : 'Shared Notes'}</h3>
              <button style={styles.closeSidebarBtn} onClick={() => setSidebarPanel(null)}>✕</button>
            </div>
            
            {sidebarPanel === 'chat' && (
              <>
                <div style={styles.chatMessages}>
                  {chatMessages.map((m, i) => (
                    <div key={i} style={styles.chatMsg}>
                      <div style={styles.chatMsgHeader}>
                        <span style={styles.chatMsgUser}>{m.user}</span>
                        <span style={styles.chatMsgTime}>{m.time}</span>
                      </div>
                      <p style={styles.chatMsgText}>{m.text}</p>
                    </div>
                  ))}
                  {chatMessages.length === 0 && <div style={{padding:'20px', textAlign:'center', color:'rgba(255,255,255,0.4)', fontSize:'13px'}}>No messages yet.</div>}
                </div>
                <div style={styles.chatInputRow}>
                  <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChat()} placeholder="Send a message..." style={styles.chatInput} />
                  <button style={styles.sendBtn} onClick={sendChat}>Send</button>
                </div>
              </>
            )}

            {sidebarPanel === 'notes' && (
              <div style={{flex:1, display:'flex', flexDirection:'column', padding:'16px'}}>
                <textarea 
                  value={notes} 
                  onChange={e=>setNotes(e.target.value)} 
                  style={{flex:1, width:'100%', backgroundColor:'transparent', border:'none', color:'rgba(255,255,255,0.9)', resize:'none', outline:'none', fontSize:'14px', lineHeight:'1.5'}}
                  placeholder="Type notes here... Everyone in the meeting can see these."
                />
                <button style={{...D.primaryBtn, width:'100%', justifyContent:'center'}} onClick={() => toast.success('Notes saved to project')}><FileText size={16}/> Save Notes</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div style={styles.controls}>
        <div style={{display:'flex', gap:'8px'}}>
           <button style={{ ...styles.ctrlBtn, ...(micOn ? {} : styles.ctrlBtnOff) }} onClick={toggleMic} title={micOn ? 'Mute mic' : 'Unmute mic'}>
            {micOn ? <Mic size={22} /> : <MicOff size={22} />}
          </button>
          <button style={{ ...styles.ctrlBtn, ...(camOn ? {} : styles.ctrlBtnOff) }} onClick={toggleCam} title={camOn ? 'Stop camera' : 'Start camera'}>
            {camOn ? <Video size={22} /> : <VideoOff size={22} />}
          </button>
        </div>

        <div style={{display:'flex', gap:'8px'}}>
          <button style={{ ...styles.ctrlBtn, ...(screenSharing ? styles.ctrlBtnActive : {}) }} onClick={toggleScreenShare} title="Share screen">
            {screenSharing ? <MonitorOff size={22} /> : <Monitor size={22} />}
          </button>
          <button style={{ ...styles.ctrlBtn, ...(handRaised ? styles.ctrlBtnActive : {}) }} onClick={() => { setHandRaised(p => !p); toast(handRaised ? 'Hand lowered' : '✋ Hand raised', { duration: 1500 }); }}>
            <Hand size={22} />
          </button>
          <button style={styles.ctrlBtn} onClick={() => toast('Reactions coming soon', {icon:'😊'})}>
            <Smile size={22} />
          </button>
          <button style={{...styles.ctrlBtn, ...(recording ? styles.ctrlBtnActive : {})}} onClick={() => {setRecording(!recording); toast(recording ? 'Recording stopped' : 'Recording started');}}>
             <Circle size={22} color={recording ? '#EF4444' : 'currentColor'}/>
          </button>
        </div>

        <button style={styles.endBtn} onClick={leaveMeeting}>
          <Phone size={22} />
        </button>
      </div>

      <ParticipantsPanel 
        isOpen={participantsOpen} 
        onClose={() => setParticipantsOpen(false)} 
        participants={participants} 
        isHost={activeMeeting?.hostId === activeUser.id}
      />

      {showJoinModal && (
        <div style={M.overlay} onClick={() => setShowJoinModal(false)}>
          <div style={M.modal} onClick={e => e.stopPropagation()}>
            <div style={M.header}>
              <h3 style={M.title}>Join with Code</h3>
              <button style={M.close} onClick={() => setShowJoinModal(false)}>✕</button>
            </div>
            <div style={M.body}>
              <p style={M.label}>Enter the meeting code provided by the host</p>
              <input 
                autoFocus
                style={M.input} 
                placeholder="e.g. 8b2a-c4d1" 
                value={joinCode}
                onChange={e => setJoinCode(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleJoinWithCode()}
              />
              <div style={M.footer}>
                <button style={M.cancel} onClick={() => setShowJoinModal(false)}>Cancel</button>
                <button style={M.join} onClick={handleJoinWithCode}>Join Meeting</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showScheduleModal && (
        <div style={M.overlay} onClick={() => setShowScheduleModal(false)}>
          <div style={M.modal} onClick={e => e.stopPropagation()}>
            <div style={M.header}>
              <h3 style={M.title}>Schedule Meeting</h3>
              <button style={M.close} onClick={() => setShowScheduleModal(false)}>✕</button>
            </div>
            <div style={M.body}>
              <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
                <div>
                  <p style={{...M.label, marginBottom:'8px'}}>Meeting Title</p>
                  <input style={M.input} placeholder="Project Sync" value={scheduleData.title} onChange={e => setScheduleData({...scheduleData, title: e.target.value})} />
                </div>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px'}}>
                  <div>
                    <p style={{...M.label, marginBottom:'8px'}}>Date</p>
                    <input type="date" style={M.input} value={scheduleData.date} onChange={e => setScheduleData({...scheduleData, date: e.target.value})} />
                  </div>
                  <div>
                    <p style={{...M.label, marginBottom:'8px'}}>Time</p>
                    <input type="time" style={M.input} value={scheduleData.time} onChange={e => setScheduleData({...scheduleData, time: e.target.value})} />
                  </div>
                </div>
              </div>
              <div style={{...M.footer, marginTop:'24px'}}>
                <button style={M.cancel} onClick={() => setShowScheduleModal(false)}>Cancel</button>
                <button style={M.join} onClick={handleSchedule}>Schedule</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const M = {
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 4000 },
  modal: { backgroundColor: 'white', borderRadius: 'var(--radius-lg)', width: '400px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', borderBottom: '1px solid var(--border-light)' },
  title: { fontSize: '18px', fontWeight: '700', color: 'var(--text-main)' },
  close: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)' },
  body: { padding: '24px' },
  label: { fontSize: '14px', color: 'var(--text-muted)', marginBottom: '16px' },
  input: { width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '16px', outline: 'none', marginBottom: '24px' },
  footer: { display: 'flex', gap: '12px' },
  cancel: { flex: 1, padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', backgroundColor: 'white', fontWeight: '600', cursor: 'pointer' },
  join: { flex: 2, padding: '12px', borderRadius: 'var(--radius-md)', border: 'none', backgroundColor: 'var(--primary)', color: 'white', fontWeight: '600', cursor: 'pointer' }
};

// Dashboard Styles
const D = {
  container: { display: 'flex', flexDirection: 'column', gap: '32px', paddingBottom: '40px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: '28px', fontWeight: '800' },
  subtitle: { fontSize: '15px', color: 'var(--text-muted)', marginTop: '4px' },
  actions: { display: 'flex', alignItems: 'center', gap: '20px' },
  joinInputGroup: { display: 'flex', alignItems: 'center', gap: '12px' },
  inputWrapper: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: 'white', width: '280px', transition: 'border-color 0.2s' },
  inlineInput: { border: 'none', outline: 'none', fontSize: '15px', flex: 1, color: 'var(--text-main)' },
  inlineJoinBtn: { border: 'none', background: 'none', color: 'var(--primary)', fontWeight: '700', fontSize: '15px', padding: '0 8px' },
  primaryBtn: { backgroundColor: 'var(--primary)', color: 'white', padding: '12px 24px', borderRadius: 'var(--radius-md)', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '15px', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' },
  secBtn: { backgroundColor: 'white', color: 'var(--text-main)', padding: '12px 24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '15px', cursor: 'pointer', transition: 'background 0.2s' },
  grid: { 
    display: 'grid', 
    gridTemplateColumns: window.innerWidth <= 1024 ? '1fr' : '1fr 340px', 
    gap: '24px' 
  },
  upcomingCol: { display: 'flex', flexDirection: 'column', gap: '16px', display: window.innerWidth <= 1024 ? 'none' : 'flex' },
  sectionTitle: { fontSize: '16px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)', marginBottom: '4px' },
  cardList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  meetingCard: { display: 'flex', alignItems: 'center', padding: '20px', gap: '20px', transition: 'transform 0.2s, box-shadow 0.2s' },
  cardTime: { display: 'flex', flexDirection: 'column', alignItems: 'center', paddingRight: '20px', borderRight: '1px solid var(--border-light)' },
  timeText: { fontSize: '16px', fontWeight: '700', color: 'var(--text-main)' },
  durText: { fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' },
  cardInfo: { flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' },
  cardTitle: { fontSize: '16px', fontWeight: '700' },
  cardMeta: { display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-muted)' },
  metaItem: { display: 'flex', alignItems: 'center', gap: '4px' },
  joinBtn: { padding: '8px 24px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontWeight: '600', color: 'var(--primary)', cursor: 'pointer' },
  scheduleBtn: { padding: '16px', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: 'transparent', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', transition: 'background 0.2s' },
  sideCol: { display: 'flex', flexDirection: 'column', gap: '16px' },
  quickStart: { padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', background: 'linear-gradient(180deg, white 0%, var(--bg-main) 100%)' },
  timeDisp: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' },
  recordingsList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  recCard: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', cursor: 'pointer' },
  recThumb: { width: '80px', height: '50px', backgroundColor: 'var(--primary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  recInfo: { flex: 1 },
  recTitle: { fontSize: '14px', fontWeight: '600' },
  recMeta: { fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }
};

const styles = {
  // Lobby
  lobby: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' },
  lobbyCard: { width: '520px', display: 'flex', flexDirection: 'column', gap: '24px', padding: '36px' },
  lobbyHeader: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' },
  meetIcon: { width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' },
  lobbyTitle: { fontSize: '24px', fontWeight: '700' },
  lobbySubtitle: { fontSize: '14px', color: 'var(--text-muted)' },
  previewBox: { position: 'relative', aspectRatio: '16/9', backgroundColor: '#0F172A', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  previewVideo: { width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' },
  camOffOverlay: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0F172A' },
  previewControls: { position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '12px' },
  previewBtn: { width: '40px', height: '40px', borderRadius: '50%', border: 'none', backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(8px)' },
  previewBtnOff: { backgroundColor: 'var(--danger)' },
  lobbyMeta: { display: 'flex', flexDirection: 'column', gap: '12px' },
  lobbyInfoRow: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-muted)' },
  lobbyInfoText: { fontSize: '14px', color: 'var(--text-muted)' },
  linkRow: { display: 'flex', gap: '8px' },
  linkBox: { flex: 1, padding: '10px 14px', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' },
  linkText: { fontSize: '13px', color: 'var(--text-muted)', whiteSpace: 'nowrap' },
  copyBtn: { display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', backgroundColor: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  joinBtn: { flex:1, backgroundColor: 'var(--primary)', color: 'white', padding: '12px', borderRadius: 'var(--radius-md)', border: 'none', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  cancelBtn: { padding:'12px 24px', backgroundColor:'white', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', fontSize:'15px', fontWeight:'600', cursor:'pointer'},
  
  // Room
  room: { display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)', backgroundColor: '#0A0F1E', borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative' },
  roomHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)' },
  roomInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
  roomTitle: { fontSize: '16px', fontWeight: '700', color: 'white' },
  timer: { fontSize: '14px', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' },
  roomHeaderRight: { display: 'flex', alignItems:'center', gap: '8px' },
  roomIconBtn: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', backgroundColor: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 'var(--radius-md)', color: 'white', fontSize: '13px', cursor: 'pointer', transition:'background 0.2s' },
  iconBtnAct: { backgroundColor: 'var(--primary)', color:'white' },
  layoutToggle: { display:'flex', backgroundColor:'rgba(255,255,255,0.08)', borderRadius:'var(--radius-md)', overflow:'hidden', marginRight:'12px'},
  layoutBtn: { padding:'8px', background:'none', border:'none', color:'rgba(255,255,255,0.5)', cursor:'pointer' },
  layoutBtnAct: { backgroundColor:'rgba(255,255,255,0.15)', color:'white' },
  
  videoGrid: { 
    display: 'grid', 
    gap: '16px', 
    overflow: 'hidden',
    gridTemplateColumns: window.innerWidth <= 768 ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))'
  },
  sideCol: { display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', width: window.innerWidth <= 768 ? '100%' : '280px' },
  screenTile: { position: 'relative', backgroundColor: '#1E293B', borderRadius: 'var(--radius-md)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', height:'100%', marginLeft: window.innerWidth <= 768 ? '0' : '16px' },
  screenVideo: { width: '100%', height: '100%', objectFit: 'contain' },
  videoTile: { position: 'relative', backgroundColor: '#1E293B', borderRadius: 'var(--radius-md)', overflow: 'hidden', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  tileVideo: { width: '100%', height: '100%', objectFit: 'cover' },
  noVideo: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1E293B' },
  tileLabel: { position: 'absolute', bottom: '12px', left: '12px', fontSize: '12px', fontWeight: '600', color: 'white', backgroundColor: 'rgba(0,0,0,0.6)', padding: '4px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px', backdropFilter:'blur(4px)' },
  tileStatus: { position: 'absolute', top: '12px', right: '12px', backgroundColor:'rgba(0,0,0,0.5)', padding:'4px', borderRadius:'50%' },
  avatarTile: { width: '64px', height: '64px', borderRadius: '50%', overflow: 'hidden', border:'2px solid rgba(255,255,255,0.1)' },
  avatarTileLarge: { width: '120px', height: '120px', borderRadius: '50%', overflow: 'hidden', border:'3px solid rgba(255,255,255,0.1)' },
  avatarTileImg: { width: '100%', height: '100%', objectFit: 'cover' },
  
  controls: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    padding: window.innerWidth <= 768 ? '12px 16px' : '16px 24px', 
    borderTop: '1px solid rgba(255,255,255,0.07)', 
    background:'linear-gradient(0deg, rgba(0,0,0,0.2) 0%, transparent 100%)',
    flexWrap: 'wrap',
    gap: '8px'
  },
  ctrlBtn: { display: 'flex', alignItems: 'center', justifyContent:'center', width: window.innerWidth <= 768 ? '40px' : '48px', height: window.innerWidth <= 768 ? '40px' : '48px', backgroundColor: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', color: 'white', cursor: 'pointer', transition: 'all 0.2s ease' },
  ctrlBtnOff: { backgroundColor: 'rgba(239,68,68,0.2)', color: '#EF4444' },
  ctrlBtnActive: { backgroundColor: 'rgba(37,99,235,0.3)', color: '#60A5FA' },
  endBtn: { display: 'flex', alignItems: 'center', justifyContent:'center', padding: window.innerWidth <= 768 ? '0 16px' : '0 24px', height: window.innerWidth <= 768 ? '40px' : '48px', backgroundColor: 'var(--danger)', border: 'none', borderRadius: '24px', color: 'white', cursor: 'pointer', fontWeight: '600' },
  
  sidebarPanel: { width: '320px', backgroundColor: '#111827', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column' },
  sidebarHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.08)' },
  sidebarTitle: { fontSize: '15px', fontWeight: '700', color: 'white' },
  closeSidebarBtn: { background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '16px' },
  chatMessages: { flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' },
  chatMsg: { display: 'flex', flexDirection: 'column', gap: '4px' },
  chatMsgHeader: { display: 'flex', justifyContent: 'space-between' },
  chatMsgUser: { fontSize: '13px', fontWeight: '700', color: '#60A5FA' },
  chatMsgTime: { fontSize: '11px', color: 'rgba(255,255,255,0.3)' },
  chatMsgText: { fontSize: '14px', color: 'rgba(255,255,255,0.85)', lineHeight: '1.4' },
  chatInputRow: { padding: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '8px' },
  chatInput: { flex: 1, padding: '10px 14px', backgroundColor: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '8px', color: 'white', fontSize: '13px', outline: 'none' },
  sendBtn: { padding: '8px 14px', backgroundColor: 'var(--primary)', border: 'none', borderRadius: '8px', color: 'white', fontWeight: '600', fontSize: '13px', cursor: 'pointer' },
};

export default MeetingRoom;
