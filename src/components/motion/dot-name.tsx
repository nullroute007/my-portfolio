"use client";

import { useEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

type Props = { lines: string[]; className?: string };

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Dot-matrix name. Text is rasterised off-screen, sampled on a grid, and drawn as dots.
 * Dots near the mouse swell and turn accent-coloured. Static under reduced motion.
 */
export function DotName({ lines, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let disposed = false;
    let teardown = () => {};
    const reduced = prefersReducedMotion();

    const run = async () => {
      const [{ gsap }] = await Promise.all([loadGsap(), document.fonts.ready]);
      if (disposed) return;

      const accent =
        getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim() || "#d6ff2e";
      const ink = "#f5f5f0";
      const family = getComputedStyle(document.body).fontFamily;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      let xs: number[] = [];
      let ys: number[] = [];
      let es: number[] = [];
      let gap = 8;
      let W = 1;
      let H = 1;
      let lastW = 0;

      const state = { p: reduced ? 1 : 0 };
      const mouse = { x: -9999, y: -9999, on: false };
      let visible = true;
      let dirty = true;

      const build = () => {
        W = Math.max(1, canvas.clientWidth);
        if (W === lastW) return;
        lastW = W;

        const probe = document.createElement("canvas");
        const pctx = probe.getContext("2d", { willReadFrequently: true });
        if (!pctx) return;

        pctx.font = `800 100px ${family}`;
        const longest = Math.max(...lines.map((l) => pctx.measureText(l).width));
        const fontSize = (W / longest) * 100;
        const lineH = fontSize * 0.9;
        H = Math.ceil(lineH * (lines.length - 1) + fontSize * 0.86);

        probe.width = Math.ceil(W);
        probe.height = H;
        pctx.font = `800 ${fontSize}px ${family}`;
        pctx.fillStyle = "#fff";
        pctx.textBaseline = "alphabetic";
        lines.forEach((l, i) => pctx.fillText(l, 0, lineH * i + fontSize * 0.81));

        gap = clamp(Math.round(W / 85), 6, 13);
        const data = pctx.getImageData(0, 0, probe.width, H).data;

        xs = [];
        ys = [];
        for (let y = gap / 2; y < H; y += gap) {
          for (let x = gap / 2; x < W; x += gap) {
            const a = data[(Math.floor(y) * probe.width + Math.floor(x)) * 4 + 3] ?? 0;
            if (a > 110) {
              xs.push(x);
              ys.push(y);
            }
          }
        }
        es = new Array<number>(xs.length).fill(0);

        canvas.style.height = `${H}px`;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        dirty = true;
      };

      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        const base = gap * 0.3;
        const R = gap * 9;
        const R2 = R * R;
        let active = false;

        for (let i = 0; i < xs.length; i++) {
          let target = 0;
          if (mouse.on) {
            const dx = xs[i]! - mouse.x;
            const dy = ys[i]! - mouse.y;
            const dd = dx * dx + dy * dy;
            if (dd < R2) target = 1 - Math.sqrt(dd) / R;
          }
          const e = es[i]!;
          const ne = e + (target - e) * 0.18;
          es[i] = ne;
          if (ne > 0.004) active = true;
        }

        const pass = (hot: boolean) => {
          ctx.fillStyle = hot ? accent : ink;
          ctx.beginPath();
          for (let i = 0; i < xs.length; i++) {
            const e = es[i]!;
            if ((e > 0.04) !== hot) continue;
            const reveal = clamp((state.p * 1.5 - xs[i]! / W) * 3, 0, 1);
            if (reveal <= 0) continue;
            const r = base * (hot ? 1 + e * 1.4 : 1) * reveal;
            ctx.moveTo(xs[i]! + r, ys[i]!);
            ctx.arc(xs[i]!, ys[i]!, r, 0, TAU);
          }
          ctx.fill();
        };
        pass(false);
        pass(true);

        dirty = active || state.p < 1;
      };

      build();
      draw();

      const ro = new ResizeObserver(() => {
        build();
        draw();
      });
      ro.observe(canvas);

      if (reduced) {
        teardown = () => ro.disconnect();
        return;
      }

      const io = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? true;
      });
      io.observe(canvas);

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
        mouse.on = true;
        dirty = true;
      };
      const onLeave = () => {
        mouse.on = false;
        dirty = true;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);

      gsap.to(state, {
        p: 1,
        duration: 2,
        ease: "power2.out",
        delay: 0.2,
        onUpdate: () => {
          dirty = true;
        },
      });

      const tick = () => {
        if (!visible || document.hidden || !dirty) return;
        draw();
      };
      gsap.ticker.add(tick);

      teardown = () => {
        gsap.ticker.remove(tick);
        gsap.killTweensOf(state);
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        ro.disconnect();
        io.disconnect();
      };
    };

    void run();
    return () => {
      disposed = true;
      teardown();
    };
  }, [lines]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", aspectRatio: "2.6 / 1" }}
    />
  );
}