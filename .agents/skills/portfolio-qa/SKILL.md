---
name: portfolio-qa
description: >-
  Run multi-viewport Chromium Playwright WebGL verification, interactive CLS checks,
  WCAG 2.2 luminance math, and Pillow/PyMuPDF media optimization checks after editing this portfolio.
---

# Portfolio QA & Optimization Runbook

Use this skill after finishing UI, CSS, 3D, or media edits in `c:\Users\rr001\Downloads\Portfolio`.

## 1. Pre-Flight Skill Audit
1. Check `Hero`, `Projects`, `Motion`, and `Three` diffs against `.agents/skills/unslop/SKILL.md`, `fixing-motion-performance`, `ponytail-review`, and `wcag-audit-patterns`.
2. Scan `src/` and `index.html` to confirm zero legacy hex literals (`#FF6B42`, `#989CA6`, `#2A2D34`), zero `focus:outline-none` on `tabIndex={0}` elements, and zero `%VITE_*%` script placeholders.
3. Verify glassmorphic panels use `.chrome-translucent` without stacking semi-transparent controls directly on top of `backdrop-blur`, keep UI copy `>=12px` in sentence case, and ensure sticky/scroll stages reach `opacity: 1` cleanly when scrolled into view (`diag_cls.mjs`).

## 2. Typecheck & Production Bundle
Run:
`npm run lint; if ($LASTEXITCODE -eq 0) { npm run build }`
Verify clean exit (`0`) and inspect `dist/assets/` chunk sizes.

## 3. Multi-Viewport Chromium Verification (SwiftShader WebGL)
Start `npx vite preview --port 4173 --host 127.0.0.1` and run a headless Playwright script launching Chromium with `args: ['--use-gl=angle', '--use-angle=swiftshader']` verifying:
- **Zero horizontal overflow (`scrollWidth <= innerWidth`) & `nav.scrollWidth <= nav.clientWidth`** across `[1920, 1440, 1024, 768, 390, 360]`, including unclipped `Resume` CTA at `1024px`.
- **Web Vitals & Asset Telemetry:** Capture `PerformanceObserver` CLS both on initial load and **after** scrolling + clicking interactive tabs/HUD pills + modals (`CLS < 0.10`), plus zero console/page errors and `0` broken images.
- **Visual & Scroll Inspection:** Inspect desktop/mobile screenshots (`Hero`, `JobSpark`, `EdgeVision`, `SCOS`, `Skills`, `Contact`) to confirm no HUD overlap over the 3D Raspberry Pi 5 PCB, no truncated badge text, and scroll-linked sections lock at `opacity: 1` with zero stuck dim states (`edgeOpacity === "1"`).
- **Sticky Story & Resize Hygiene:** Exercise all pinned Hero scroll chapters (`01 Overview -> 02 Silicon Stack -> 03 Edge Vision`), inspect `#overview-bento` and `Skills` asymmetric Bento screenshots, and verify scrolling at `1440px` then resizing to `390px` at `y = 0` keeps Hero `h1` visible (`act1Opacity === "1"`, `overflowPx === 0`).
- **Kinetic 3D Shader & Pointer Parallax Safety:** Under SwiftShader ANGLE, confirm custom GLSL `ShaderMaterial` streams and expanding 3D radar rings compile with zero WebGL console warnings/errors, sustain smooth rendering without dropping telemetry animations, keep staggered masked headlines + pointer parallax free of `scrollWidth > innerWidth`, and hold interactive `CLS < 0.10`.
- **Portal Deck Scroll & Transition QA (`verify_portal.mjs`):** Trigger boundary wheel overscroll past Hero bottom and header nav clicks (`Capabilities`, `Home`), assert an active mid-portal `clipPath` (`circle(...)`), confirm outgoing slides return cleanly to `visibility: hidden` within `~2.5 s` under SwiftShader, verify immediate active-pill & depth `%` updates, and validate `0` overflow across `[1920..360]` viewports with WebGL off-slide pause intact.

## 4. Static Media Compression (When Adding Images/PDFs)
- Convert raster previews/photos to `.webp` via Pillow (`quality=84–85, method=6`, `<=1600px` wide, `<150 KB`).
- When updating resume/certificate PDFs, use `pymupdf` (`garbage=4, deflate=True`) + `fontTools.subset` (`retain_gids=True` on bloated unused/Type0 emoji fonts) and verify `0` pixel diff against original rendering before replacing.
