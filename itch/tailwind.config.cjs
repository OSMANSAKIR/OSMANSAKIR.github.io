// Tailwind for the itch.io build: only the game's own components.
module.exports = {
  content: ["./itch/**/*.{ts,tsx}", "./components/demos/SquirrelTree.tsx", "./components/demos/squirrel/**/*.{ts,tsx}"],
  theme: { extend: {} },
};
