# P. Rahul Reddy — Applied AI/ML & Systems Engineering Portfolio

[![Live Portfolio](https://img.shields.io/badge/Live_Site-rahulreddyp.me-FF5526?style=for-the-badge&logo=google-chrome&logoColor=white)](https://rahulreddyp.me/)
[![React 19](https://img.shields.io/badge/React-19.0.0-101319?style=for-the-badge&logo=react&logoColor=F4F2ED)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-101319?style=for-the-badge&logo=typescript&logoColor=F4F2ED)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6.2.0-101319?style=for-the-badge&logo=vite&logoColor=F4F2ED)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.1.14-101319?style=for-the-badge&logo=tailwind-css&logoColor=F4F2ED)](https://tailwindcss.com/)
[![Three.js WebGL](https://img.shields.io/badge/Three.js-0.187.0-101319?style=for-the-badge&logo=threedotjs&logoColor=F4F2ED)](https://threejs.org/)

Personal engineering portfolio for **P. Rahul Reddy** — showcasing applied machine learning systems, asynchronous FastAPI backends, and Raspberry Pi 5 computer vision software inside a full-screen 3D WebGL & Portal Deck interface.

Deployed at **[https://rahulreddyp.me/](https://rahulreddyp.me/)** via GitHub Pages with custom domain routing.

---

## Core Architecture & Engineering Highlights

- **Single Raspberry Pi 5 WebGL Showcase (`HeroSpatialScene.tsx`):** Full-page sticky Three.js stage with rounded extruded PCB geometry, drilled corner mounting rings, procedural copper traces & silkscreen texture, multi-bay shielded USB 3.0 / USB 2.0 / stepped RJ45 / USB-C / Micro-HDMI ports, brushed silver RF shield can, LPDDR4X SDRAM, instanced passives, locking two-tone CSI latches, 40-pin gold GPIO header, BCM2712 SoC die, compact anodized heatsink, GPU `ShaderMaterial` helical depth stream, and scroll-velocity camera dynamics.
- **Full-Screen Portal Deck (`PortalContext.tsx`, `PortalSlide.tsx`, `PortalCursor.tsx`):** Seven full-viewport chapters (`Overview`, `Systems`, `Experience`, `Capabilities`, `Monograph`, `Credentials`, `Contact`) with boundary overscroll, touch swipe, arrow-key navigation, capsule pointer morph, and `clip-path: circle(...)` portal transitions (`1.14 s`), gracefully falling back under `prefers-reduced-motion`.
- **Fast Startup & Route Code-Splitting:** Lazy-loaded secondary chapters and modals (`React.lazy` + `requestIdleCallback` prefetch), metric-matched font fallback (`size-adjust: 88%`), DPR clamping (`<= 1.5x`), off-slide WebGL loop pausing, and compressed `.webp` assets (`< 150 KB`).

---

## Projects, Internships & Metrics

| Area | Details | Stack / Credential |
| :--- | :--- | :--- |
| **CAMAI** | Vehicle speed from traffic video (`YOLO, ByteTrack, homography`): `1.2 km/h` (`1.1%`) mean difference from hand timing across `6` vehicles in one clip | [CAMAI](https://github.com/PRAHULREDD/CAMAI) |
| **tabml** | Tabular data to ranked ONNX models: `0.9940` CV ROC-AUC on breast cancer data (small benchmark; `~0.01` is noise) | [tabml](https://github.com/PRAHULREDD/tabml) |
| **JobSpark AI** | Fake job post detection (`17,880` postings, `TF-IDF + SMOTE + SVM`, one held-out split of `3,576` posts: `90.4%` precision, `82.1%` recall, `0.86` F1, `0.982` ROC-AUC, `98.7%` accuracy vs `95.2%` baseline) + illustrative 3D manifold (`JobSparkManifold3D.tsx`) | Python, FastAPI, Scikit-learn, TF-IDF, SMOTE, RBF SVC, React |
| **Face Recognition on Raspberry Pi 5** | Illustrative 3D Raspberry Pi 5 scene (`EdgeVision3D.tsx`) for Pipra Solutions internship work (`SCRFD + FaceNet`, `ONNX Runtime`, `93%` accuracy at `6 m`) | SCRFD + FaceNet, ONNX Runtime, Raspberry Pi 5 |
| **SCOS** | **Smart Waste Collection and Management System (college project)** — waste complaint app for web and Android, three roles (`PENDING`, `ASSIGNED`, `RESOLVED`), live updates | FastAPI, SQLAlchemy 2 Async, Alembic, WebSockets, JWT + bcrypt, Ionic Capacitor |
| **MovieRecSys** | Content-based movie recommender using cosine similarity over `45,000+` movies (first ML project) | Python, Scikit-learn, Cosine Similarity |
| **Internships** | **RealMeds Technologies Pvt. Ltd.** (30 Oct – 30 Dec 2025, 5-class RF-DETR construction-safety helmet/vest detector with PyTorch & OpenCV; car and number plate detection in an engineering team) · **Pipra Solutions Pvt. Ltd.** (28 Jul – 28 Oct 2025, real-time face recognition on Raspberry Pi 5 with SCRFD/FaceNet/ONNX Runtime, custom YOLO + Label Studio on Raspberry Pi 5 + Hailo-8L, WebSocket alerts with mobile push) | Internship Certificates + PDFs |
| **Education & Credentials** | **B.Tech AI & Data Science**, Saveetha School of Engineering, Chennai (`2023–2027`, `8.5 CGPA`) · **NPTEL IIT Kharagpur IoT Elite** (`NPTEL25CS44S243303391`) · **Oracle Database SQL Certified Specialist** (`100914473OCSSQL12C`) · **ISRO Bharatiya Antariksh Hackathon 2025** (`2025H2S06BAH25-P06739`) | Certified Credentials & Previews |

---

## Visual Design System

| Role | Token | Hex / Value |
| :--- | :--- | :--- |
| Void Canvas | `--color-void` | `#07080A` |
| Chamber Surface | `--color-obsidian` | `#0C0E12` |
| Double-Bezel Surface | `--color-carbon` / raised | `#101319` / `#161A22` |
| Warm Bone Ink | `--color-light` / secondary / muted | `#F4F2ED` / `#B2B6C2` / `#848A99` |
| Vermilion Accent | `--color-ember` / `--color-vermilion` | `#FF5526` / `#D93814` |
| Typography | Headline / Editorial / Body / Mono | Bricolage Grotesque / Instrument Serif / Plus Jakarta Sans / JetBrains Mono |

---

## Project Structure

```text
Portfolio/
├── .github/workflows/deploy.yml      # GitHub Actions: lint -> build -> Pages deploy
├── public/
│   ├── certifications/               # Compressed .webp previews (<150 KB) + certificate PDFs
│   ├── 404.html                      # GitHub Pages custom-domain SPA redirect
│   ├── CNAME                         # Custom domain binding (rahulreddyp.me)
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── data/projects.ts              # Shared project metrics, summaries, and links
│   ├── components/
│   │   ├── motion/                   # Reveal, MagneticWrap, SpotlightBezel, Tilt3DCard, TelemetryText
│   │   ├── three/                    # HeroSpatialScene, EdgeVision3D, JobSparkManifold3D
│   │   ├── Hero.tsx                  # Floating full-page 3D RPi 5 showcase + #overview-bento
│   │   ├── Projects.tsx              # CAMAI, tabml, Edge Vision, SCOS, MovieRecSys
│   │   ├── ProjectShowcase.tsx       # JobSpark AI (3D manifold + pipeline)
│   │   ├── Experience.tsx            # RealMeds & Pipra Solutions timeline
│   │   ├── Skills.tsx                # Interactive 6-domain bento matrix with system trace links
│   │   ├── About.tsx                 # Engineering monograph & profile dossier
│   │   ├── EducationCertifications.tsx
│   │   ├── Hackathons.tsx
│   │   ├── Contact.tsx & Footer.tsx
│   │   ├── PortalSlide.tsx & PortalCursor.tsx
│   │   ├── Navbar.tsx, ScrollToTop.tsx
│   │   └── CertificateComponents.tsx
│   ├── context/PortalContext.tsx     # 7-chapter Portal transition engine & scroll routing
│   ├── App.tsx                       # Code-split layout & idle prefetcher
│   ├── index.css                     # Design tokens, glass utilities & font metric fallback
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Local Development

### Prerequisites

- **Node.js** `>= 20.18` (Node `22` LTS recommended)
- **npm** `>= 10`

### Commands

```bash
# Install dependencies
npm install

# Optional: configure optional GA / Web3Forms env vars
cp .env.example .env

# Run local dev server (http://localhost:5173/)
npm run dev

# Typecheck
npm run lint

# Build production bundle into dist/ (copies CNAME, 404.html, robots.txt, sitemap.xml)
npm run build

# Preview production build locally (http://127.0.0.1:4173/)
npm run preview
```

---

## GitHub Pages & Custom Domain (`rahulreddyp.me`)

This repository is configured with `base: '/'` ([vite.config.ts](vite.config.ts)), `"homepage": "https://rahulreddyp.me"` ([package.json](package.json)), and `rahulreddyp.me` in [public/CNAME](public/CNAME) so root custom-domain assets resolve cleanly in production.

### 1. GitHub Repository Settings

1. Go to **Settings -> Pages**.
2. Set **Source** to **GitHub Actions** (recommended for [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)), or push built files to `gh-pages` via `npm run deploy`.
3. Under **Custom domain**, enter `rahulreddyp.me` and enable **Enforce HTTPS** once DNS propagation completes.

### 2. Apex & Subdomain DNS Records (at Your Registrar)

Point your domain DNS records to GitHub Pages:

| Record | Host | Value |
| :--- | :--- | :--- |
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `<your-github-username>.github.io` |

---

## Contact

- **Email:** [rahulreddyp24@gmail.com](mailto:rahulreddyp24@gmail.com)
- **Website:** [rahulreddyp.me](https://rahulreddyp.me/)
- **LinkedIn:** [linkedin.com/in/rahulreddypulicharla](https://linkedin.com/in/rahulreddypulicharla)
- **GitHub:** [github.com/PRAHULREDD](https://github.com/PRAHULREDD)
- **LeetCode:** [leetcode.com/u/PULICHARLARAHUL](https://leetcode.com/u/PULICHARLARAHUL)
