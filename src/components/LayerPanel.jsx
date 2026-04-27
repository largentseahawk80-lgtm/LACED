import React from 'react';
import { IconEye, IconEyeOff, IconLock, IconUnlock, IconX } from './Icons';

const DEFAULT_LAYERS = [
  { id: 'shadow', name: 'Shadow', visible: true, locked: true, opacity: 0.3 },
  { id: 'base', name: 'Base Color', visible: true, locked: false, opacity: 1 },
  { id: 'pattern', name: 'Pattern', visible: true, locked: false, opacity: 0.7 },
  { id: 'overlay', name: 'Overlay Art', visible: true, locked: false, opacity: 1 },
  { id: 'logo', name: 'Logos', visible: true, locked: false, opacity: 1 },
  { id: 'text', name: 'Text', visible: true, locked: false, opacity: 1 },
  { id: 'stitching', name: 'Stitching', visible: true, locked: true, opacity: 0.8 },
  { id: 'highlights', name: 'Highlights', visible: true, locked: true, opacity: 0.4 },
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
    maxHeight: '70vh',
    display: 'flex',
    flexDirection: 'column',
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
  list: {
    flex: 1,
    overflowY: 'auto',
    padding: '0 var(--sp-4)',
  },
  layerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--sp-3)',
    padding: 'var(--sp-3) var(--sp-3)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--sp-2)',
    background: 'var(--bg-card)',
    transition: 'all 0.15s',
  },
  layerRowActive: {
    background: 'var(--accent-soft)',
    border: '1px solid var(--accent)',
  },
  layerColor: {
    width: 8,
    height: 32,
    borderRadius: 4,
    flexShrink: 0,
  },
  layerInfo: {
    flex: 1,
    minWidth: 0,
  },
  layerName: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  layerMeta: {
    fontSize: '10px',
    color: 'var(--text-tertiary)',
    marginTop: 1,
  },
  layerBtn: {
    width: 32, height: 32,
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-secondary)',
    flexShrink: 0,
  },
  layerBtnActive: {
    color: 'var(--accent)',
  },
  opacitySlider: {
    width: 60,
    height: 3,
    WebkitAppearance: 'none',
    appearance: 'none',
    background: 'var(--border)',
    borderRadius: 2,
    outline: 'none',
  },
};

const LAYER_COLORS = {
  shadow: '#555',
  base: '#3498DB',
  pattern: '#E67E22',
  overlay: '#9B59B6',
  logo: '#E74C3C',
  text: '#2ECC71',
  stitching: '#F1C40F',
  highlights: '#00E5FF',
};

export default function LayerPanel({ layers, activeLayer, onLayerChange, onActiveLayerChange, onClose }) {
  const currentLayers = layers || DEFAULT_LAYERS;

  const toggleVisible = (id) => {
    const updated = currentLayers.map(l =>
      l.id === id ? { ...l, visible: !l.visible } : l
    );
    onLayerChange(updated);
  };

  const toggleLocked = (id) => {
    const updated = currentLayers.map(l =>
      l.id === id ? { ...l, locked: !l.locked } : l
    );
    onLayerChange(updated);
  };

  const changeOpacity = (id, opacity) => {
    const updated = currentLayers.map(l =>
      l.id === id ? { ...l, opacity } : l
    );
    onLayerChange(updated);
  };

  return (
    <>
      <div style={styles.overlay} onClick={onClose} />
      <div style={styles.panel} className="animate-slide-up">
        <div style={styles.handle} />
        <div style={styles.header}>
          <div style={styles.title}>LAYERS</div>
          <button style={styles.closeBtn} onClick={onClose}>
            <IconX size={16} />
          </button>
        </div>
        <div style={styles.list}>
          {[...currentLayers].reverse().map((layer) => (
            <div
              key={layer.id}
              style={{
                ...styles.layerRow,
                ...(activeLayer === layer.id ? styles.layerRowActive : {}),
                opacity: layer.visible ? 1 : 0.4,
              }}
              onClick={() => !layer.locked && onActiveLayerChange(layer.id)}
            >
              <div
                style={{
                  ...styles.layerColor,
                  background: LAYER_COLORS[layer.id] || '#888',
                }}
              />
              <div style={styles.layerInfo}>
                <div style={styles.layerName}>{layer.name}</div>
                <div style={styles.layerMeta}>
                  {layer.locked ? 'Locked' : 'Editable'} · {Math.round(layer.opacity * 100)}%
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(layer.opacity * 100)}
                onChange={(e) => changeOpacity(layer.id, Number(e.target.value) / 100)}
                style={styles.opacitySlider}
                onClick={(e) => e.stopPropagation()}
              />
              <button
                style={{
                  ...styles.layerBtn,
                  ...(layer.visible ? styles.layerBtnActive : {}),
                }}
                onClick={(e) => { e.stopPropagation(); toggleVisible(layer.id); }}
              >
                {layer.visible ? <IconEye size={16} /> : <IconEyeOff size={16} />}
              </button>
              <button
                style={{
                  ...styles.layerBtn,
                  ...(layer.locked ? { color: '#F1C40F' } : {}),
                }}
                onClick={(e) => { e.stopPropagation(); toggleLocked(layer.id); }}
              >
                {layer.locked ? <IconLock size={14} /> : <IconUnlock size={14} />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export { DEFAULT_LAYERS };
