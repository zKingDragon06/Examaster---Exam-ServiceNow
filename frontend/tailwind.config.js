/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        sn: {
          // ServiceNow brand palette
          navy:    "#0a1628",
          dark:    "#0d1f3c",
          blue:    "#1b3a6b",
          accent:  "#00a9e0",
          green:   "#00b899",
          orange:  "#ff6b35",
          purple:  "#7c3aed",
          surface: "#111c33",
          border:  "#1e3052",
          muted:   "#4a6285",
          text:    "#c8d8f0",
        },
      },
      fontFamily: {
        display: ["'Sora'", "sans-serif"],
        body:    ["'DM Sans'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      animation: {
        "fade-in":    "fadeIn 0.3s ease-out",
        "slide-up":   "slideUp 0.35s ease-out",
        "slide-in-r": "slideInRight 0.3s ease-out",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "ping-once":  "ping 0.5s ease-out 1",
      },
      keyframes: {
        fadeIn:       { from: { opacity: 0 },                     to: { opacity: 1 } },
        slideUp:      { from: { opacity: 0, transform: "translateY(16px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        slideInRight: { from: { opacity: 0, transform: "translateX(20px)" }, to: { opacity: 1, transform: "translateX(0)" } },
      },
      boxShadow: {
        "sn-glow": "0 0 24px rgba(0, 169, 224, 0.15)",
        "sn-card": "0 4px 24px rgba(0, 0, 0, 0.4)",
      },
    },
  },
  plugins: [],
};
