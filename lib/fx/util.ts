// Small helpers shared by the client-side effects. Everything here returns a Disposer so React
// can undo it (strict mode runs effects twice in development).
export type Disposer = () => void;

export const $ = (id: string) => document.getElementById(id)!;
export const qs = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
export const qsa = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function listen(t: EventTarget, ev: string, fn: EventListenerOrEventListenerObject, opts?: AddEventListenerOptions): Disposer {
  t.addEventListener(ev, fn, opts);
  return () => t.removeEventListener(ev, fn, opts);
}

export const all = (...ds: Disposer[]): Disposer => () => ds.forEach((d) => d());
