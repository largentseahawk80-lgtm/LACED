import React, { useState } from 'react';
import { IconBrush, IconEraser, IconFill, IconText, IconImage } from './Icons';

const BRUSH_TYPES = [
  { id: 'round', label: 'Round', desc: 'Smooth soft brush' },
  { id: 'flat', label: 'Flat', desc: 'Hard edge fill' },
  { id: 'marker', label: 'Marker', desc: 'Chisel tip' },
  { id: 'pen', label: 'Pen', desc: 'Fine crisp line' },
  { id: 'spray', label: 'Spray', desc: 'Spray paint can' },
  { id: 'watercolor', label: 'Water', desc: 'Soft bleed wash' },
  { id: 'chalk', label: 'Chalk', desc: 'Dry dusty texture' },
];

const TOOLS = [
  { id: 'brush', icon: IconBrush, label: 'Paint' },
  { id: 'eraser', icon: IconEraser, label: 'Erase' },
  { id: 'fill', icon: IconFill, label: 'Fill' },
  { id: 'text', icon: IconText, label: 'Text' },
  { id: 'sticker', icon: IconImage, label: 'Logo' },
];

// 60 colors organized by hue rows — a real artist palette
const COLOR_PALETTE = [
  // Whites & grays
  ['#FFFFFF','#F5F5F5','#E0E0E0','#BDBDBD','#9E9E9E','#757575','#616161','#424242','#212121','#000000'],
  // Reds
  ['#FFEBEE','#FFCDD2','#EF9A9A','#E57373','#EF5350','#F44336','#E53935','#D32F2F','#C62828','#B71C1C'],
  // Oranges
  ['#FFF3E0','#FFE0B2','#FFCC80','#FFB74D','#FFA726','#FF9800','#FB8C00','#F57C00','#EF6C00','#E65100'],
  // Yellows
  ['#FFFDE7','#FFF9C4','#FFF59D','#FFF176','#FFEE58','#FFEB3B','#FDD835','#FBC02D','#F9A825','#F57F17'],
  // Greens
  ['#E8F5E9','#C8E6C9','#A5D6A7','#81C784','#66BB6A','#4CAF50','#43A047','#388E3C','#2E7D32','#1B5E20'],
  // Blues
  ['#E3F2FD','#BBDEFB','#90CAF9','#64B5F6','#42A5F5','#2196F3','#1E88E5','#1976D2','#1565C0','#0D47A1'],
  // Purples
  ['#F3E5F5','#E1BEE7','#CE93D8','#BA68C8','#AB47BC','#9C27B0','#8E24AA','#7B1FA2','#6A1B9A','#4A148C'],
  // Pinks
  ['#FCE4EC','#F8BBD0','#F48FB1','#F06292','#EC407A','#E91E63','#D81B60','#C2185B','#AD1457','#880E4F'],
  // Browns & earth tones
  ['#EFEBE9','#D7CCC8','#BCAAA4','#A1887F','#8D6E63','#795548','#6D4C41','#5D4037','#4E342E','#3E2723'],
];

