import React from 'react';
import { SignIn } from '@clerk/react';
import { Zap } from 'lucide-react';

const Login = () => {
  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.brand}>
          <div style={styles.logoIcon}><Zap size={24} color="white" /></div>
          <h1 style={styles.title}>Workforce</h1>
        </div>
        
        <div style={styles.authWrapper}>
          <SignIn 
            routing="hash"
            forceRedirectUrl="/"
            appearance={{
              elements: {
                formButtonPrimary: styles.clerkButton,
                card: styles.clerkCard
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { 
    height: '100vh', 
    width: '100vw', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    backgroundColor: 'var(--bg-main)',
    overflowY: 'auto',
    padding: '20px'
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '24px',
    width: '100%',
    maxWidth: '450px'
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px'
  },
  logoIcon: { 
    backgroundColor: 'var(--primary)', 
    width: '40px', 
    height: '40px', 
    borderRadius: '8px', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  title: { 
    fontSize: '32px', 
    fontWeight: '800', 
    color: 'var(--text-main)',
    letterSpacing: '-1px'
  },
  authWrapper: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center'
  },
  // Clerk Customization (Passing to appearance prop)
  clerkButton: {
    backgroundColor: 'var(--primary)',
    fontSize: '14px',
    textTransform: 'none',
    '&:hover': {
      backgroundColor: '#1d4ed8'
    }
  },
  clerkCard: {
    boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
    border: '1px solid var(--border)',
    width: '100%'
  }
};

export default Login;
