import React, { useState } from 'react';
import { IconX, IconCheck, IconSave } from './Icons';

const styles = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.7)',
    zIndex: 200,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--sp-6)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
  },
  dialog: {
    background: 'var(--bg-elevated)',
    borderRadius: 'var(--radius-lg)',
    width: '100%',
    maxWidth: 380,
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 'var(--sp-5)',
    borderBottom: '1px solid var(--border)',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '22px',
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
  body: {
    padding: 'var(--sp-5)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-4)',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-2)',
  },
  label: {
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  input: {
    padding: 'var(--sp-3) var(--sp-4)',
    background: 'var(--bg-input)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
    fontSize: '14px',
  },
  tabs: {
    display: 'flex',
    gap: 'var(--sp-2)',
  },
  tab: {
    flex: 1,
    padding: 'var(--sp-3)',
    borderRadius: 'var(--radius-pill)',
    fontSize: '12px',
    fontWeight: 600,
    textAlign: 'center',
    background: 'var(--bg-card)',
    color: 'var(--text-secondary)',
    transition: 'all 0.2s',
  },
  tabActive: {
    background: 'var(--accent)',
    color: 'var(--text-inverse)',
  },
  saveBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--sp-2)',
    padding: 'var(--sp-4)',
    borderRadius: 'var(--radius-md)',
    background: 'var(--accent)',
    color: 'white',
    fontFamily: 'var(--font-display)',
    fontSize: '18px',
    letterSpacing: '2px',
    transition: 'all 0.15s',
  },
  success: {
    textAlign: 'center',
    padding: 'var(--sp-8) var(--sp-5)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'var(--sp-3)',
  },
  successIcon: {
    width: 56, height: 56,
    borderRadius: '50%',
    background: '#2ECC7133',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#2ECC71',
  },
};

export default function SaveDialog({ mode = 'design', onSave, onClose }) {
  const [saveType, setSaveType] = useState(mode); // 'template' or 'design'
  const [name, setName] = useState('');
  const [project, setProject] = useState('');
  const [customer, setCustomer] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      type: saveType,
      name: name.trim(),
      project: project.trim() || 'Default',
      customer: customer.trim(),
    });
    setSaved(true);
    setTimeout(() => onClose(), 1200);
  };

  if (saved) {
    return (
      <div style={styles.overlay} onClick={onClose}>
        <div style={styles.dialog} className="animate-scale" onClick={(e) => e.stopPropagation()}>
          <div style={styles.success}>
            <div style={styles.successIcon}>
              <IconCheck size={28} />
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', letterSpacing: '2px' }}>
              SAVED!
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {saveType === 'template' ? 'Template ready for reuse' : 'Design saved to your library'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.dialog} className="animate-scale" onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.title}>SAVE</div>
          <button style={styles.closeBtn} onClick={onClose}>
            <IconX size={16} />
          </button>
        </div>
        <div style={styles.body}>
          <div style={styles.tabs}>
            <button
              style={{ ...styles.tab, ...(saveType === 'template' ? styles.tabActive : {}) }}
              onClick={() => setSaveType('template')}
            >
              As Template
            </button>
            <button
              style={{ ...styles.tab, ...(saveType === 'design' ? styles.tabActive : {}) }}
              onClick={() => setSaveType('design')}
            >
              As Design
            </button>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Name *</label>
            <input
              style={styles.input}
              placeholder={saveType === 'template' ? 'e.g. Air Max 90 Side' : 'e.g. Client Red Colorway'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          {saveType === 'design' && (
            <>
              <div style={styles.field}>
                <label style={styles.label}>Project</label>
                <input
                  style={styles.input}
                  placeholder="e.g. Summer 2026 Collection"
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Customer</label>
                <input
                  style={styles.input}
                  placeholder="e.g. John Smith"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                />
              </div>
            </>
          )}

          <button
            style={{
              ...styles.saveBtn,
              opacity: name.trim() ? 1 : 0.4,
            }}
            onClick={handleSave}
            disabled={!name.trim()}
          >
            <IconSave size={18} />
            SAVE {saveType === 'template' ? 'TEMPLATE' : 'DESIGN'}
          </button>
        </div>
      </div>
    </div>
  );
}
