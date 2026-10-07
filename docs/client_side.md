# Client-Side Application Specifications

## 1. Overview

The client-side application of Synapse OS acts as the secure, high-fidelity terminal through which the Master Admin interfaces with the Neural Engine. It is crucial to understand that **no sensitive processing or data storage occurs on the client**. It is purely a relay system, designed for zero-latency communication and biometric capture.

## 2. Technology Stack and Languages

- **Framework:** Next.js (React) utilizing Server-Side Rendering (SSR) for initial load performance and security.
- **Language:** TypeScript for strict type-checking and robust codebase maintainability.
- **Styling:** Tailwind CSS combined with Vanilla CSS modules for complex, bespoke animations.
- **Audio Processing:** Native HTML5 WebAudio API.
- **Real-Time Communication:** WebSockets (Socket.io-client) for persistent, bi-directional connections.

## 3. Core Modules and How They Work

### 3.1 WebOS Shell and Desktop Environment
Despite being voice-centric, Synapse OS provides a minimalist visual environment.
- **Components:** `WebOSShell.tsx`, `AppWindow.tsx`, `Taskbar.tsx`, `MacOSMenuBar.tsx`.
- **Functionality:** These components render a highly sophisticated, desktop-like experience within the browser. However, visual elements are kept strictly to essential data visualization and system status indicators.
- **State Management:** React Context API and custom hooks manage window z-indexing, minimization states, and active processes.

### 3.2 The Biometric Capture Module
- **Functionality:** This module requests microphone permissions upon initialization. It utilizes `AudioContext` and `AnalyserNode` to capture raw audio streams.
- **Optimization:** To prevent memory leaks and ensure zero-latency, the audio stream is heavily optimized. Silence is automatically truncated, and only active speech segments are converted into binary buffers to be transmitted via WebSockets to the server for authentication.

### 3.3 The Real-Time Relay (WebSocket Layer)
- **Functionality:** Traditional HTTP requests are too slow for the required "Executive Presence." A persistent WebSocket connection is established immediately after the initial secure handshake.
- **Payloads:** All payloads (audio buffers, system commands, visual data updates) are serialized and encrypted before transmission.
- **Feedback Loop:** When the server processes a command (e.g., "Logic mapped"), it sends a specific event back through the socket, triggering immediate visual and/or synthesized audio feedback on the client.

## 4. Security Imperatives

- **No Local Storage:** The client application deliberately avoids using `localStorage` or `sessionStorage` for anything other than non-sensitive UI preferences (e.g., window positions).
- **Ephemeral Keys:** Any session keys generated during the WebSocket handshake are kept purely in memory and are destroyed the moment the window is closed or the connection is severed.
- **Content Security Policy (CSP):** Strict CSP headers are enforced to prevent Cross-Site Scripting (XSS) attacks, ensuring that only trusted scripts and resources can be loaded by the terminal.

## 5. Development Guidelines

When modifying the client-side code:
1. Prioritize performance. Any component that causes frame drops or delays in the audio processing thread will be rejected.
2. Adhere to the "Obsidian Dark" UI/UX specifications.
3. Ensure all new React components are properly typed using TypeScript interfaces.
