@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: dark;
}

html,
body,
#root {
  height: 100%;
}

body {
  margin: 0;
  background: #05060a;
  color: #e6e9f2;
  font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* Ambient background grid + glow */
.app-bg {
  background-color: #05060a;
  background-image:
    radial-gradient(900px 500px at 12% -10%, rgba(11, 140, 255, 0.12), transparent 60%),
    radial-gradient(800px 500px at 100% 0%, rgba(16, 201, 149, 0.08), transparent 55%),
    radial-gradient(700px 600px at 50% 120%, rgba(124, 200, 255, 0.06), transparent 60%),
    linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
  background-size: 100% 100%, 100% 100%, 100% 100%, 44px 44px, 44px 44px;
}

/* Glassmorphism card */
.glass {
  background: linear-gradient(180deg, rgba(19, 23, 38, 0.72), rgba(10, 12, 20, 0.72));
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.glass-soft {
  background: linear-gradient(180deg, rgba(26, 31, 51, 0.55), rgba(14, 17, 28, 0.55));
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

/* Scrollbars */
* {
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.12) transparent;
}
*::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
*::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 999px;
}
*::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Shimmer progress bar */
.shimmer-bar {
  background: linear-gradient(
    90deg,
    rgba(11, 140, 255, 0) 0%,
    rgba(11, 140, 255, 0.6) 50%,
    rgba(11, 140, 255, 0) 100%
  );
  background-size: 200% 100%;
}

/* React Flow overrides for dark theme */
.react-flow__attribution {
  display: none !important;
}
.react-flow__edge-path {
  stroke-width: 1.6;
}
.react-flow__handle {
  opacity: 0;
}

/* Log line fade-in */
@keyframes logIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.log-in {
  animation: logIn 0.25s ease-out;
}

/* Typing caret */
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
.caret::after {
  content: '▋';
  margin-left: 2px;
  animation: blink 1s step-end infinite;
  color: #34e6b8;
}
