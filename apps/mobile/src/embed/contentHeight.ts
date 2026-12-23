/** Cuánto tendría que medir la ventana para que nada de lo que se desplaza hacia abajo quede escondido. */
export function contentHeight(): number {
  const hidden = Array.from(document.querySelectorAll<HTMLElement>("*")).reduce((most, node) => {
    const extra = node.scrollHeight - node.clientHeight;
    return extra > most && node.clientHeight > 0 && /auto|scroll/.test(getComputedStyle(node).overflowY) ? extra : most;
  }, 0);
  return window.innerHeight + hidden;
}
