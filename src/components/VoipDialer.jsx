import React, { useState, useEffect, useRef } from 'react';
import { PhoneOff, Mic, MicOff, Video, VideoOff, Maximize2, X, MoreVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';

const VoipDialer = ({ isOpen, onClose, contact }) => {
  const { localStream, setLocalStream, remoteStream } = useApp();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideo, setIsVideo] = useState(true); // Start with video ON by default
  const [callState, setCallState] = useState('calling'); 
  const [duration, setDuration] = useState(0);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Timer logic
  useEffect(() => {
    let interval;
    if (callState === 'ongoing') {
      interval = setInterval(() => setDuration(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  // Request local media
  useEffect(() => {
    if (isOpen && !localStream) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          setLocalStream(stream);
          if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        })
        .catch(err => console.error('Media error:', err));
    }
  }, [isOpen]);

  // Sync Hardware Tracks with UI Buttons
  useEffect(() => {
    if (localStream) {
      // Toggle Camera Track
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) videoTrack.enabled = isVideo;

      // Toggle Microphone Track
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) audioTrack.enabled = !isMuted;
    }
  }, [isVideo, isMuted, localStream]);

  // Handle Remote Stream
  useEffect(() => {
    if (remoteStream) {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
      setCallState('ongoing');
    }
  }, [remoteStream]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        style={styles.wrapper}
      >
        <div style={styles.container}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.timerBadge}>
              <div style={styles.recordDot} />
              <span>{callState === 'calling' ? 'Connecting...' : formatTime(duration)}</span>
            </div>
            <div style={styles.headerRight}>
              <button onClick={onClose} style={styles.miniBtn}><X size={16} /></button>
            </div>
          </div>

          {/* Main Avatar / Video Area */}
          <div style={styles.mainArea}>
            <div style={styles.avatarWrapper}>
              {/* Pulsing Speaker Rings (GMeet Style) */}
              {callState === 'ongoing' && (
                <>
                   <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={styles.pulseRing1} />
                   <motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 2, delay: 0.5 }} style={styles.pulseRing2} />
                </>
              )}
              
              <div style={styles.avatarInner}>
                {/* ALWAYS RENDER THE VIDEO ELEMENT (it handles audio too!) */}
                <video 
                  ref={remoteVideoRef} 
                  autoPlay 
                  playsInline 
                  style={{...styles.videoFill, display: (remoteStream && isVideo) ? 'block' : 'none'}} 
                />
                
                {/* Show Avatar only if video is off or missing */}
                {(!remoteStream || !isVideo) && (
                  <img 
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${contact?.avatar || 'Felix'}`} 
                    alt="User" 
                    style={styles.avatarImg} 
                  />
                )}
              </div>

              {/* Local Preview (Me) */}
              {localStream && (
                <div style={styles.localPreview}>
                  <video ref={localVideoRef} autoPlay muted playsInline style={styles.videoFill} />
                </div>
              )}
            </div>
            
            <div style={styles.info}>
              <h3 style={styles.name}>{contact?.name || 'In Call'}</h3>
              <p style={styles.statusText}>{callState === 'ongoing' ? 'Talking...' : 'Waiting for others...'}</p>
            </div>
          </div>

          {/* Footer Controls (GMeet Style Floating Bar) */}
          <div style={styles.footer}>
            <button onClick={() => setIsMuted(!isMuted)} style={{...styles.controlBtn, backgroundColor: isMuted ? '#ea4335' : 'rgba(255,255,255,0.1)'}}>
              {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
            
            <button onClick={() => setIsVideo(!isVideo)} style={{...styles.controlBtn, backgroundColor: isVideo ? 'var(--primary)' : 'rgba(255,255,255,0.1)'}}>
              {isVideo ? <Video size={20} /> : <VideoOff size={20} />}
            </button>

            <button style={styles.controlBtn}>
              <MoreVertical size={20} />
            </button>

            <button onClick={onClose} style={styles.endBtn}>
              <PhoneOff size={22} color="white" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

const styles = {
  wrapper: { position: 'fixed', bottom: '24px', right: '24px', width: '360px', zIndex: 1000 },
  container: { background: '#1e2124', borderRadius: '24px', padding: '24px', color: 'white', boxShadow: '0 24px 48px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  timerBadge: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(0,0,0,0.3)', padding: '6px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' },
  recordDot: { width: '8px', height: '8px', backgroundColor: '#ea4335', borderRadius: '50%', animation: 'pulse 1.5s infinite' },
  miniBtn: { background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' },
  mainArea: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' },
  avatarWrapper: { position: 'relative', width: '160px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  avatarInner: { width: '120px', height: '120px', borderRadius: '50%', backgroundColor: '#3c4043', overflow: 'hidden', border: '4px solid #1e2124', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: '80%', height: '80%' },
  videoFill: { width: '100%', height: '100%', objectFit: 'cover' },
  pulseRing1: { position: 'absolute', width: '120px', height: '120px', borderRadius: '50%', border: '2px solid rgba(138, 180, 248, 0.4)', zIndex: 1 },
  pulseRing2: { position: 'absolute', width: '120px', height: '120px', borderRadius: '50%', border: '1px solid rgba(138, 180, 248, 0.2)', zIndex: 0 },
  localPreview: { position: 'absolute', bottom: '-10px', right: '-10px', width: '70px', height: '70px', borderRadius: '12px', overflow: 'hidden', border: '2px solid #1e2124', boxShadow: '0 8px 16px rgba(0,0,0,0.3)', zIndex: 3 },
  info: { textAlign: 'center' },
  name: { fontSize: '18px', fontWeight: '600', marginBottom: '4px' },
  statusText: { fontSize: '13px', color: '#9aa0a6' },
  footer: { display: 'flex', justifyContent: 'center', gap: '12px' },
  controlBtn: { width: '48px', height: '48px', borderRadius: '50%', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' },
  endBtn: { width: '64px', height: '48px', borderRadius: '24px', border: 'none', backgroundColor: '#ea4335', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
};

export default VoipDialer;
