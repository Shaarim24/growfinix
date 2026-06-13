# Obsidian Monolith Login — Growfinix

A cinematic, WebGL-powered secure login page featuring a physically-based refractive glass monolith rendered in real time with Three.js.

---

## ✨ Features

- **3D Glass Monolith** — `MeshPhysicalMaterial` with `transmission: 1.0`, IOR, clearcoat, and real-time environment reflections
- **Crack-on-wrong-password** — Procedurally generated normal map + emissive crack effect applied dynamically to the monolith on failed auth
- **Custom prism cursor** — SVG crystal cursor that tracks the mouse with zero-lag CSS transform
- **Adaptive frame-rate renderer** — Full 30 fps during mouse movement, drops to 8 fps at idle, saving up to 87% GPU load
- **Mobile responsive** — Flex-column form layout on mobile with a tap-to-authenticate button; desktop shows a "PRESS ENTER" hint
- **Anti-inspect shield** — Right-click, F12, and all common DevTools shortcuts are disabled
- **Register flow** — In-page registration that commits credentials globally and auto-fills the login form

---

## 🚀 Deploy on Vercel

1. Fork or clone this repo
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import from GitHub
3. Select **`login-page`** repository
4. Framework preset: **Other** (plain static site)
5. Root directory: `/` (default)
6. Click **Deploy** — done

No build step required. Vercel serves `index.html` directly.

---

## 📁 File Structure

```
├── index.html          # Main HTML — semantic, SEO-ready
├── style.css           # All styles — responsive, no frameworks
├── app.js              # Three.js scene + all JS logic
└── vendor/
    └── three.min.js    # Three.js r160 (bundled, no CDN dependency)
```

---

## 🔑 Demo Credentials

Any of the following will grant access on the login form:

| USER\_ID | ACCESS\_CODE |
|---|---|
| `admin` | `admin` |
| *(any)* | `1234` |
| *(any)* | `0000` |
| *(registered user)* | *(registered password)* |

---

## ⚙️ Performance Notes

| Optimisation | Detail |
|---|---|
| Pixel ratio capped at `1.0` | Cuts GPU buffer size ~45% on Retina screens |
| bevelSegments reduced to `3` | ~50% geometry speedup vs default `6` |
| Active render: **30 fps** | Half the GPU frames of 60 fps, still smooth |
| Idle render: **8 fps** | Triggered after 600 ms of cursor stillness |
| Prism-refraction blur | Reduced 18 px → 3 px (blur cost ∝ radius²) |
| Form-view filter transitions | Removed — eliminates full-page repaint on view switch |

---

## 🛡️ Security Notes

The anti-inspect shield prevents **casual** DevTools access via:
- Right-click context menu
- F12, Ctrl+Shift+I/J/C/K, Ctrl+U, Ctrl+S

> This is a client-side deterrent only. Server-side auth should be implemented before production use.

---

## 📄 License

MIT — free to use, modify, and deploy.
