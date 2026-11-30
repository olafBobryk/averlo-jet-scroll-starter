"use client";

// A full-screen video hero that plays as you scroll: the section is `length` screens tall, the canvas stays pinned,
// and each scroll position draws one frame of the video (cover-fit, sharp on retina). Your lines fade in one after
// another over the scroll. With reduced motion it shows the first frame and every line at once.
import { useEffect, useRef, useState } from "react";

export type JetScrollManifest = { count: number; width: number; height: number; dir: string };

type Props = {
  manifest: JetScrollManifest;
  lines?: string[];
  /** Section height in screens; more screens = a slower scroll through the video. */
  length?: number;
};

const frameSrc = (dir: string, i: number) => `${dir}/${String(i + 1).padStart(4, "0")}.jpg`;

export default function JetScroll({ manifest, lines = [], length = 4 }: Props) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = section.current, cv = canvas.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);

    const images: HTMLImageElement[] = [];
    let drawn = -1, want = 0, raf = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      drawn = -1;
    };
    // the nearest loaded frame, so a fast scroll never shows a blank canvas
    const nearest = (i: number) => {
      for (let d = 0; d < manifest.count; d++) {
        for (const j of [i - d, i + d]) {
          const img = images[j];
          if (img && img.complete && img.naturalWidth) return j;
        }
      }
      return -1;
    };
    const draw = () => {
      raf = 0;
      const i = nearest(want);
      if (i < 0 || i === drawn) return;
      const img = images[i];
      const s = Math.max(cv.width / img.naturalWidth, cv.height / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
      drawn = i;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const run = el.offsetHeight - window.innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      setProgress(p);
      want = mq.matches ? 0 : Math.round(p * (manifest.count - 1));
      schedule();
    };
    const onResize = () => { size(); onScroll(); };

    // load the first frame first, then the rest in order
    for (let i = 0; i < manifest.count; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => { if (Math.abs(i - want) <= Math.abs(drawn - want) || drawn < 0) { drawn = -1; schedule(); } };
      img.src = frameSrc(manifest.dir, i);
      images.push(img);
    }
    size();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onResize);
      images.forEach((img) => { img.onload = null; img.src = ""; });
    };
  }, [manifest]);

  const n = lines.length;
  return (
    <section ref={section} className="jet-scroll" style={{ height: `${length * 100}svh` }}>
      <div className="jet-scroll__pin">
        <canvas ref={canvas} className="jet-scroll__canvas" aria-hidden="true" />
        <div className="jet-scroll__lines">
          {lines.map((line, i) => {
            // each line owns an equal slice of the scroll; it fades in at the slice's start and out at its end
            const a = i / n, b = (i + 1) / n, edge = 0.25 / n;
            const o = reduced ? 1 : Math.min(1, (progress - a) / edge + 1, (b - progress) / edge + (i === n - 1 ? 1 : 0));
            return (
              <p key={i} className="jet-scroll__line" style={{ opacity: Math.max(0, o) }}>{line}</p>
            );
          })}
        </div>
      </div>
    </section>
  );
}
