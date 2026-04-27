import React from 'react';
import { IconX } from './Icons';

const PATTERNS = [
  { name: 'None', id: 'none', preview: null },
  { name: 'Stripes', id: 'stripes' },
  { name: 'Checkers', id: 'checkers' },
  { name: 'Polka Dots', id: 'dots' },
  { name: 'Camo', id: 'camo' },
  { name: 'Carbon Fiber', id: 'carbon' },
  { name: 'Scales', id: 'scales' },
  { name: 'Denim', id: 'denim' },
];

const styles = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.6)',
    zIndex: 100,
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)',
  },
  panel: {
    position: 'fixed',
    bottom: 0, left: 0, right: 0,
    background: 'var(--bg-elevated)',
    borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0',
    zIndex: 101,
    paddingBottom: 'var(--safe-bottom)',
  },
  handle: {
    width: 40, height: 4,
    borderRadius: 2,
    background: 'var(--border)',
    margin: 'var(--sp-3) auto var(--sp-2)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 var(--sp-5) var(--sp-3)',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '20px',
    letterSpacing: '2px',
  },
  closeBtn: {
    width: 32, height: 32,
    borderRadius: '50%',
    background: 'var(--bg-card)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 'var(--sp-3)',
    padding: 'var(--sp-3) var(--sp-5) var(--sp-5)',
  },
  patternCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'var(--sp-2)',
    padding: 'var(--sp-3)',
    borderRadius: 'var(--radius-md)',
    background: 'var(--bg-card)',
    cursor: 'pointer',
    transition: 'all 0.15s',
    border: '2px solid transparent',
  },
  patternActive: {
    border: '2px solid var(--accent)',
    background: 'var(--accent-soft)',
  },
  patternPreview: {
    width: 48, height: 48,
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-input)',
    overflow: 'hidden',
  },
  patternName: {
    fontSize: '10px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    textAlign: 'center',
  },
};

function PatternPreview({ id, color }) {
  const c = color || '#666';
  const svgPatterns = {
    none: null,
    stripes: (
      <svg width="48" height="48"><defs><pattern id="ps" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke={c} strokeWidth="3" opacity="0.4"/>
      </pattern></defs><rect width="48" height="48" fill="url(#ps)"/></svg>
    ),
    checkers: (
      <svg width="48" height="48">
        {[0,1,2,3,4,5].map(r => [0,1,2,3,4,5].map(col => (
          (r+col)%2===0 && <rect key={`${r}${col}`} x={col*8} y={r*8} width="8" height="8" fill={c} opacity="0.3"/>
        )))}
      </svg>
    ),
    dots: (
      <svg width="48" height="48">
        {[0,1,2,3].map(r => [0,1,2,3].map(col => (
          <circle key={`${r}${col}`} cx={6+col*12} cy={6+r*12} r="3" fill={c} opacity="0.35"/>
        )))}
      </svg>
    ),
    camo: (
      <svg width="48" height="48">
        <ellipse cx="12" cy="15" rx="14" ry="8" fill={c} opacity="0.2" transform="rotate(20,12,15)"/>
        <ellipse cx="35" cy="30" rx="12" ry="6" fill={c} opacity="0.3" transform="rotate(-15,35,30)"/>
        <ellipse cx="20" cy="38" rx="10" ry="7" fill={c} opacity="0.15" transform="rotate(40,20,38)"/>
      </svg>
    ),
    carbon: (
      <svg width="48" height="48"><defs><pattern id="pc" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="3" height="3" fill={c} opacity="0.15"/><rect x="3" y="3" width="3" height="3" fill={c} opacity="0.08"/>
      </pattern></defs><rect width="48" height="48" fill="url(#pc)"/></svg>
    ),
    scales: (
      <svg width="48" height="48">
        {[0,1,2,3].map(r => [0,1,2,3].map(col => (
          <path key={`${r}${col}`} d={`M ${col*12 + (r%2)*6} ${r*10} a 6 6 0 0 0 12 0`} fill="none" stroke={c} strokeWidth="1" opacity="0.3"/>
        )))}
      </svg>
    ),
    denim: (
      <svg width="48" height="48"><defs><pattern id="pd" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <line x1="0" y1="0" x2="0" y2="4" stroke={c} strokeWidth="1" opacity="0.15"/>
      </pattern><pattern id="pd2" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
        <line x1="0" y1="0" x2="0" y2="4" stroke={c} strokeWidth="1" opacity="0.08"/>
      </pattern></defs><rect width="48" height="48" fill="url(#pd)"/><rect width="48" height="48" fill="url(#pd2)"/></svg>
    ),
  };

  return (
    <div style={styles.patternPreview}>
      {svgPatterns[id] || <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: 'var(--text-tertiary)' }}>∅</div>}
    </div>
  );
}

export default function PatternPanel({ activePattern, color, onPatternChange, onClose }) {
  return (
    <>
      <div style={styles.overlay} onClick={onClose} />
      <div style={styles.panel} className="animate-slide-up">
        <div style={styles.handle} />
        <div style={styles.header}>
          <div style={styles.title}>PATTERNS</div>
          <button style={styles.closeBtn} onClick={onClose}>
            <IconX size={16} />
          </button>
        </div>
        <div style={styles.grid}>
          {PATTERNS.map((p) => (
            <button
              key={p.id}
              style={{
                ...styles.patternCard,
                ...(activePattern === p.id ? styles.patternActive : {}),
              }}
              onClick={() => onPatternChange(p.id)}
            >
              <PatternPreview id={p.id} color={color} />
              <div style={styles.patternName}>{p.name}</div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
