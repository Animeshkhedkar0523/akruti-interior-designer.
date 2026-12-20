import type Lenis from 'lenis';

let activeLenis: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null) {
  activeLenis = instance;
}

export function getLenisScrollY(): number {
  if (activeLenis && typeof activeLenis.scroll === 'number') {
    return activeLenis.scroll;
  }
  return typeof window !== 'undefined' ? window.scrollY : 0;
}

export function scrollToTarget(target: string | number, immediate = false) {
  if (activeLenis) {
    activeLenis.scrollTo(target, { immediate });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  } else {
    const el = document.querySelector(target);
    el?.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
  }
}
