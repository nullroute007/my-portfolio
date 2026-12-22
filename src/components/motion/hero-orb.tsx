"use client";

import { useEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Wireframe polyhedron drawn with three.js.
 * - Loads after the page is idle, and only on md+ screens (nothing on phones).
 * - Pauses while off-screen or when the tab is hidden.
 * - Pointer parallax on mouse devices; one static frame under reduced motion.
 * three.js is imported dynamically, so it stays out of the initial JS bundle.
 */
export function HeroOrb({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !window.matchMedia("(min-width: 768px)").matches) return;

    let disposed = false;
    let teardown = () => {};

    const start = async () => {
      try {
        const [THREE, { gsap }] = await Promise.all([import("three"), loadGsap()]);
        if (disposed) return;

        const accentRaw = getComputedStyle(document.documentElement)
          .getPropertyValue("--color-accent")
          .trim();
        const accent = new THREE.Color(accentRaw || "#7c8cff");

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
        camera.position.z = 4.6;

        const group = new THREE.Group();
        scene.add(group);

        const outerGeo = new THREE.IcosahedronGeometry(1.45, 1);
        const outerEdges = new THREE.EdgesGeometry(outerGeo);
        const outerMat = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.75 });
        group.add(new THREE.LineSegments(outerEdges, outerMat));

        const innerGeo = new THREE.IcosahedronGeometry(0.85, 0);
        const innerEdges = new THREE.EdgesGeometry(innerGeo);
        const innerMat = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.35 });
        const inner = new THREE.LineSegments(innerEdges, innerMat);
        group.add(inner);

        const dotsMat = new THREE.PointsMaterial({ color: 0xf5f5f0, size: 0.035, transparent: true, opacity: 0.9 });
        const dots = new THREE.Points(outerGeo, dotsMat);
        group.add(dots);

        const resize = () => {
          const w = host.clientWidth || 1;
          const h = host.clientHeight || 1;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(host);

        const reduced = prefersReducedMotion();
        const target = { x: 0, y: 0 };
        const current = { x: 0, y: 0 };
        let visible = true;

        const onPointer = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          target.x = (e.clientX / window.innerWidth - 0.5) * 2;
          target.y = (e.clientY / window.innerHeight - 0.5) * 2;
        };

        const io = new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? true;
        });
        io.observe(host);

        const render = () => renderer.render(scene, camera);

        const tick = (time: number) => {
          if (!visible || document.hidden) return;
          current.x += (target.x - current.x) * 0.06;
          current.y += (target.y - current.y) * 0.06;
          const scroll = window.scrollY * 0.0012;
          group.rotation.y = time * 0.12 + current.x * 0.5 + scroll;
          group.rotation.x = time * 0.07 + current.y * 0.35;
          inner.rotation.y = -time * 0.25;
          inner.rotation.z = time * 0.1;
          render();
        };

        if (reduced) {
          group.rotation.set(0.5, 0.6, 0);
          render();
        } else {
          window.addEventListener("pointermove", onPointer, { passive: true });
          gsap.ticker.add(tick);
        }

        teardown = () => {
          gsap.ticker.remove(tick);
          window.removeEventListener("pointermove", onPointer);
          ro.disconnect();
          io.disconnect();
          [outerGeo, outerEdges, innerGeo, innerEdges].forEach((g) => g.dispose());
          [outerMat, innerMat, dotsMat].forEach((m) => m.dispose());
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        // WebGL unavailable: the hero simply renders without the orb.
      }
    };

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void start(), { timeout: 2000 })
      : window.setTimeout(() => void start(), 1200);

    return () => {
      disposed = true;
      if (window.cancelIdleCallback && typeof idle === "number") window.cancelIdleCallback(idle);
      else window.clearTimeout(idle as number);
      teardown();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}