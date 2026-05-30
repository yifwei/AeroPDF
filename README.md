# AeroPDF 🌌

**AeroPDF** is a highly premium, ultra-sleek, client-side PDF merger application. Designed with modern glassmorphism aesthetics and immersive micro-animations, it runs entirely in your browser.

Your files are processed locally inside your browser's memory using WebAssembly. **No files are ever uploaded to a server**, guaranteeing 100% security and privacy.

---

## ✨ Features

- **Local PDF Parsing**: Automatically reads and displays actual page counts and file sizes of chosen PDFs using `pdf-lib` client-side.
- **Drag & Drop Workspace**: Smooth, interactive dropzone with gorgeous floating glowing gradients and active border pulses.
- **Reordering & Sorting**: Easily reorder documents (Up/Down) or discard individual files before compiling.
- **Instant Client-Side Merging**: Combines complex PDF structures into a single file in seconds, triggering a safe auto-download.
- **No Backend Required**: 100% static client-side codebase—perfect for hosting on **GitHub Pages**.

---

## 🛠️ Technology Stack

- **Core Structure**: HTML5 Semantic Layouts
- **Styling**: Vanilla CSS (Fluid flexbox/grids, responsive dark-mode variables, HSL color space, glassmorphism backdrops)
- **Logic & Merging**: Modern Vanilla JS (ES6+) with [pdf-lib](https://github.com/Hopding/pdf-lib) (WASM-based PDF reader & writer)
- **Iconography**: [Lucide Icons](https://lucide.dev/)

---

## 🚀 Getting Started

### Run Locally
Simply open `index.html` in any modern web browser by double-clicking it, or serve the directory using a lightweight web server:

```bash
# Using python:
python -m http.server 8000

# Using Node.js:
npx serve .
```

### Hosting on GitHub Pages
1. Create a new GitHub repository.
2. Commit and push these files (`index.html`, `style.css`, `app.js`, and `README.md`).
3. Head over to **Settings** > **Pages** inside your repository.
4. Select `main` (or `master`) branch as the source and click **Save**.
5. Your application will be live at `https://<your-username>.github.io/<your-repo-name>/`!
