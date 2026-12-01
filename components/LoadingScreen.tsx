// Full-screen loader shown while a page segment is still loading (wired via
// app/loading.tsx). Black canvas, the face logo gently tilting side to side,
// and a thin ring orbiting it. The whole thing fades in after a short delay
// (see .loading-screen in globals.css) so instant navigations never flash it.
export default function LoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="loading-screen fixed inset-0 z-[100] flex items-center justify-center bg-black"
    >
      <div className="relative w-32 h-32 md:w-40 md:h-40">
        <svg viewBox="0 0 100 100" className="loading-ring absolute inset-0 w-full h-full" aria-hidden>
          <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
          <circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="70 225"
          />
        </svg>
        <img
          src="/honest-logo.svg"
          alt=""
          className="loading-face absolute left-1/2 top-1/2 w-[52%] -translate-x-1/2 -translate-y-1/2"
          draggable={false}
        />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