const s = {
  wrap: {
    background: 'var(--bg-elevated)',
    borderTop: '1px solid var(--border)',
  },
  toolRow: {
    display: 'flex', alignItems: 'center', gap: 2,
    padding: '6px 8px', overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
  },
  toolBtn: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
    padding: '6px 10px', borderRadius: 10, fontSize: 9, fontWeight: 600,
    letterSpacing: '0.5px', color: 'var(--text-secondary)',
    transition: 'all 0.15s', flexShrink: 0, minWidth: 46,
  },
  toolActive: { background: 'var(--accent-soft)', color: 'var(--accent)' },
  section: {
    padding: '6px 10px', borderTop: '1px solid var(--border)',
    background: 'var(--bg-surface)',
  },
  sectionLabel: {
    fontSize: 9, fontWeight: 700, color: 'var(--text-tertiary)',
    letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6,
  },
  brushRow: {
    display: 'flex', gap: 6, overflowX: 'auto',
    WebkitOverflowScrolling: 'touch', paddingBottom: 2,
  },
  brushCard: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
    padding: '8px 10px', borderRadius: 10, background: 'var(--bg-card)',
    minWidth: 56, flexShrink: 0, border: '2px solid transparent',
    transition: 'all 0.15s', cursor: 'pointer',
  },
  brushCardActive: {
    border: '2px solid var(--accent)', background: 'var(--accent-soft)',
  },
  brushName: { fontSize: 10, fontWeight: 700, color: 'var(--text-primary)' },
  brushDesc: { fontSize: 8, color: 'var(--text-tertiary)' },
  colorGrid: {
    display: 'flex', flexDirection: 'column', gap: 2,
    maxHeight: 160, overflowY: 'auto',
  },
  colorRow: {
    display: 'flex', gap: 2, justifyContent: 'center',
  },
  swatch: {
    width: 26, height: 26, borderRadius: 4, border: '2px solid transparent',
    cursor: 'pointer', transition: 'all 0.1s', flexShrink: 0,
  },
  swatchActive: {
    border: '2px solid var(--accent)',
    boxShadow: '0 0 0 1px var(--bg-surface), 0 0 8px var(--accent-glow)',
    transform: 'scale(1.2)',
    zIndex: 2,
    position: 'relative',
  },
  sliderRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '4px 0',
  },
  sliderLabel: { fontSize: 10, color: 'var(--text-tertiary)', fontWeight: 700, minWidth: 46 },
  slider: {
    flex: 1, height: 6,
    WebkitAppearance: 'none', appearance: 'none',
    background: 'var(--border)', borderRadius: 3, outline: 'none',
  },
  sliderVal: { fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600, minWidth: 32, textAlign: 'right' },
  customColorWrap: {
    display: 'flex', alignItems: 'center', gap: 8, marginTop: 4,
  },
  customColorInput: {
    width: 32, height: 32, borderRadius: 6, border: '2px dashed var(--border)',
    cursor: 'pointer', padding: 0, overflow: 'hidden', background: 'var(--bg-card)',
  },
  customColorLabel: { fontSize: 10, color: 'var(--text-tertiary)' },
  activeSwatch: {
    width: 32, height: 32, borderRadius: 6, border: '2px solid var(--accent)',
    boxShadow: '0 0 8px var(--accent-glow)',
  },
  previewStroke: {
    height: 24, borderRadius: 4, background: 'var(--bg-card)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', marginTop: 4,
  },
};

// Draw a brush preview SVG
function BrushPreview({ type, color }) {
  const c = color || '#888';
  switch (type) {
    case 'round':
      return <svg width="32" height="20"><circle cx="16" cy="10" r="6" fill={c} opacity="0.8"/></svg>;
    case 'flat':
      return <svg width="32" height="20"><rect x="4" y="6" width="24" height="8" fill={c} opacity="0.9"/></svg>;
    case 'marker':
      return <svg width="32" height="20"><ellipse cx="16" cy="10" rx="10" ry="5" fill={c} opacity="0.55"/></svg>;
    case 'pen':
      return <svg width="32" height="20"><line x1="4" y1="16" x2="28" y2="4" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>;
    case 'spray':
      return <svg width="32" height="20">
        {Array.from({length: 20}, (_, i) => (
          <circle key={i} cx={8+Math.random()*16} cy={2+Math.random()*16} r={0.5+Math.random()*1.5} fill={c} opacity={0.2+Math.random()*0.5}/>
        ))}
      </svg>;
    case 'watercolor':
      return <svg width="32" height="20">
        <circle cx="16" cy="10" r="9" fill={c} opacity="0.15"/>
        <circle cx="16" cy="10" r="5" fill={c} opacity="0.25"/>
      </svg>;
    case 'chalk':
      return <svg width="32" height="20">
        {Array.from({length: 15}, (_, i) => (
          <rect key={i} x={4+Math.random()*22} y={4+Math.random()*12} width={1+Math.random()*2} height={1+Math.random()*2} fill={c} opacity={0.3+Math.random()*0.4}/>
        ))}
      </svg>;
    default:
      return <svg width="32" height="20"><circle cx="16" cy="10" r="6" fill={c}/></svg>;
  }
}

