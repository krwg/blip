import { createElement, type ComponentType } from "react";
import { createRoot, type Root } from "react-dom/client";

const roots = new WeakMap<Element, Root>();

export function mountCraftComponent<P extends object>(
  el: HTMLElement,
  Comp: ComponentType<P>,
  props: P,
): () => void {
  let root = roots.get(el);
  if (!root) {
    root = createRoot(el);
    roots.set(el, root);
  }
  root.render(createElement(Comp, props));
  return () => {
    root?.unmount();
    roots.delete(el);
  };
}
