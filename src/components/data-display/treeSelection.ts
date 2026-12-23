/** La selección en cascada del árbol, sin interfaz: la comparten la web y la app. */
export interface TreeBranch {
  id: string;
  disabled?: boolean;
  children?: readonly TreeBranch[];
}

export type CheckState = "checked" | "indeterminate" | "unchecked";

const enabledChildren = (node: TreeBranch): readonly TreeBranch[] => (node.children ?? []).filter((child) => !child.disabled);

/** Ids del nodo y de toda su descendencia, saltando las ramas deshabilitadas. */
function collectEnabledIds(node: TreeBranch): string[] {
  return node.disabled ? [] : [node.id, ...(node.children ?? []).flatMap(collectEnabledIds)];
}

/** Un padre está marcado si lo están todos sus hijos activos; a medias, indeterminado. */
export function resolveCheckState(node: TreeBranch, selected: ReadonlySet<string>): CheckState {
  const children = enabledChildren(node);
  if (children.length === 0) return selected.has(node.id) ? "checked" : "unchecked";
  const states = children.map((child) => resolveCheckState(child, selected));
  if (states.every((state) => state === "checked")) return "checked";
  if (states.every((state) => state === "unchecked")) return selected.has(node.id) ? "indeterminate" : "unchecked";
  return "indeterminate";
}

/** Reescribe los ancestros: quedan marcados solo si todos sus hijos activos lo están. */
function syncAncestors(nodes: readonly TreeBranch[], selected: ReadonlySet<string>): Set<string> {
  const next = new Set(selected);
  const visit = (node: TreeBranch): void => {
    const children = enabledChildren(node);
    if (children.length === 0) return;
    children.forEach(visit);
    if (children.every((child) => next.has(child.id))) next.add(node.id);
    else next.delete(node.id);
  };
  nodes.forEach(visit);
  return next;
}

/** Marca o suelta un nodo con todo lo que cuelga de él, y pone al día a sus padres. */
export function toggleBranch(nodes: readonly TreeBranch[], node: TreeBranch, selected: ReadonlySet<string>): Set<string> {
  const next = new Set(selected);
  const isChecked = resolveCheckState(node, selected) === "checked";
  collectEnabledIds(node).forEach((id) => (isChecked ? next.delete(id) : next.add(id)));
  return syncAncestors(nodes, next);
}
