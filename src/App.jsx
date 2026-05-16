import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import { useAuth, RedirectToSignIn } from '@clerk/react';

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Kanban from './pages/Kanban';
import Team from './pages/Team';
import Messages from './pages/Messages';
import MeetingRoom from './pages/MeetingRoom';
import VoipDialer from './components/VoipDialer'; 
import IncomingCallModal from './components/IncomingCallModal';

const App = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { loading, incomingCall, setIncomingCall, endCall, startCall, answerCall, supabaseLogout } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [chatTarget, setChatTarget] = useState(null);
  
  // VoIP State
  const [voipData, setVoipData] = useState({ isOpen: false, contact: null });

  const handleStartCall = (contact) => {
    console.log('App: Opening Dialer for', contact.name);
    setVoipData({ isOpen: true, contact });
    
    // If it has an ID, it's a private user. Otherwise, it's a channel.
    startCall(contact.id || 'general', !contact.id);
  };

  const handleCloseCall = () => {
    if (voipData.contact?.id) {
      endCall(voipData.contact.id);
    }
    setVoipData({ isOpen: false, contact: null });
  };

  const handleMessageUser = (userId) => {
    setChatTarget(userId);
    setActiveTab('messages');
  };

  if (!isLoaded || loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
        <div className="loader"></div>
      </div>
    );
  }

  if (!isSignedIn) return <RedirectToSignIn />;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onMessageUser={handleMessageUser} />;
      case 'projects':  return <Projects />;
      case 'kanban':    return <Kanban />;
      case 'team':      return <Team onCall={handleStartCall} onMessage={handleMessageUser} />;
      case 'messages':  return <Messages onCall={handleStartCall} targetUserId={chatTarget} />;
      case 'meetings':  return <MeetingRoom />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar 
        activePage={activeTab} 
        onNavigate={setActiveTab} 
        onLogout={supabaseLogout} 
      />
      <main style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-xl)', position: 'relative' }}>
        {renderContent()}
      </main>

      {/* VOIP DIALER */}
      <VoipDialer 
        isOpen={voipData.isOpen} 
        contact={voipData.contact} 
        onClose={handleCloseCall} 
      />

      {/* Incoming Call UI */}
      {incomingCall && (
        <IncomingCallModal 
          call={incomingCall} 
          onAccept={() => {
            setVoipData({ isOpen: true, contact: incomingCall.caller });
            answerCall(incomingCall);
            setIncomingCall(null);
          }}
          onReject={() => {
            if (incomingCall.from_id) endCall(incomingCall.from_id);
            setIncomingCall(null);
          }}
        />
      )}
    </div>
  );
};

export default App;
