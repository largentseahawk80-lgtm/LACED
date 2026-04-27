import React, { useState, useRef, useCallback } from 'react';
import UploadScreen from './components/UploadScreen';
import DesignCanvas from './components/DesignCanvas';
import Toolbar from './components/Toolbar';
import LayerPanel, { DEFAULT_LAYERS } from './components/LayerPanel';
import PatternPanel from './components/PatternPanel';
import SaveDialog from './components/SaveDialog';
import ProcessingOverlay from './components/ProcessingOverlay';
import {
  IconUndo, IconRedo, IconSave, IconExport, IconLayers, IconChevronLeft,
  IconZoomIn, IconZoomOut, IconGrid, IconPalette, IconEye,
} from './components/Icons';
import { loadImage, fitImageToCanvas, createBlankTemplate, drawPattern, exportCanvas } from './utils/canvas';
import { saveTemplate, saveDesign } from './utils/storage';
import { useHistory } from './hooks/useHistory';

const CW = 800;
const CH = 600;

export default function App() {
  const [screen, setScreen] = useState('upload');
  const [processing, setProcessing] = useState(false);
  const [processStep, setProcessStep] = useState(0);
  const canvasRef = useRef(null);
  const [originalImage, setOriginalImage] = useState(null);
  const [templateDataUrl, setTemplateDataUrl] = useState(null);

  // Tools
  const [tool, setTool] = useState('brush');
  const [brushType, setBrushType] = useState('round');
  const [color, setColor] = useState('#E74C3C');
  const [brushSize, setBrushSize] = useState(12);
  const [eraserSize, setEraserSize] = useState(24);
  const [opacity, setOpacity] = useState(1);
  const [pattern, setPattern] = useState('none');

  // Panels
  const [showLayers, setShowLayers] = useState(false);
  const [showPatterns, setShowPatterns] = useState(false);
  const [showSave, setShowSave] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);

  // Layers
  const [layers, setLayers] = useState(DEFAULT_LAYERS);
  const [activeLayer, setActiveLayer] = useState('base');

  const history = useHistory(30);

  // Text tool
  const [textInput, setTextInput] = useState(null);

  const takeSnapshot = useCallback(() => {
    const dataUrl = canvasRef.current?.toDataURL();
    if (dataUrl) history.push(dataUrl);
  }, [history]);

  const restoreSnapshot = useCallback((dataUrl) => {
    if (!dataUrl) return;
    const img = new Image();
    img.onload = () => {
      const ctx = canvasRef.current?.getContext();
      const dctx = canvasRef.current?.getDrawContext();
      if (ctx) { ctx.clearRect(0, 0, CW, CH); ctx.drawImage(img, 0, 0); }
      if (dctx) dctx.clearRect(0, 0, CW, CH);
    };
    img.src = dataUrl;
  }, []);

  const handleUndo = () => { const s = history.undo(); if (s) restoreSnapshot(s); };
  const handleRedo = () => { const s = history.redo(); if (s) restoreSnapshot(s); };

  const processShoe = useCallback(async (file) => {
    setProcessing(true); setProcessStep(0);
    try {
      const img = await loadImage(file);
      setOriginalImage(img);
      for (let i = 0; i < 5; i++) {
        setProcessStep(i);
        await new Promise(r => setTimeout(r, 500 + Math.random() * 400));
      }
      setScreen('editor');
      setProcessing(false);
      setTimeout(() => {
        const ctx = canvasRef.current?.getContext();
        if (!ctx) return;
        const bounds = fitImageToCanvas(img, CW, CH, 30);
        createBlankTemplate(ctx, img, bounds, CW, CH);
        setTemplateDataUrl(canvasRef.current?.toDataURL());
        takeSnapshot();
      }, 100);
    } catch (err) {
      console.error('Processing failed:', err);
      setProcessing(false);
    }
  }, [takeSnapshot]);

  const loadTemplate = useCallback((dataUrl) => {
    setScreen('editor');
    setTimeout(() => {
      const img = new Image();
      img.onload = () => {
        const ctx = canvasRef.current?.getContext();
        if (!ctx) return;
        ctx.clearRect(0, 0, CW, CH);
        ctx.drawImage(img, 0, 0, CW, CH);
        setTemplateDataUrl(dataUrl);
        takeSnapshot();
      };
      img.src = dataUrl;
    }, 100);
  }, [takeSnapshot]);

  const handleFill = useCallback(() => {
    const ctx = canvasRef.current?.getContext();
    if (!ctx) return;
    const imageData = ctx.getImageData(0, 0, CW, CH);
    const d = imageData.data;
    const [cr, cg, cb] = hexToRgb(color);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 30) {
        const lum = (d[i] + d[i+1] + d[i+2]) / 3 / 255;
        d[i] = Math.min(255, Math.round(cr * lum));
        d[i+1] = Math.min(255, Math.round(cg * lum));
        d[i+2] = Math.min(255, Math.round(cb * lum));
      }
    }
    ctx.putImageData(imageData, 0, 0);
    takeSnapshot();
  }, [color, takeSnapshot]);

  const handlePatternApply = useCallback((patId) => {
    setPattern(patId);
    if (patId === 'none') return;
    const dctx = canvasRef.current?.getDrawContext();
    if (!dctx) return;
    dctx.clearRect(0, 0, CW, CH);
    drawPattern(dctx, patId, color, CW, CH);
    const ctx = canvasRef.current?.getContext();
    const mainData = ctx.getImageData(0, 0, CW, CH);
    const patData = dctx.getImageData(0, 0, CW, CH);
    for (let i = 0; i < patData.data.length; i += 4) {
      if (mainData.data[i + 3] < 30) patData.data[i + 3] = 0;
    }
    dctx.putImageData(patData, 0, 0);
    canvasRef.current.mergeDown();
    takeSnapshot();
  }, [color, takeSnapshot]);

  const handleCanvasClick = useCallback((e) => {
    if (tool !== 'text') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTextInput({ x: e.clientX - rect.left, y: e.clientY - rect.top, value: '' });
  }, [tool]);

  const commitText = useCallback(() => {
    if (!textInput?.value) { setTextInput(null); return; }
    const dctx = canvasRef.current?.getDrawContext();
    if (!dctx) return;
    const container = document.querySelector('[data-canvas-area]');
    if (!container) return;
    const rect = container.getBoundingClientRect();
    dctx.font = `bold ${brushSize * 2}px 'Bebas Neue', sans-serif`;
    dctx.fillStyle = color;
    dctx.globalAlpha = opacity;
    dctx.fillText(textInput.value, textInput.x * (CW / rect.width), textInput.y * (CH / rect.height));
    dctx.globalAlpha = 1;
    canvasRef.current.mergeDown();
    setTextInput(null);
    takeSnapshot();
  }, [textInput, color, brushSize, opacity, takeSnapshot]);

  const handleAddImage = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const img = await loadImage(file);
      const dctx = canvasRef.current?.getDrawContext();
      if (!dctx) return;
      const scale = Math.min((CW * 0.4) / img.width, (CH * 0.4) / img.height);
      const w = img.width * scale, h = img.height * scale;
      dctx.drawImage(img, (CW - w) / 2, (CH - h) / 2, w, h);
      canvasRef.current.mergeDown();
      takeSnapshot();
    };
    input.click();
  }, [takeSnapshot]);

  const handleSave = useCallback(({ type, name, project, customer }) => {
    const dataUrl = canvasRef.current?.toDataURL();
    if (!dataUrl) return;
    if (type === 'template') saveTemplate(name, dataUrl);
    else saveDesign(name, dataUrl, project, customer);
  }, []);

  const handleExport = useCallback(() => {
    const canvas = canvasRef.current?.getCanvas();
    const draw = canvasRef.current?.getDrawCanvas();
    if (!canvas) return;
    const out = document.createElement('canvas');
    out.width = CW; out.height = CH;
    const o = out.getContext('2d');
    o.drawImage(canvas, 0, 0);
    if (draw) o.drawImage(draw, 0, 0);
    exportCanvas(out, `sneaker-${Date.now()}.png`);
  }, []);

  const handleToolChange = useCallback((t) => {
    if (t === 'fill') { handleFill(); return; }
    if (t === 'sticker') { handleAddImage(); return; }
    setTool(t);
  }, [handleFill, handleAddImage]);

  // ===== RENDER =====

  if (screen === 'upload') {
    return (
      <div style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', background: 'var(--bg-void)', overflow: 'hidden' }}>
        <UploadScreen onImageLoaded={processShoe} onTemplateSelected={loadTemplate} />
        {processing && <ProcessingOverlay step={processStep} />}
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', background: 'var(--bg-void)', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '6px 10px', paddingTop: 'calc(var(--safe-top) + 6px)',
        background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)',
        zIndex: 20, minHeight: 48,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button style={iconBtn} onClick={() => { setScreen('upload'); history.clear(); }}>
            <IconChevronLeft size={20} />
          </button>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, letterSpacing: 2, color: 'var(--text-primary)' }}>
            SNEAKER <span style={{ color: 'var(--accent)' }}>STUDIO</span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button style={{ ...iconBtn, ...(history.canUndo ? {} : dimBtn) }} onClick={handleUndo}><IconUndo size={17} /></button>
          <button style={{ ...iconBtn, ...(history.canRedo ? {} : dimBtn) }} onClick={handleRedo}><IconRedo size={17} /></button>
          <button style={iconBtn} onClick={() => canvasRef.current?.setZoom((z) => Math.min(5, z + 0.25))}><IconZoomIn size={17} /></button>
          <button style={iconBtn} onClick={() => canvasRef.current?.resetView()}><IconZoomOut size={17} /></button>
        </div>
      </div>

      {/* Canvas area */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }} data-canvas-area
        onClick={tool === 'text' ? handleCanvasClick : undefined}>
        <DesignCanvas
          ref={canvasRef}
          width={CW} height={CH}
          tool={tool} brushType={brushType}
          color={color} brushSize={brushSize}
          eraserSize={eraserSize} opacity={opacity}
          onHistorySnapshot={takeSnapshot}
        />
        {textInput && (
          <div style={{ position: 'absolute', left: textInput.x, top: textInput.y, zIndex: 30, display: 'flex', gap: 6 }}>
            <input
              style={{
                background: 'var(--bg-card)', border: '1px solid var(--accent)',
                borderRadius: 10, padding: '8px 12px', color: 'var(--text-primary)',
                fontSize: 16, minWidth: 180, boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
              }}
              value={textInput.value}
              onChange={(e) => setTextInput({ ...textInput, value: e.target.value })}
              placeholder="Type text..."
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && commitText()}
            />
            <button style={{ ...iconBtn, background: 'var(--accent)', color: 'white', borderRadius: 10, width: 40 }}
              onClick={commitText}>✓</button>
          </div>
        )}
        {showPreview && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 50,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12,
          }} className="animate-fade">
            {originalImage && (
              <>
                <div style={previewLabel}>ORIGINAL</div>
                <img src={originalImage.src} alt="Original" style={previewImg} />
              </>
            )}
            <div style={previewLabel}>YOUR DESIGN</div>
            <img src={canvasRef.current?.toDataURL() || ''} alt="Design" style={previewImg} />
            <button style={{
              marginTop: 12, padding: '10px 32px', borderRadius: 999,
              background: 'var(--accent)', color: 'white',
              fontFamily: 'var(--font-display)', fontSize: 16, letterSpacing: 2,
            }} onClick={() => setShowPreview(false)}>CLOSE PREVIEW</button>
          </div>
        )}
      </div>

      {/* Toolbar */}
      {showToolbar && (
        <div style={{ maxHeight: '45vh', overflowY: 'auto' }}>
          <Toolbar
            tool={tool} onToolChange={handleToolChange}
            brushType={brushType} onBrushTypeChange={setBrushType}
            color={color} onColorChange={setColor}
            brushSize={brushSize} onBrushSizeChange={setBrushSize}
            eraserSize={eraserSize} onEraserSizeChange={setEraserSize}
            opacity={opacity} onOpacityChange={setOpacity}
          />
        </div>
      )}

      {/* Bottom action bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-around',
        padding: '6px 8px', paddingBottom: 'calc(var(--safe-bottom) + 6px)',
        background: 'var(--bg-surface)', borderTop: '1px solid var(--border)', gap: 2,
      }}>
        {[
          { icon: IconPalette, label: 'Tools', active: showToolbar, fn: () => setShowToolbar(!showToolbar) },
          { icon: IconLayers, label: 'Layers', fn: () => setShowLayers(true) },
          { icon: IconGrid, label: 'Pattern', fn: () => setShowPatterns(true) },
          { icon: IconEye, label: 'Preview', fn: () => setShowPreview(true) },
          { icon: IconSave, label: 'Save', fn: () => setShowSave(true) },
          { icon: IconExport, label: 'Export', fn: () => handleExport() },
        ].map((a, i) => {
          const Icon = a.icon;
          return (
            <button key={i} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
              padding: '6px 8px', borderRadius: 10, fontSize: 9, fontWeight: 600,
              letterSpacing: '0.5px', minWidth: 44,
              color: a.active ? 'var(--accent)' : 'var(--text-secondary)',
              background: a.active ? 'var(--accent-soft)' : 'transparent',
              transition: 'all 0.15s',
            }} onClick={a.fn}>
              <Icon size={18} />
              {a.label}
            </button>
          );
        })}
      </div>

      {/* Panels */}
      {showLayers && <LayerPanel layers={layers} activeLayer={activeLayer} onLayerChange={setLayers} onActiveLayerChange={setActiveLayer} onClose={() => setShowLayers(false)} />}
      {showPatterns && <PatternPanel activePattern={pattern} color={color} onPatternChange={(p) => { handlePatternApply(p); setShowPatterns(false); }} onClose={() => setShowPatterns(false)} />}
      {showSave && <SaveDialog onSave={handleSave} onClose={() => setShowSave(false)} />}
      {processing && <ProcessingOverlay step={processStep} />}
    </div>
  );
}

const iconBtn = {
  width: 36, height: 36, borderRadius: 8,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: 'var(--text-secondary)', transition: 'all 0.15s', flexShrink: 0,
};
const dimBtn = { opacity: 0.25, pointerEvents: 'none' };
const previewLabel = {
  fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: 2,
  color: 'var(--text-tertiary)', textTransform: 'uppercase',
};
const previewImg = {
  maxWidth: '90%', maxHeight: '30vh', borderRadius: 12,
  objectFit: 'contain', boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
};

function hexToRgb(hex) {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? [parseInt(r[1],16), parseInt(r[2],16), parseInt(r[3],16)] : [0,0,0];
}
