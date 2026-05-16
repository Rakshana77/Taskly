import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ title, value, trend, trendValue, icon: Icon, color, onClick }) => {
  const isPositive = trend === 'up';
  
  return (
    <div 
      className="card" 
      style={{ ...styles.card, cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
    >
      <div style={styles.header}>
        <div style={{ ...styles.iconContainer, backgroundColor: `${color}15` }}>
          <Icon size={24} color={color} />
        </div>
        <div style={styles.trendContainer}>
          {isPositive ? (
            <TrendingUp size={16} color="var(--success)" />
          ) : (
            <TrendingDown size={16} color="var(--danger)" />
          )}
          <span style={{ 
            ...styles.trendText, 
            color: isPositive ? 'var(--success)' : 'var(--danger)' 
          }}>
            {trendValue}%
          </span>
        </div>
      </div>
      
      <div style={styles.content}>
        <h3 style={styles.value}>{value}</h3>
        <p style={styles.title}>{title}</p>
      </div>
    </div>
  );
};

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-md)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  iconContainer: {
    padding: '10px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',
    borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--bg-main)',
  },
  trendText: {
    fontSize: '12px',
    fontWeight: '600',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  value: {
    fontSize: '28px',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  title: {
    fontSize: '14px',
    color: 'var(--text-muted)',
    fontWeight: '500',
  },
};

export default MetricCard;
