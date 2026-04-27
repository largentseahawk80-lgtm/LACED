// ============================================================
// Canvas Utilities — image processing for shoe template creation
// ============================================================

/**
 * Load an image from a File object and return an HTMLImageElement
 */
export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    const url = URL.createObjectURL(file);
    img.src = url;
  });
}

/**
 * Fit image into a canvas while maintaining aspect ratio.
 * Returns { x, y, width, height } of the drawn area.
 */
export function fitImageToCanvas(img, canvasW, canvasH, padding = 20) {
  const maxW = canvasW - padding * 2;
  const maxH = canvasH - padding * 2;
  const scale = Math.min(maxW / img.width, maxH / img.height, 1);
  const w = img.width * scale;
  const h = img.height * scale;
  const x = (canvasW - w) / 2;
  const y = (canvasH - h) / 2;
  return { x, y, width: w, height: h, scale };
}

/**
 * Simple edge-detection to create a template outline from a shoe image.
 * Uses Sobel-like gradient magnitude.
 */
export function extractEdges(imageData, threshold = 30) {
  const { data, width, height } = imageData;
  const out = new ImageData(width, height);
  const gray = new Float32Array(width * height);

  // Convert to grayscale
  for (let i = 0; i < width * height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  // Sobel
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const gx =
        -gray[(y-1)*width+(x-1)] + gray[(y-1)*width+(x+1)]
        -2*gray[y*width+(x-1)] + 2*gray[y*width+(x+1)]
        -gray[(y+1)*width+(x-1)] + gray[(y+1)*width+(x+1)];
      const gy =
        -gray[(y-1)*width+(x-1)] - 2*gray[(y-1)*width+x] - gray[(y-1)*width+(x+1)]
        +gray[(y+1)*width+(x-1)] + 2*gray[(y+1)*width+x] + gray[(y+1)*width+(x+1)];
      const mag = Math.sqrt(gx * gx + gy * gy);
      const val = mag > threshold ? 0 : 255;
      const alpha = mag > threshold ? 200 : 0;
      const oi = idx * 4;
      out.data[oi] = val;
      out.data[oi + 1] = val;
      out.data[oi + 2] = val;
      out.data[oi + 3] = alpha;
    }
  }
  return out;
}

/**
 * Create a "blanked" template version of the shoe image.
 * Desaturates, boosts contrast on edges, creates a light gray canvas.
 */
