import React from 'react';

const styles = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'var(--bg-void)',
    zIndex: 500,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--sp-6)',
  },
  spinner: {
    width: 56, height: 56,
    border: '3px solid var(--border)',
    borderTopColor: 'var(--accent)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '24px',
    letterSpacing: '3px',
    textAlign: 'center',
  },
  steps: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-3)',
    textAlign: 'center',
  },
  step: {
    fontSize: '12px',
    color: 'var(--text-tertiary)',
    letterSpacing: '0.5px',
    transition: 'all 0.3s',
  },
  stepActive: {
    color: 'var(--accent)',
    fontWeight: 600,
  },
  stepDone: {
    color: 'var(--text-secondary)',
  },
};

const STEPS = [
  'Detecting shoe outline',
  'Removing background',
  'Extracting panel lines',
  'Preserving stitching & structure',
  'Creating blank canvas template',
];

export default function ProcessingOverlay({ step = 0 }) {
  return (
    <div style={styles.overlay}>
      <div style={styles.spinner} />
      <div style={styles.title}>PROCESSING SHOE</div>
      <div style={styles.steps}>
        {STEPS.map((s, i) => (
          <div
            key={i}
            style={{
              ...styles.step,
              ...(i === step ? styles.stepActive : {}),
              ...(i < step ? styles.stepDone : {}),
            }}
          >
            {i < step ? '✓ ' : i === step ? '▸ ' : '  '}{s}
          </div>
        ))}
      </div>
    </div>
  );
}
