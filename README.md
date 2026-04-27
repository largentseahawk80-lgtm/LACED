# 👟 Sneaker Studio

**Mobile-first custom sneaker design app** — upload any shoe photo, convert it to a blank design canvas, and create custom sneaker concepts right from your phone.

No Photoshop required.

![Sneaker Studio](https://img.shields.io/badge/Sneaker_Studio-v1.0-FF4D4D?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)
![Mobile First](https://img.shields.io/badge/Mobile-First-00E5FF?style=flat-square)

---

## What It Does

1. **Upload any sneaker photo** — side view, angled, top-down, or product shots
2. **Auto-converts to a blank template** — removes colors/logos, preserves shoe shape, panels, stitching, sole, laces, and structure
3. **Design directly on the shoe** — brushes, fills, patterns, text, logos, and more
4. **Professional layer system** — separate layers for base, overlays, patterns, stitching, shadows, and highlights
5. **Export & save** — download finished mockups, save reusable templates, organize by project/customer

## Target Devices

Optimized and scaled for:
- **iPhone 15 Pro** (393×852 viewport)
- **Samsung Galaxy S25 Ultra** (412×915 viewport)
- Works on all modern mobile browsers and desktop

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- npm (comes with Node.js)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/sneaker-studio.git
cd sneaker-studio

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5173` on your phone or desktop browser.

### Build for Production

```bash
npm run build
npm run preview
```

The `dist/` folder contains the production build ready for deployment.

---

## Features

### 🖼️ Shoe Upload & Processing
- Drag & drop or tap to upload
- Accepts any image format (JPG, PNG, WebP, HEIF)
- Automatic background detection & removal
- Edge detection preserves panel lines, stitching, sole texture
- Creates a light gray "blank canvas" template

### 🎨 Design Tools
| Tool | Description |
|------|-------------|
| **Brush** | Freehand drawing with adjustable size & opacity |
| **Eraser** | Remove parts of your design |
| **Fill** | Flood-fill the entire shoe with a color (preserves luminosity) |
| **Text** | Tap anywhere to place text on the shoe |
| **Logo/Image** | Upload logos, artwork, or graphics as overlays |

### 🎨 Colors & Patterns
- 24 preset colors + custom color picker
- 8 pattern overlays: Stripes, Checkers, Polka Dots, Camo, Carbon Fiber, Scales, Denim
- Patterns are masked to the shoe silhouette automatically

### 📐 Layer System
- 8 professional layers: Shadow, Base Color, Pattern, Overlay Art, Logos, Text, Stitching, Highlights
- Toggle visibility per layer
- Lock layers to protect shoe structure
- Adjust per-layer opacity

### 🔄 History
- Full undo/redo (up to 30 steps)
- Pinch-to-zoom on mobile
- Reset view button

### 💾 Save & Export
- **Save as Template** — reuse the blank shoe canvas for future designs
- **Save as Design** — organize by name, project, and customer
- **Export PNG** — download a high-resolution mockup image
- **Before/After Preview** — compare original photo vs. your design

### 📱 Mobile Optimized
- Touch-optimized controls sized for thumbs
- Pinch-to-zoom canvas navigation
- iOS safe area support (notch/Dynamic Island)
- Android gesture nav padding
- Smooth 60fps drawing performance

---

## Project Structure

```
sneaker-studio/
├── index.html              # Entry HTML with mobile meta tags
├── package.json            # Dependencies & scripts
├── vite.config.js          # Vite bundler config
├── src/
│   ├── main.jsx            # React entry point
│   ├── App.jsx             # Main app orchestrator
│   ├── styles/
│   │   └── global.css      # Design tokens, reset, animations
│   ├── components/
│   │   ├── UploadScreen.jsx    # Landing page with upload & library
│   │   ├── DesignCanvas.jsx    # Core drawing canvas with touch support
│   │   ├── Toolbar.jsx         # Tool selection & color picker
│   │   ├── LayerPanel.jsx      # Layer management panel
│   │   ├── PatternPanel.jsx    # Pattern selection panel
│   │   ├── SaveDialog.jsx      # Save/export dialog
│   │   ├── ProcessingOverlay.jsx # Processing animation
│   │   └── Icons.jsx           # SVG icon components
│   ├── hooks/
│   │   └── useHistory.js   # Undo/redo state management
│   └── utils/
│       ├── canvas.js       # Image processing & canvas utilities
│       └── storage.js      # localStorage persistence
```

---

## Design Decisions

- **No external dependencies** beyond React — keeps the bundle tiny and fast on mobile
- **Canvas-based rendering** — better performance than DOM manipulation for real-time drawing
- **Client-side processing** — all image processing runs in-browser, no server needed
- **localStorage persistence** — works offline, no account required
- **CSS custom properties** — consistent theming across all components

---

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Netlify
```bash
npm run build
# Drag dist/ folder to netlify.com
```

### GitHub Pages
```bash
# Add to vite.config.js: base: '/sneaker-studio/'
npm run build
# Push dist/ to gh-pages branch
```

---

## Roadmap

- [ ] AI-powered background removal (using ML models)
- [ ] Multi-view support (upload left/right/top views of same shoe)
- [ ] Share designs via link
- [ ] Collaborative design sessions
- [ ] 3D preview rotation
- [ ] Material/texture simulation (leather, suede, mesh)
- [ ] Color palette extraction from uploaded images
- [ ] Print-ready export (300 DPI with bleed)

---

## License

MIT — use it however you want.

---

Built with ❤️ for sneaker designers who want to create custom concepts fast, right from their phone.
