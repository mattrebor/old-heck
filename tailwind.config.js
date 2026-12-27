export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        'xs': '400px',
      },
      fontFamily: {
        sans: ["Quicksand", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        // Felt green palette (card table aesthetic) - MORE VIBRANT
        felt: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
        },
        // Bidding phase - VIBRANT blue/purple tones
        bid: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
        },
        // Success colors
        success: {
          50: "#d1fae5",
          500: "#10b981",
          600: "#34d399",
        },
        // Danger colors
        danger: {
          50: "#fee2e2",
          500: "#ef4444",
          600: "#f87171",
        },
        // Gold/accent colors
        gold: {
          500: "#f59e0b",
        },
        // TV view - dark felt with high-contrast text for reading across a room.
        // The variables are in index.css, where tablets get a brighter set
        tv: {
          felt: "rgb(var(--tv-felt) / <alpha-value>)",
          deep: "rgb(var(--tv-deep) / <alpha-value>)",
          tile: "rgb(var(--tv-tile) / <alpha-value>)",
          ink: "#f6f8ef",
          soft: "rgb(var(--tv-soft) / <alpha-value>)",
          gold: "#ffcb47",
          "on-gold": "#221a00",
          made: "rgb(var(--tv-made) / <alpha-value>)",
          "on-made": "#04251a",
          miss: "rgb(var(--tv-miss) / <alpha-value>)",
          loss: "rgb(var(--tv-loss) / <alpha-value>)",
          blind: "rgb(var(--tv-blind) / <alpha-value>)",
          "on-blind": "#4b1d8f",
          low: "rgb(var(--tv-low) / <alpha-value>)",
          over: "rgb(var(--tv-over) / <alpha-value>)",
          suit: "#ff7070", // Hearts and diamonds
          under: "rgb(var(--tv-under) / <alpha-value>)",
        },
        // Accent colors - MORE VIBRANT
        accent: {
          500: "#a855f7",
        },
      },
      keyframes: {
        "tv-glow": { "50%": { opacity: "0.25" } },
        "tv-slide": { from: { transform: "translateX(12%)", opacity: "0" } },
        "tv-pop": {
          "0%": { transform: "scale(0.4)" },
          "60%": { transform: "scale(1.25)" },
        },
        "tv-flip": {
          from: { transform: "perspective(600px) rotateX(90deg)" },
        },
        "tv-rise": { from: { transform: "translateY(40%)", opacity: "0" } },
        "tv-crown": {
          "50%": {
            transform: "scale(1.03)",
            boxShadow: "0 0 5vh rgb(255 200 60 / 0.8)",
          },
        },
        "tv-swing": {
          "0%": { transform: "scale(0.6)" },
          "25%, 60%": {
            transform: "scale(1.18)",
            textShadow: "0 0 3vh currentColor",
          },
        },
        "tv-fade": { from: { opacity: "0" } },
        "tv-confetti": {
          from: { transform: "translateY(-10vh) rotate(0deg)" },
          to: { transform: "translateY(110vh) rotate(720deg)" },
        },
      },
      animation: {
        "tv-glow": "tv-glow 2.4s ease-in-out infinite",
        "tv-slide": "tv-slide 0.45s cubic-bezier(0.2, 0.8, 0.2, 1)",
        "tv-pop": "tv-pop 0.4s ease-out",
        "tv-flip": "tv-flip 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) backwards",
        "tv-rise": "tv-rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) backwards",
        "tv-crown": "tv-crown 0.8s ease-in-out 4",
        "tv-swing": "tv-swing 1.1s ease-out",
        "tv-fade": "tv-fade 0.4s ease-out",
        "tv-confetti": "tv-confetti 4s linear 3 backwards",
      },
      boxShadow: {
        card: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        "card-hover":
          "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      },
    },
  },
  plugins: [],
};
