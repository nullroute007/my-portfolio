import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

const HEADER_OFFSET = -72;

/** Scrolls to a hash target (or the top). On pages without that target, goes to the home page section. */
export function scrollToTarget(href: string, opts: { immediate?: boolean } = {}) {
  const isTop = href === "#" || href === "#top";
  const el = isTop ? null : document.querySelector<HTMLElement>(href);

  if (!isTop && !el) {
    window.location.assign(`/${href}`);
    return;
  }

  const lenis = instance;
  if (lenis) {
    lenis.scrollTo(el ?? 0, {
      offset: el ? HEADER_OFFSET : 0,
      duration: opts.immediate ? 0 : 1.5,
      immediate: opts.immediate,
      force: true,
    });
    return;
  }
  const top = el ? el.getBoundingClientRect().top + window.scrollY + HEADER_OFFSET : 0;
  window.scrollTo({ top, behavior: opts.immediate ? "auto" : "smooth" });
}

/** Locks page scroll (native + Lenis). Used by the case-study drawer. */
export function setScrollLocked(lock: boolean) {
  document.body.style.overflow = lock ? "hidden" : "";
  if (instance) {
    if (lock) instance.stop();
    else instance.start();
  }
}