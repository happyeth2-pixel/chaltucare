import { Fragment } from "react";

/**
 * Fill {name} placeholders with React elements (a link, bold text…), so each
 * language can put them wherever its word order needs.
 */
export function rich(s: string, nodes: Record<string, React.ReactNode>) {
  return s.split(/\{(\w+)\}/).map((part, i) => (i % 2 ? <Fragment key={i}>{nodes[part] ?? `{${part}}`}</Fragment> : part));
}
