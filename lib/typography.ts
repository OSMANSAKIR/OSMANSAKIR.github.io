// Site-wide type scale. Uses clamp(min, fluid, max) so every preset shrinks
// gracefully on mobile while keeping desktop sizes intact.
// Use these presets instead of ad-hoc text-[..]px classes so every page stays
// consistent across breakpoints.
export const typography = {
  hero: "font-clash font-bold text-[clamp(40px,8vw,72px)] leading-[1.05]",
  h1: "font-clash font-bold text-[clamp(32px,6.2vw,56px)] leading-[1.1]",
  h2: "font-cabinet font-semibold text-[clamp(24px,4.5vw,40px)] leading-[1.15]",
  h3: "font-cabinet font-medium text-[clamp(20px,2.6vw,28px)] leading-[1.2]",
  bodyLg: "font-sans font-normal text-[clamp(17px,1.6vw,20px)] leading-[1.5]",
  body: "font-sans font-normal text-[clamp(15px,1.4vw,18px)] leading-[1.5]",
  small: "font-sans font-normal text-[clamp(13px,1.1vw,16px)] leading-[1.4]",
  caption: "font-sans font-normal text-[clamp(12px,0.9vw,14px)] leading-[1.3]",
} as const;
