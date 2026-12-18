# 🍕 PizzaView — 3D Wood-Fired Studio & Custom Pie Builder

[![Live Preview](https://img.shields.io/badge/Live%20Preview-pizzaview.vercel.app-E53935?style=for-the-badge&logo=vercel&logoColor=white)](https://pizzaview.vercel.app/)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?style=flat-square&logo=framer&logoColor=white)

> **Live Demo:** [https://pizzaview.vercel.app/](https://pizzaview.vercel.app/)

## 📸 Preview

| Hero 3D Clock-Orbit Showcase | Interactive Custom Pie Builder |
| :---: | :---: |
| ![PizzaView Hero Showcase](docs/pizzaview-cover.png) | ![PizzaView Build Your Pie](docs/pizzaview-feature.png) |

Interactive 3D wood-fired pizza studio, custom pie builder, and 50-item gourmet menu built with React, TypeScript, Tailwind CSS v4, and Framer Motion.

## Features
- **3D Clock-Orbit Hero Showcase**: Scrollable food rail with dimmed adjacent orbit pieces, clock-roll transitions, directional 360° drag-to-rotate on circular pizzas, and pointer-arrow ingredient callouts.
- **BUILD YOUR PIE.**: Interactive custom pizza builder with real photographic topping thumbnails, per-ingredient animation bursts, crust/size options, and live ticket pricing.
- **FIRE, FLOUR, TIME.**: 12 interactive expanding studio pillars.
- **RAW vs BAKED Oven Comparison**: Interactive 0s to 90s split-screen slider.
- **50-Item Gourmet Menu**: Instant search, Pure Veg filter, category pills, borderless 3D cards, and live `- [qty] +` steppers.
- **Bag, Auth & Dine-In / Dine-Out Checkout**: Fly-to-bag arc animation, Log In / Sign Up auth gate, and Dine-In, Takeaway (Dine-Out), and Home Delivery checkout.

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Vercel Deploy
```bash
npm run build
```

Configured with [`vercel.json`](./vercel.json) (`vite` framework preset, output directory `dist`, immutable static asset caching for `/food/`, `/toppings/`, `/assets/`, SPA rewrites, and HTTP security headers). Import `https://github.com/srinath4817r/pizzaview` directly in Vercel for automatic deployments on every push to `main`.

---
Designed & Crafted by **Srinath** · [View Portfolio ↗](https://lyagalasrinath.framer.website/)