export default function Toolbar({
  tool, onToolChange,
  brushType, onBrushTypeChange,
  color, onColorChange,
  brushSize, onBrushSizeChange,
  eraserSize, onEraserSizeChange,
  opacity, onOpacityChange,
}) {
  const [expandColors, setExpandColors] = useState(false);

  return (
    <div style={s.wrap}>
      {/* Tool row */}
      <div style={s.toolRow}>
        {TOOLS.map((t) => {
          const Icon = t.icon;
          const active = tool === t.id;
          return (
            <button key={t.id}
              style={{ ...s.toolBtn, ...(active ? s.toolActive : {}) }}
              onClick={() => onToolChange(t.id)}
            >
              <Icon size={18} />
              {t.label}
            </button>
          );
        })}
        <div style={{ width: 1, height: 28, background: 'var(--border)', flexShrink: 0, margin: '0 4px' }} />
        {/* Current color swatch */}
        <div style={{ ...s.activeSwatch, background: color, flexShrink: 0 }}
          onClick={() => setExpandColors(!expandColors)} />
      </div>

      {/* Brush type selector — only show for brush tool */}
      {tool === 'brush' && (
        <div style={s.section}>
          <div style={s.sectionLabel}>Brush Type</div>
          <div style={s.brushRow}>
            {BRUSH_TYPES.map((b) => (
              <button key={b.id}
                style={{ ...s.brushCard, ...(brushType === b.id ? s.brushCardActive : {}) }}
                onClick={() => onBrushTypeChange(b.id)}
              >
                <BrushPreview type={b.id} color={color} />
                <div style={s.brushName}>{b.label}</div>
                <div style={s.brushDesc}>{b.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color palette */}
      <div style={s.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={s.sectionLabel}>Colors</div>
          <button style={{ fontSize: 9, color: 'var(--accent)', fontWeight: 700 }}
            onClick={() => setExpandColors(!expandColors)}>
            {expandColors ? 'LESS' : 'ALL 90 COLORS'}
          </button>
        </div>
        <div style={s.colorGrid}>
          {(expandColors ? COLOR_PALETTE : COLOR_PALETTE.slice(0, 3)).map((row, ri) => (
            <div key={ri} style={s.colorRow}>
              {row.map((c) => (
                <div key={c}
                  style={{ ...s.swatch, background: c, ...(color === c ? s.swatchActive : {}) }}
                  onClick={() => onColorChange(c)}
                />
              ))}
            </div>
          ))}
        </div>
        <div style={s.customColorWrap}>
          <input type="color" value={color}
            onChange={(e) => onColorChange(e.target.value)}
            style={s.customColorInput}
            title="Custom color picker" />
          <span style={s.customColorLabel}>Custom color · {color}</span>
        </div>
      </div>

      {/* Size & opacity sliders */}
      {(tool === 'brush' || tool === 'eraser') && (
        <div style={s.section}>
          <div style={s.sliderRow}>
            <span style={s.sliderLabel}>{tool === 'eraser' ? 'Eraser' : 'Size'}</span>
            <input type="range" min="1" max="80"
              value={tool === 'brush' ? brushSize : eraserSize}
              onChange={(e) => {
                const v = Number(e.target.value);
                tool === 'brush' ? onBrushSizeChange(v) : onEraserSizeChange(v);
              }}
              style={s.slider} />
            <span style={s.sliderVal}>{tool === 'brush' ? brushSize : eraserSize}px</span>
          </div>
          <div style={s.sliderRow}>
            <span style={s.sliderLabel}>Opacity</span>
            <input type="range" min="5" max="100"
              value={Math.round(opacity * 100)}
              onChange={(e) => onOpacityChange(Number(e.target.value) / 100)}
              style={s.slider} />
            <span style={s.sliderVal}>{Math.round(opacity * 100)}%</span>
          </div>
          {/* Live preview stroke */}
          <div style={s.previewStroke}>
            <svg width="100%" height="24" viewBox="0 0 300 24">
              {tool === 'brush' ? (() => {
                const sz = Math.min(20, brushSize);
                switch (brushType) {
                  case 'spray':
                    return Array.from({length: 60}, (_, i) => (
                      <circle key={i} cx={20+i*4.5+Math.random()*8} cy={12+Math.random()*8-4} r={0.5+Math.random()} fill={color} opacity={opacity * (0.2+Math.random()*0.4)} />
                    ));
                  case 'marker':
                    return <ellipse cx="150" cy="12" rx="120" ry={sz/3} fill={color} opacity={opacity*0.55} />;
                  case 'pen':
                    return <line x1="20" y1="18" x2="280" y2="6" stroke={color} strokeWidth={Math.max(1,sz*0.25)} strokeLinecap="round" opacity={opacity} />;
                  case 'watercolor':
                    return <ellipse cx="150" cy="12" rx="120" ry={sz/2} fill={color} opacity={opacity*0.2} />;
                  case 'chalk':
                    return Array.from({length: 40}, (_, i) => (
                      <rect key={i} x={20+i*6.5} y={6+Math.random()*12} width={2+Math.random()*3} height={1+Math.random()*2} fill={color} opacity={opacity*(0.3+Math.random()*0.4)} />
                    ));
                  default:
                    return <line x1="20" y1="12" x2="280" y2="12" stroke={color} strokeWidth={sz} strokeLinecap="round" opacity={opacity} />;
                }
              })() : (
                <line x1="20" y1="12" x2="280" y2="12" stroke="#888" strokeWidth={Math.min(20, eraserSize)} strokeLinecap="round" opacity="0.3" strokeDasharray="4 4" />
              )}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
