import React, { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

const AddMemberModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '', email: '', role: 'Member', dept: 'Engineering'
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const newUser = await api.createUser(formData);
      toast.success('Team member added successfully!');
      onSuccess(newUser);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2>Invite Team Member</h2>
          <button style={styles.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Full Name</label>
            <input 
              style={styles.input} 
              required 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
            />
          </div>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <input 
              type="email" 
              style={styles.input} 
              required 
              value={formData.email} 
              onChange={e => setFormData({...formData, email: e.target.value})} 
            />
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Role</label>
              <select 
                style={styles.select} 
                value={formData.role} 
                onChange={e => setFormData({...formData, role: e.target.value})}
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Member">Member</option>
                <option value="Contractor">Contractor</option>
              </select>
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Department</label>
              <select 
                style={styles.select} 
                value={formData.dept} 
                onChange={e => setFormData({...formData, dept: e.target.value})}
              >
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Product">Product</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
              </select>
            </div>
          </div>

          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  modal: {
    backgroundColor: 'white', borderRadius: 'var(--radius-lg)',
    width: '100%', maxWidth: '500px', padding: 'var(--space-xl)',
    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 'var(--space-xl)'
  },
  closeBtn: {
    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)'
  },
  form: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  row: { display: 'flex', gap: 'var(--space-lg)' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
  label: { fontSize: '14px', fontWeight: '600', color: 'var(--text-main)' },
  input: {
    padding: '10px 12px', borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)', fontSize: '14px', outline: 'none'
  },
  select: {
    padding: '10px 12px', borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)', fontSize: '14px', outline: 'none',
    backgroundColor: 'white'
  },
  footer: {
    display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)',
    marginTop: 'var(--space-xl)', paddingTop: 'var(--space-lg)',
    borderTop: '1px solid var(--border)'
  },
  cancelBtn: {
    padding: '10px 16px', borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)', background: 'white',
    fontWeight: '600', cursor: 'pointer'
  },
  submitBtn: {
    padding: '10px 16px', borderRadius: 'var(--radius-md)',
    border: 'none', background: 'var(--primary)', color: 'white',
    fontWeight: '600', cursor: 'pointer'
  }
};

export default AddMemberModal;
