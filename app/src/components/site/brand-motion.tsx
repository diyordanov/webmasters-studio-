import { useEffect, useRef } from "react";

import { createFramePlayer } from "./frame-player";
import { isXmas } from "./season";

/** Icon → wordmark transition, rendered as transparent WebP frames. */
export const NAV_FRAMES = 61;
const navSrc = (i: number) => `/assets/brand/nav/f-${String(i + 1).padStart(3, "0")}.webp`;

/**
 * Nav logo: shows the W icon; on hover (desktop) it plays forward into the
 * wordmark, and back to the icon when the pointer leaves.
 */
export function NavLogo() {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const link = wrap?.closest("a");
    if (!wrap || !canvas || !link) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    // Frames download only on the first hover, so pages don't pay for them up front.
    let player: ReturnType<typeof createFramePlayer> = null;
    let ready = false;
    let cur = 0;
    let target = 0;
    let raf = 0;
    const step = () => {
      const dir = Math.sign(target - cur);
      cur += dir * 1.1;
      if ((dir > 0 && cur >= target) || (dir < 0 && cur <= target)) cur = target;
      player?.setFrame(cur);
      wrap.classList.toggle("is-playing", ready && cur > 0.5);
      if (cur !== target) raf = requestAnimationFrame(step);
      else raf = 0;
    };
    const go = (t: number) => {
      if (!player) {
        player = createFramePlayer(canvas, NAV_FRAMES, navSrc, {
          cache: 16,
          workers: 2,
          onDraw: () => {
            ready = true;
            wrap.classList.toggle("is-playing", cur > 0.5);
          },
        });
      }
      target = t;
      if (!raf) raf = requestAnimationFrame(step);
    };
    const enter = () => go(NAV_FRAMES - 1);
    const leave = () => go(0);
    link.addEventListener("pointerenter", enter);
    link.addEventListener("pointerleave", leave);
    link.addEventListener("focus", enter);
    link.addEventListener("blur", leave);
    return () => {
      cancelAnimationFrame(raf);
      link.removeEventListener("pointerenter", enter);
      link.removeEventListener("pointerleave", leave);
      link.removeEventListener("focus", enter);
      link.removeEventListener("blur", leave);
      player?.destroy();
    };
  }, []);

  return (
    <span className="wm-logo" ref={wrapRef} aria-hidden="true">
      <img className="wm-logo__icon" src="/assets/brand/nav/f-001.webp" alt="" width={240} height={96} />
      <canvas ref={canvasRef} className="wm-logo__canvas" />
      {isXmas() ? (
        <svg className="wm-logo__hat" viewBox="0 0 32 26" width="32" height="26">
          <path className="wm-logo__hat-cap" d="M5 20 C 8 9, 15 3, 24 5 C 27 6, 29 9, 29 13 C 25 10, 21 11, 19 20 Z" />
          <rect className="wm-logo__hat-brim" x="2" y="18" width="20" height="6" rx="3" />
          <circle className="wm-logo__hat-pom" cx="29" cy="14.5" r="3" />
        </svg>
      ) : null}
    </span>
  );
}
