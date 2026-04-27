import React, { useRef, useState } from 'react';
import { IconUpload, IconFolder, IconGrid, IconTrash, IconImage } from './Icons';
import { getTemplates, getDesigns, deleteTemplate, deleteDesign } from '../utils/storage';

const styles = {
  screen: {
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column',
    background: 'var(--bg-void)',
    paddingTop: 'var(--safe-top)',
    paddingBottom: 'var(--safe-bottom)',
  },
  header: {
    padding: 'var(--sp-6) var(--sp-5) var(--sp-3)',
    textAlign: 'center',
  },
  brand: {
    fontFamily: 'var(--font-display)',
    fontSize: '42px',
    letterSpacing: '3px',
    color: 'var(--text-primary)',
    lineHeight: 1,
  },
  brandAccent: {
    color: 'var(--accent)',
  },
  subtitle: {
    marginTop: 'var(--sp-2)',
    fontSize: '13px',
    color: 'var(--text-secondary)',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
  body: {
    flex: 1,
    overflowY: 'auto',
    padding: '0 var(--sp-5)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-5)',
  },
  dropzone: {
    border: '2px dashed var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--sp-10) var(--sp-6)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'var(--sp-4)',
    cursor: 'pointer',
    transition: 'all 0.25s',
    background: 'var(--bg-surface)',
    marginTop: 'var(--sp-4)',
  },
  dropzoneActive: {
    borderColor: 'var(--accent)',
    background: 'var(--accent-soft)',
    boxShadow: 'var(--shadow-glow)',
  },
  dropIcon: {
    width: 64, height: 64,
    borderRadius: '50%',
    background: 'var(--accent-soft)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--accent)',
  },
  dropTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '22px',
    letterSpacing: '1px',
  },
  dropHint: {
    fontSize: '12px',
    color: 'var(--text-tertiary)',
    textAlign: 'center',
    lineHeight: 1.5,
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '18px',
    letterSpacing: '2px',
    color: 'var(--text-secondary)',
    marginBottom: 'var(--sp-2)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--sp-3)',
  },
  card: {
    position: 'relative',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    background: 'var(--bg-card)',
    aspectRatio: '1',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  cardImg: {
    width: '100%', height: '100%',
    objectFit: 'cover',
  },
  cardLabel: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    padding: '4px 8px',
    background: 'rgba(0,0,0,0.7)',
    fontSize: '10px',
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  cardDelete: {
    position: 'absolute',
    top: 4, right: 4,
    width: 24, height: 24,
    borderRadius: '50%',
    background: 'rgba(0,0,0,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ff6b6b',
  },
  tabs: {
    display: 'flex',
    gap: 'var(--sp-2)',
    padding: '0 var(--sp-5)',
    marginTop: 'var(--sp-3)',
  },
  tab: {
    flex: 1,
    padding: 'var(--sp-3)',
    borderRadius: 'var(--radius-pill)',
    fontSize: '12px',
    fontWeight: 600,
    textAlign: 'center',
    letterSpacing: '0.5px',
    background: 'var(--bg-elevated)',
    color: 'var(--text-secondary)',
    transition: 'all 0.2s',
  },
  tabActive: {
    background: 'var(--accent)',
    color: 'var(--text-inverse)',
  },
  empty: {
    textAlign: 'center',
    padding: 'var(--sp-8) var(--sp-4)',
    color: 'var(--text-tertiary)',
    fontSize: '13px',
  },
  emptyIcon: {
    opacity: 0.3,
    marginBottom: 'var(--sp-3)',
  },
};

export default function UploadScreen({ onImageLoaded, onTemplateSelected }) {
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [activeTab, setActiveTab] = useState('templates');
  const [templates, setTemplates] = useState(() => getTemplates());
  const [designs, setDesigns] = useState(() => getDesigns());

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    onImageLoaded(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    handleFile(file);
  };

  const handleDeleteTemplate = (e, id) => {
    e.stopPropagation();
    deleteTemplate(id);
    setTemplates(getTemplates());
  };

  const handleDeleteDesign = (e, id) => {
    e.stopPropagation();
    deleteDesign(id);
    setDesigns(getDesigns());
  };

  const items = activeTab === 'templates' ? templates : designs;

  return (
    <div style={styles.screen} className="animate-fade">
      <div style={styles.header}>
        <div style={styles.brand}>
          SNEAKER <span style={styles.brandAccent}>STUDIO</span>
        </div>
        <div style={styles.subtitle}>Design Custom Kicks</div>
      </div>

      <div
        style={{ ...styles.dropzone, ...(dragging ? styles.dropzoneActive : {}) }}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div style={styles.dropIcon}>
          <IconUpload size={28} />
        </div>
        <div style={styles.dropTitle}>UPLOAD SHOE PHOTO</div>
        <div style={styles.dropHint}>
          Tap to choose or drag &amp; drop<br/>
          Side view · Angled · Top · Product shot
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <div style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(activeTab === 'templates' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('templates')}
        >
          Templates ({templates.length})
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === 'designs' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('designs')}
        >
          Designs ({designs.length})
        </button>
      </div>

      <div style={styles.body}>
        {items.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>
              {activeTab === 'templates' ? <IconGrid size={40} /> : <IconFolder size={40} />}
            </div>
            {activeTab === 'templates'
              ? 'No saved templates yet.\nUpload a shoe to create your first template.'
              : 'No saved designs yet.\nStart designing to save your work.'}
          </div>
        ) : (
          <div style={styles.grid}>
            {items.map((item) => (
              <div
                key={item.id}
                style={styles.card}
                onClick={() => {
                  if (activeTab === 'templates') {
                    onTemplateSelected(item.dataUrl);
                  }
                }}
              >
                <img src={item.dataUrl} alt={item.name} style={styles.cardImg} />
                <div style={styles.cardLabel}>{item.name}</div>
                <button
                  style={styles.cardDelete}
                  onClick={(e) =>
                    activeTab === 'templates'
                      ? handleDeleteTemplate(e, item.id)
                      : handleDeleteDesign(e, item.id)
                  }
                >
                  <IconTrash size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
        <div style={{ height: 40 }} />
      </div>
    </div>
  );
}