export function createBlankTemplate(ctx, img, bounds, canvasW, canvasH) {
  // Draw original
  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.drawImage(img, bounds.x, bounds.y, bounds.width, bounds.height);

  // Get pixel data
  const imageData = ctx.getImageData(0, 0, canvasW, canvasH);
  const d = imageData.data;

  // Simple background detection via edge pixels
  // Sample corners to estimate background color
  const bgSamples = [];
  const samplePoints = [
    [5, 5], [canvasW - 5, 5], [5, canvasH - 5], [canvasW - 5, canvasH - 5],
    [canvasW / 2, 3], [3, canvasH / 2]
  ];
  for (const [sx, sy] of samplePoints) {
    const i = (Math.floor(sy) * canvasW + Math.floor(sx)) * 4;
    bgSamples.push([d[i], d[i+1], d[i+2]]);
  }
  const avgBg = bgSamples.reduce((a, c) => [a[0]+c[0], a[1]+c[1], a[2]+c[2]], [0,0,0])
    .map(v => v / bgSamples.length);

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i+1], b = d[i+2];

    // Check if pixel is "background-like"
    const distToBg = Math.sqrt(
      (r - avgBg[0]) ** 2 + (g - avgBg[1]) ** 2 + (b - avgBg[2]) ** 2
    );

    if (distToBg < 45) {
      // Background pixel — make transparent
      d[i] = 245; d[i+1] = 245; d[i+2] = 248; d[i+3] = 0;
    } else {
      // Shoe pixel — desaturate and lighten
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      // Map gray to a light template tone (200–240 range)
      const templateVal = 200 + (gray / 255) * 40;
      d[i] = templateVal;
      d[i+1] = templateVal;
      d[i+2] = templateVal + 2; // slight cool tint
      d[i+3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Overlay edge lines for panel definition
  const edgeData = ctx.getImageData(0, 0, canvasW, canvasH);

  // Re-draw original to get edges from it
  const edgeCanvas = document.createElement('canvas');
  edgeCanvas.width = canvasW;
  edgeCanvas.height = canvasH;
  const ectx = edgeCanvas.getContext('2d');
  ectx.drawImage(img, bounds.x, bounds.y, bounds.width, bounds.height);
  const origData = ectx.getImageData(0, 0, canvasW, canvasH);
  const edges = extractEdges(origData, 25);

  // Composite edges onto template
  for (let i = 0; i < edges.data.length; i += 4) {
    if (edges.data[i + 3] > 50) {
      const alpha = edges.data[i + 3] / 255;
      edgeData.data[i] = edgeData.data[i] * (1 - alpha * 0.6) + 80 * alpha * 0.6;
      edgeData.data[i+1] = edgeData.data[i+1] * (1 - alpha * 0.6) + 80 * alpha * 0.6;
      edgeData.data[i+2] = edgeData.data[i+2] * (1 - alpha * 0.6) + 82 * alpha * 0.6;
      edgeData.data[i+3] = Math.max(edgeData.data[i+3], edges.data[i+3]);
    }
  }

  ctx.putImageData(edgeData, 0, 0);
}

/**
 * Apply a color fill to non-transparent shoe pixels within a region
 */
export function applyColorToRegion(ctx, color, canvasW, canvasH, mask = null) {
  const imageData = ctx.getImageData(0, 0, canvasW, canvasH);
  const d = imageData.data;
  const [cr, cg, cb] = hexToRgb(color);

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] > 30) { // Only color non-transparent pixels
      if (!mask || mask[i / 4]) {
        const gray = (d[i] + d[i+1] + d[i+2]) / 3;
        const factor = gray / 240; // Preserve luminosity
        d[i] = Math.min(255, cr * factor);
        d[i+1] = Math.min(255, cg * factor);
        d[i+2] = Math.min(255, cb * factor);
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

/**
 * Generate a pattern on a canvas
 */
export function drawPattern(ctx, patternId, color, canvasW, canvasH) {
  const [r, g, b] = hexToRgb(color);

  switch (patternId) {
    case 'stripes':
      ctx.strokeStyle = `rgba(${r},${g},${b},0.3)`;
      ctx.lineWidth = 3;
      for (let i = -canvasH; i < canvasW + canvasH; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + canvasH, canvasH);
        ctx.stroke();
      }
      break;
    case 'checkers':
      const size = 16;
      for (let y = 0; y < canvasH; y += size) {
        for (let x = 0; x < canvasW; x += size) {
          if ((Math.floor(x/size) + Math.floor(y/size)) % 2 === 0) {
            ctx.fillStyle = `rgba(${r},${g},${b},0.2)`;
            ctx.fillRect(x, y, size, size);
          }
        }
      }
      break;
    case 'dots':
      ctx.fillStyle = `rgba(${r},${g},${b},0.25)`;
      for (let y = 0; y < canvasH; y += 14) {
        for (let x = 0; x < canvasW; x += 14) {
          ctx.beginPath();
          ctx.arc(x + 7, y + 7, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    case 'camo':
      for (let i = 0; i < 40; i++) {
        const cx = Math.random() * canvasW;
        const cy = Math.random() * canvasH;
        const rx = 20 + Math.random() * 40;
        const ry = 10 + Math.random() * 25;
        ctx.fillStyle = `rgba(${r},${g},${b},${0.1 + Math.random() * 0.2})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'carbon':
      for (let y = 0; y < canvasH; y += 6) {
        for (let x = 0; x < canvasW; x += 6) {
          const offset = (Math.floor(y / 6) % 2) * 3;
          ctx.fillStyle = `rgba(${r},${g},${b},${(x + y) % 12 < 6 ? 0.08 : 0.16})`;
          ctx.fillRect(x + offset, y, 5, 5);
        }
      }
      break;
    case 'scales':
      ctx.strokeStyle = `rgba(${r},${g},${b},0.2)`;
      ctx.lineWidth = 1;
      const ss = 18;
      for (let y = 0; y < canvasH; y += ss * 0.75) {
        const offset = (Math.floor(y / (ss * 0.75)) % 2) * (ss / 2);
        for (let x = -ss; x < canvasW + ss; x += ss) {
          ctx.beginPath();
          ctx.arc(x + offset, y, ss / 2, 0, Math.PI, false);
          ctx.stroke();
        }
      }
      break;
    case 'denim':
      ctx.strokeStyle = `rgba(${r},${g},${b},0.12)`;
      ctx.lineWidth = 1;
      for (let i = 0; i < canvasW + canvasH; i += 3) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(0, i);
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(${r},${g},${b},0.06)`;
      for (let i = 0; i < canvasW + canvasH; i += 3) {
        ctx.beginPath();
        ctx.moveTo(canvasW - i, 0);
        ctx.lineTo(canvasW, i);
        ctx.stroke();
      }
      break;
    default:
      break;
  }
}

/**
 * Export canvas as downloadable PNG
 */
export function exportCanvas(canvas, filename = 'sneaker-design.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Convert hex color to [r, g, b]
 */
export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [0, 0, 0];
}

/**
 * Convert rgb to hex
 */
export function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a unique ID
 */
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
