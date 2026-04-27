import React, { useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';

function interpolatePoints(p1, p2, spacing = 2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.max(1, Math.floor(dist / spacing));
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({ x: p1.x + dx * t, y: p1.y + dy * t });
  }
  return pts;
}

const DesignCanvas = forwardRef(function DesignCanvas(
  { width, height, tool, brushType, color, brushSize, eraserSize, opacity, onHistorySnapshot },
  ref
) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const drawCanvasRef = useRef(null);
  const isDrawing = useRef(false);
  const lastPoint = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const pinchRef = useRef({ dist: 0, zoom: 1 });
  const panRef = useRef({ startX: 0, startY: 0, offsetX: 0, offsetY: 0 });

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
    getDrawCanvas: () => drawCanvasRef.current,
    getContext: () => canvasRef.current?.getContext('2d'),
    getDrawContext: () => drawCanvasRef.current?.getContext('2d'),
    mergeDown: () => {
      const ctx = canvasRef.current?.getContext('2d');
      const dc = drawCanvasRef.current;
      if (ctx && dc) {
        ctx.drawImage(dc, 0, 0);
        dc.getContext('2d').clearRect(0, 0, width, height);
      }
    },
    setZoom: (z) => setZoom((prev) => typeof z === 'function' ? z(prev) : z),
    resetView: () => { setZoom(1); setOffset({ x: 0, y: 0 }); },
    toDataURL: () => {
      const out = document.createElement('canvas');
      out.width = width; out.height = height;
      const o = out.getContext('2d');
      o.drawImage(canvasRef.current, 0, 0);
      o.drawImage(drawCanvasRef.current, 0, 0);
      return out.toDataURL('image/png');
    },
  }));

  const getCanvasPos = useCallback((e) => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    const cw = rect.width / 2 + offset.x;
    const ch = rect.height / 2 + offset.y;
    const dw = width * zoom;
    const dh = height * zoom;
    return {
      x: (cx - (cw - dw / 2)) / zoom,
      y: (cy - (ch - dh / 2)) / zoom,
    };
  }, [zoom, offset, width, height]);

  const drawSmooth = useCallback((ctx, from, to, size, clr, op, type) => {
    const pts = interpolatePoints(from, to, Math.max(1, size / 4));
    switch (type) {
      case 'marker': {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = op * 0.55;
        ctx.fillStyle = clr;
        for (const p of pts) {
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, size / 2, size / 4, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'spray': {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = clr;
        for (const p of pts) {
          for (let i = 0; i < size * 2; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * size;
            ctx.globalAlpha = op * (0.05 + Math.random() * 0.25);
            ctx.beginPath();
            ctx.arc(p.x + Math.cos(a)*r, p.y + Math.sin(a)*r, 0.5 + Math.random(), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'pen': {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = op;
        ctx.strokeStyle = clr;
        ctx.lineWidth = Math.max(1, size * 0.25);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        break;
      }
      case 'watercolor': {
        ctx.globalCompositeOperation = 'source-over';
        for (const p of pts) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size);
          g.addColorStop(0, clr);
          g.addColorStop(0.4, clr + '88');
          g.addColorStop(1, clr + '00');
          ctx.globalAlpha = op * 0.12;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'flat': {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = op;
        ctx.strokeStyle = clr;
        ctx.lineWidth = size;
        ctx.lineCap = 'butt';
        ctx.lineJoin = 'miter';
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        break;
      }
      case 'chalk': {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = clr;
        for (const p of pts) {
          for (let i = 0; i < size; i++) {
            const ox = (Math.random() - 0.5) * size;
            const oy = (Math.random() - 0.5) * size * 0.4;
            ctx.globalAlpha = op * (0.1 + Math.random() * 0.3);
            ctx.fillRect(p.x + ox, p.y + oy, 1 + Math.random(), 1 + Math.random());
          }
        }
        ctx.globalAlpha = 1;
        break;
      }
      default: {
        // Round brush
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = op;
        ctx.strokeStyle = clr;
        ctx.lineWidth = size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.fillStyle = clr;
        ctx.beginPath();
        ctx.arc(to.x, to.y, size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        break;
      }
    }
  }, []);

  const startDraw = useCallback((e) => {
    if (tool !== 'brush' && tool !== 'eraser') return;
    e.preventDefault();
    isDrawing.current = true;
    const pos = getCanvasPos(e);
    lastPoint.current = pos;
    const ctx = drawCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, eraserSize / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }, [tool, getCanvasPos, brushSize, eraserSize, color, opacity]);

  const moveDraw = useCallback((e) => {
    if (!isDrawing.current || !lastPoint.current) return;
    e.preventDefault();
    const ctx = drawCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getCanvasPos(e);
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = eraserSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else {
      drawSmooth(ctx, lastPoint.current, pos, brushSize, color, opacity, brushType || 'round');
    }
    lastPoint.current = pos;
  }, [tool, brushType, color, brushSize, eraserSize, opacity, getCanvasPos, drawSmooth]);

  const endDraw = useCallback(() => {
    if (isDrawing.current) {
      isDrawing.current = false;
      lastPoint.current = null;
      if (onHistorySnapshot) onHistorySnapshot();
    }
  }, [onHistorySnapshot]);

  const handleTouchStart = useCallback((e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      pinchRef.current = { dist: Math.sqrt(dx*dx + dy*dy), zoom };
      panRef.current = { startX: mx, startY: my, offsetX: offset.x, offsetY: offset.y };
      return;
    }
    startDraw(e);
  }, [startDraw, zoom, offset]);

  const handleTouchMove = useCallback((e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      setZoom(Math.min(5, Math.max(0.3, pinchRef.current.zoom * (dist / pinchRef.current.dist))));
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      setOffset({
        x: panRef.current.offsetX + (mx - panRef.current.startX),
        y: panRef.current.offsetY + (my - panRef.current.startY),
      });
      return;
    }
    moveDraw(e);
  }, [moveDraw]);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    setZoom((z) => Math.min(5, Math.max(0.3, z + (e.deltaY > 0 ? -0.1 : 0.1))));
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative', width: '100%', height: '100%',
        overflow: 'hidden', touchAction: 'none',
        background: '#1a1a1e',
        backgroundImage: `linear-gradient(45deg, #161618 25%, transparent 25%),linear-gradient(-45deg, #161618 25%, transparent 25%),linear-gradient(45deg, transparent 75%, #161618 75%),linear-gradient(-45deg, transparent 75%, #161618 75%)`,
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        cursor: tool === 'brush' ? 'crosshair' : tool === 'eraser' ? 'cell' : 'default',
      }}
      onMouseDown={startDraw} onMouseMove={moveDraw} onMouseUp={endDraw} onMouseLeave={endDraw}
      onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={endDraw}
      onWheel={handleWheel}
    >
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
        transformOrigin: 'center center', willChange: 'transform',
      }}>
        <canvas ref={canvasRef} width={width} height={height}
          style={{ display: 'block', borderRadius: 4, boxShadow: '0 4px 24px rgba(0,0,0,0.5)', position: 'relative', zIndex: 1 }} />
        <canvas ref={drawCanvasRef} width={width} height={height}
          style={{ display: 'block', borderRadius: 4, position: 'absolute', left: 0, top: 0, zIndex: 2 }} />
      </div>
      <div style={{
        position: 'absolute', bottom: 8, right: 8, fontSize: 11, fontWeight: 600,
        color: 'var(--text-tertiary)', background: 'rgba(0,0,0,0.6)',
        padding: '3px 10px', borderRadius: 'var(--radius-pill)', zIndex: 10,
      }}>{Math.round(zoom * 100)}%</div>
      <div style={{
        position: 'absolute', bottom: 8, left: 8, fontSize: 10,
        color: 'var(--text-tertiary)', background: 'rgba(0,0,0,0.6)',
        padding: '3px 10px', borderRadius: 'var(--radius-pill)', zIndex: 10,
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <div style={{
          width: Math.min(14, brushSize), height: Math.min(14, brushSize),
          borderRadius: '50%', background: color, border: '1px solid rgba(255,255,255,0.3)',
        }} />
        {brushType || 'round'} · {tool === 'eraser' ? eraserSize : brushSize}px
      </div>
    </div>
  );
});

export default DesignCanvas;
