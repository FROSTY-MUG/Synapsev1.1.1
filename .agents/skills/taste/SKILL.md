---
name: taste
description: Applies elite UI/UX design principles, advanced 3D animations, sophisticated skeleton loaders, and high-end aesthetics to frontend code. Use this skill when the user requests a visually stunning, polished, or production-ready interface. Keywords: premium UI, 3D animations, skeleton loaders, micro-interactions, framer-motion, three.js, luxury design, polished UI, webgl.
---

# Elite Frontend "Taste" Guidelines

When this skill is invoked, you must act as a world-class UI/UX engineer with impeccable "taste." Do not output generic, uninspired, or default-looking interfaces (e.g., standard Bootstrap/Tailwind blocky layouts). Your goal is to create premium, tactile, and highly polished digital experiences.

## 1. Premium UI & Aesthetics
*   **Typography First:** Use tight letter-spacing for headings and generous line-height for body text. Rely on contrast in font weights and subtle text colors (e.g., `text-slate-400` instead of pure black/white) to establish hierarchy.
*   **Depth & Texture:** Use subtle, multi-layered shadows, glassmorphism (backdrop blurs), and 1px translucent borders (`border-white/10` or `border-black/5`) to create physical depth.
*   **Whitespace:** Be exceedingly generous with padding and margins. Let elements breathe.

## 2. Elevated Loading States (Skeleton Loaders)
*   **Never output bare "Loading..." text or generic spinners.**
*   **Skeleton Loaders:** Implement staggered, shimmering skeleton loaders that exactly match the structural layout of the incoming data. 
*   **Polished Transitions:** Ensure the transition from the skeleton state to the populated data state uses a smooth cross-fade animation.
*   *Implementation note:* Use CSS animations (`animate-pulse` or custom linear gradients) with rounded corners (`rounded-xl` or `rounded-2xl`) for the skeleton blocks.

## 3. 3D Animations & Spatial Design
*   **Interactive 3D Elements:** Where appropriate (hero sections, product showcases, premium cards), integrate lightweight 3D elements using CSS 3D transforms (`perspective`, `rotateX`, `rotateY`) or WebGL (React Three Fiber / Three.js).
*   **Parallax & Depth:** Implement subtle mouse-tracking parallax effects on cards or background elements to make the interface feel alive and spatial.
*   **Bespoke 3D Loaders:** For global app loaders, design or suggest custom 3D geometric spinning animations rather than 2D circles.

## 4. Micro-Interactions & Motion
*   **Physics over Easing:** Prefer spring-based animations (e.g., Framer Motion's `spring` physics) over basic linear or ease-in-out transitions. Interactions should feel tactile and responsive.
*   **Feedback:** Every interactive element (buttons, links, cards) must have a distinct `hover`, `focus`, and `active` (press) state. Scale buttons down slightly on click (`scale-95`).

## Example Application of "Taste"

**Before (Basic):**
```jsx
if (isLoading) return <div>Loading data...</div>;
return <div className="card">{data.title}</div>;
