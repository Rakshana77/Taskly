import React, { useState } from 'react';
import { Hash, Search, Send, Plus, MoreHorizontal, Smile, Paperclip, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Messages = ({ onCall, targetUserId }) => {
  const { channels, messages, users, activeUser, sendMessage, addChannel } = useApp();
  const [activeChannelId, setActiveChannelId] = useState(1);
  const [inputText, setInputText] = useState('');

  React.useEffect(() => {
    if (targetUserId) {
      handleDMClick(targetUserId);
    }
  }, [targetUserId]);
  
  const [showChannelModal, setShowChannelModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');

  const activeChannel = channels.find(c => c.id === activeChannelId);
  const channelMessages = messages.filter(m => String(m.channelid) === String(activeChannelId));
  
  const isDM = activeChannel?.type === 'dm';
  let dmUser = null;
  if (isDM && activeChannel.name.startsWith('dm_')) {
    const ids = activeChannel.name.replace('dm_', '').split('_');
    const otherUserId = ids.find(id => id !== activeUser?.id);
    dmUser = users.find(u => u.id === otherUserId);
  }

  const handleSend = () => {
    if (inputText.trim()) {
      sendMessage(activeChannelId, inputText);
      setInputText('');
    }
  };

  const handleDMClick = async (userId) => {
    // In our prototype, DMs are identified by a naming convention: dm_id1_id2
    const ids = [activeUser.id, userId].sort();
    const dmName = `dm_${ids[0]}_${ids[1]}`;
    
    let dmChannel = channels.find(c => c.name === dmName);
    if (!dmChannel) {
      // Create channel if it doesn't exist
      dmChannel = await addChannel(dmName, 'dm');
    }
    if (dmChannel) setActiveChannelId(dmChannel.id);
  };
  
  return (
    <div className="card" style={styles.container}>
      {showChannelModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={{marginBottom: '16px'}}>Create New Channel</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              addChannel(newChannelName).then(ch => {
                if(ch) setActiveChannelId(ch.id);
                setShowChannelModal(false);
              });
            }}>
              <input 
                autoFocus
                placeholder="e.g. project-updates" 
                value={newChannelName} 
                onChange={e => setNewChannelName(e.target.value)}
                style={{...styles.input, width: '100%', marginBottom: '16px'}}
              />
              <div style={{display: 'flex', gap: '8px', justifyContent: 'flex-end'}}>
                <button type="button" onClick={() => setShowChannelModal(false)} style={styles.cancelBtn}>Cancel</button>
                <button type="submit" style={styles.createBtn}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <h3 style={styles.sidebarTitle}>Messages</h3>
          <button style={styles.iconButton}><Search size={18} /></button>
        </div>
        
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionLabel}>Channels</span>
            <Plus size={16} color="var(--text-muted)" cursor="pointer" onClick={() => setShowChannelModal(true)} />
          </div>
          {channels.filter(c => c.type !== 'dm').map((ch) => (
            <div key={ch.id} onClick={() => setActiveChannelId(ch.id)} style={{ ...styles.item, ...(ch.id === activeChannelId ? styles.itemActive : {}) }}>
              <Hash size={16} /><span>{ch.name}</span>
            </div>
          ))}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionHeader}><span style={styles.sectionLabel}>Direct Messages</span></div>
          {users.filter(u => u.id !== activeUser?.id).map((u) => {
            const ids = [activeUser?.id, u.id].sort();
            const expectedDmName = `dm_${ids[0]}_${ids[1]}`;
            const isActive = activeChannel?.name === expectedDmName;
            
            return (
              <div key={u.id} onClick={() => handleDMClick(u.id)} style={{ ...styles.item, ...(isActive ? styles.itemActive : {}) }}>
                <div style={{ ...styles.statusDot, position: 'static', backgroundColor: u.status === 'Active' ? 'var(--success)' : 'var(--text-light)', border: 'none' }} />
                <span>{u.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={styles.chatArea}>
        <div style={styles.chatHeader}>
          <div style={styles.chatHeaderInfo}>
            {isDM ? (
              <h3 style={styles.chatTitle}>{dmUser?.name || 'Direct Message'}</h3>
            ) : (
              <>
                <Hash size={20} color="var(--text-main)" />
                <h3 style={styles.chatTitle}>{activeChannel?.name || 'general'}</h3>
              </>
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={styles.iconButton} onClick={() => onCall({ name: isDM ? dmUser?.name : `#${activeChannel?.name}`, role: isDM ? 'Voice Call' : 'Channel Call', avatar: isDM ? dmUser?.avatar : 'Felix', id: isDM ? dmUser?.id : null })}><Phone size={20} /></button>
            <button style={styles.iconButton}><MoreHorizontal size={20} /></button>
          </div>
        </div>

        <div style={styles.messageList}>
          {channelMessages.map((msg) => {
            const user = users.find(u => u.id === msg.userid);
            const isMe = msg.userid === activeUser?.id;
            return (
              <div key={msg.id} style={{ ...styles.messageItem, ...(isMe ? styles.messageItemMe : {}) }}>
                <div style={{ ...styles.messageContent, ...(isMe ? styles.messageContentMe : {}) }}>
                  <div style={styles.messageHeader}>
                    <span style={styles.userName}>{isMe ? 'You' : user?.name || 'User'}</span>
                    <span style={styles.time}>{msg.time}</span>
                  </div>
                  <p style={styles.messageText}>{msg.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div style={styles.inputArea}>
          <div style={styles.inputContainer}>
            <button style={styles.inputIcon}><Paperclip size={18} /></button>
            <input 
              type="text" 
              placeholder={`Message ${isDM ? (dmUser?.name || 'User') : '#' + (activeChannel?.name || 'channel')}`} 
              style={styles.input} 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button style={styles.inputIcon}><Smile size={18} /></button>
            <button style={styles.sendButton} onClick={handleSend}><Send size={18} color="white" /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', padding: '0', height: 'calc(100vh - 120px)', overflow: 'hidden' },
  sidebar: { width: '280px', borderRight: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', padding: 'var(--space-lg)' },
  sidebarHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' },
  sidebarTitle: { fontSize: '18px', fontWeight: '700' },
  section: { display: 'flex', flexDirection: 'column', gap: '4px' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  sectionLabel: { fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  item: { display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 12px', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '14px', fontWeight: '500' },
  itemActive: { backgroundColor: 'var(--bg-main)', color: 'var(--primary)', fontWeight: '600' },
  chatArea: { flex: 1, display: 'flex', flexDirection: 'column' },
  chatHeader: { height: '64px', padding: '0 var(--space-lg)', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  chatHeaderInfo: { display: 'flex', alignItems: 'center', gap: '8px' },
  chatTitle: { fontSize: '16px', fontWeight: '700' },
  messageList: { flex: 1, overflowY: 'auto', padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  messageItem: { display: 'flex', gap: 'var(--space-md)', maxWidth: '80%' },
  messageItemMe: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  messageContent: { backgroundColor: 'var(--bg-main)', padding: '12px 16px', borderRadius: '0 16px 16px 16px' },
  messageContentMe: { backgroundColor: 'var(--primary)', color: 'white', borderRadius: '16px 16px 0 16px' },
  messageHeader: { display: 'flex', gap: '8px', marginBottom: '4px', alignItems: 'baseline' },
  userName: { fontSize: '13px', fontWeight: '700' },
  time: { fontSize: '11px', opacity: 0.7 },
  messageText: { fontSize: '14px', lineHeight: '1.5' },
  inputArea: { padding: 'var(--space-lg)', borderTop: '1px solid var(--border-light)' },
  inputContainer: { display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'var(--bg-main)', padding: '8px 12px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' },
  input: { flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: '14px' },
  inputIcon: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' },
  sendButton: { width: '36px', height: '36px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--primary)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  iconButton: { background: 'none', border: 'none', padding: '8px', cursor: 'pointer', color: 'var(--text-muted)' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { backgroundColor: 'white', padding: 'var(--space-lg)', borderRadius: 'var(--radius-lg)', width: '400px' },
  cancelBtn: { padding: '8px 16px', background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' },
  createBtn: { padding: '8px 16px', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer' },
  statusDot: { width: '10px', height: '10px', borderRadius: '50%' }
};

export default Messages;
