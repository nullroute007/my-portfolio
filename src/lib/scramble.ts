const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+/";

/** Shuffles the characters of `el` and settles them left to right into `final`. Returns a cancel function. */
export function runScramble(el: Element, final: string, duration = 700): () => void {
  const len = final.length;
  const start = performance.now();
  let last = 0;
  let raf = 0;

  const frame = (now: number) => {
    if (now - last < 45) {
      raf = requestAnimationFrame(frame);
      return;
    }
    last = now;

    const t = now - start;
    let out = "";
    let done = true;
    for (let i = 0; i < len; i++) {
      const ch = final[i]!;
      if (ch === " ") {
        out += " ";
        continue;
      }
      if (t >= 120 + (i / len) * duration) {
        out += ch;
      } else {
        done = false;
        out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!;
      }
    }
    el.textContent = done ? final : out;
    if (!done) raf = requestAnimationFrame(frame);
  };

  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    el.textContent = final;
  };
}