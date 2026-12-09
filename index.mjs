/** Find cyclic dependency groups and a deterministic dependency-first build order. */
export const run = ({ graph }) => {
  if (!graph || typeof graph !== "object" || Array.isArray(graph))
    throw Error("graph required");
  const nodes = Object.keys(graph).sort();
  for (const n of nodes)
    if (
      !Array.isArray(graph[n]) ||
      graph[n].some((d) => !Object.hasOwn(graph, d))
    )
      throw Error("Unknown dependency");
  let count = 0;
  const index = new Map(),
    low = new Map(),
    stack = [],
    active = new Set(),
    cycles = [],
    order = [];
  const visit = (n) => {
    index.set(n, count);
    low.set(n, count++);
    stack.push(n);
    active.add(n);
    for (const d of [...new Set(graph[n])].sort()) {
      if (!index.has(d)) {
        visit(d);
        low.set(n, Math.min(low.get(n), low.get(d)));
      } else if (active.has(d)) low.set(n, Math.min(low.get(n), index.get(d)));
    }
    if (low.get(n) === index.get(n)) {
      const component = [];
      let v;
      do {
        v = stack.pop();
        active.delete(v);
        component.push(v);
      } while (v !== n);
      component.sort();
      if (component.length > 1 || graph[n].includes(n)) cycles.push(component);
      else order.push(n);
    }
  };
  for (const n of nodes) if (!index.has(n)) visit(n);
  cycles.sort((a, b) => a[0].localeCompare(b[0]));
  return { cycles, order: cycles.length ? null : order };
};
