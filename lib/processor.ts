// lib/processor.ts
import { Hierarchy, Summary } from "@/types";

/**
 * Validates each entry in the data array.
 * Trims whitespace, checks against the required regex format,
 * and rejects self-loops.
 */
export function parseEntries(data: string[]): { validEdges: string[]; invalidEntries: string[] } {
  const validEdges: string[] = [];
  const invalidEntries: string[] = [];
  const regex = /^[A-Z]->[A-Z]$/;

  for (const entry of data) {
    const trimmed = entry.trim();
    if (!regex.test(trimmed)) {
      invalidEntries.push(entry);
    } else {
      const parent = trimmed[0];
      const child = trimmed[3];
      if (parent === child) {
        invalidEntries.push(entry);
      } else {
        validEdges.push(trimmed);
      }
    }
  }

  return { validEdges, invalidEntries };
}

/**
 * Removes exact duplicate edges.
 * Keeps the first occurrence and records duplicates exactly once.
 */
export function deduplicateEdges(validEdges: string[]): { uniqueEdges: string[]; duplicateEdges: string[] } {
  const uniqueEdges: string[] = [];
  const duplicateEdgesSet = new Set<string>();
  const seen = new Set<string>();

  for (const edge of validEdges) {
    if (seen.has(edge)) {
      duplicateEdgesSet.add(edge);
    } else {
      seen.add(edge);
      uniqueEdges.push(edge);
    }
  }

  return { uniqueEdges, duplicateEdges: Array.from(duplicateEdgesSet) };
}

/**
 * Builds the directed graph and tracks all nodes.
 * Enforces the multi-parent rule by silently discarding subsequent parents for a child.
 */
export function buildGraph(uniqueEdges: string[]): {
  parentToChildren: Map<string, string[]>;
  childToParent: Map<string, string>;
  allNodes: Set<string>;
} {
  const parentToChildren = new Map<string, string[]>();
  const childToParent = new Map<string, string>();
  const allNodes = new Set<string>();

  for (const edge of uniqueEdges) {
    const parent = edge[0];
    const child = edge[3];

    allNodes.add(parent);
    allNodes.add(child);

    if (childToParent.has(child)) {
      continue; // Multi-parent rule: silently discard
    }

    childToParent.set(child, parent);

    if (!parentToChildren.has(parent)) {
      parentToChildren.set(parent, []);
    }
    parentToChildren.get(parent)!.push(child);
  }

  return { parentToChildren, childToParent, allNodes };
}

/**
 * Uses an undirected BFS to discover disconnected groups of nodes (components).
 */
export function findComponents(
  allNodes: Set<string>,
  parentToChildren: Map<string, string[]>,
  childToParent: Map<string, string>
): Set<string>[] {
  const undirected = new Map<string, string[]>();
  for (const node of Array.from(allNodes)) {
    undirected.set(node, []);
  }

  for (const [parent, children] of Array.from(parentToChildren.entries())) {
    for (const child of children) {
      undirected.get(parent)!.push(child);
      undirected.get(child)!.push(parent);
    }
  }

  const visited = new Set<string>();
  const components: Set<string>[] = [];

  for (const node of Array.from(allNodes)) {
    if (!visited.has(node)) {
      const component = new Set<string>();
      const queue = [node];
      visited.add(node);
      component.add(node);

      while (queue.length > 0) {
        const curr = queue.shift()!;
        for (const neighbor of undirected.get(curr) || []) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            component.add(neighbor);
            queue.push(neighbor);
          }
        }
      }
      components.push(component);
    }
  }

  return components;
}

/**
 * Uses DFS with a recursion stack to detect back edges (cycles).
 */
export function hasCycle(root: string, parentToChildren: Map<string, string[]>): boolean {
  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(node: string): boolean {
    visited.add(node);
    inStack.add(node);

    for (const neighbor of parentToChildren.get(node) || []) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true;
      } else if (inStack.has(neighbor)) {
        return true; // Cycle detected
      }
    }

    inStack.delete(node);
    return false;
  }

  return dfs(root);
}

/**
 * Recursively serializes the graph into a nested object format.
 */
export function buildTreeObject(node: string, parentToChildren: Map<string, string[]>): Record<string, object> {
  const obj: Record<string, object> = {};
  for (const child of parentToChildren.get(node) || []) {
    obj[child] = buildTreeObject(child, parentToChildren);
  }
  return obj;
}

/**
 * Calculates the maximum depth of a tree starting from a given root.
 */
export function calculateDepth(node: string, parentToChildren: Map<string, string[]>): number {
  let maxChildDepth = 0;
  for (const child of parentToChildren.get(node) || []) {
    maxChildDepth = Math.max(maxChildDepth, calculateDepth(child, parentToChildren));
  }
  return 1 + maxChildDepth; // Includes the current node
}

/**
 * Processes a connected component to find its root, check for cycles, and format the output.
 */
export function processComponent(
  component: Set<string>,
  parentToChildren: Map<string, string[]>,
  childToParent: Map<string, string>
): Hierarchy {
  const potentialRoots: string[] = [];
  for (const node of Array.from(component)) {
    if (!childToParent.has(node)) {
      potentialRoots.push(node);
    }
  }

  let root: string;
  if (potentialRoots.length > 0) {
    potentialRoots.sort();
    root = potentialRoots[0];
  } else {
    // Pure cycle: take the lexicographically smallest node
    const sortedNodes = Array.from(component).sort();
    root = sortedNodes[0];
  }

  if (hasCycle(root, parentToChildren)) {
    return { root, tree: {}, has_cycle: true as const };
  } else {
    return {
      root,
      tree: { [root]: buildTreeObject(root, parentToChildren) },
      depth: calculateDepth(root, parentToChildren),
    };
  }
}

/**
 * Master function orchestrating the full pipeline according to business rules.
 */
export function processData(data: string[]): {
  hierarchies: Hierarchy[];
  invalidEntries: string[];
  duplicateEdges: string[];
  summary: Summary;
} {
  const { validEdges, invalidEntries } = parseEntries(data);
  const { uniqueEdges, duplicateEdges } = deduplicateEdges(validEdges);
  const { parentToChildren, childToParent, allNodes } = buildGraph(uniqueEdges);

  const components = findComponents(allNodes, parentToChildren, childToParent);
  const hierarchies: Hierarchy[] = [];

  let total_trees = 0;
  let total_cycles = 0;
  let largest_tree_root = "";
  let max_depth = 0;

  for (const component of components) {
    const hierarchy = processComponent(component, parentToChildren, childToParent);
    hierarchies.push(hierarchy);

    if ("has_cycle" in hierarchy) {
      total_cycles++;
    } else {
      total_trees++;
      if (hierarchy.depth > max_depth) {
        max_depth = hierarchy.depth;
        largest_tree_root = hierarchy.root;
      } else if (hierarchy.depth === max_depth) {
        // Tiebreaker: lexicographically smaller string wins
        if (largest_tree_root === "" || hierarchy.root < largest_tree_root) {
          largest_tree_root = hierarchy.root;
        }
      }
    }
  }

  return {
    hierarchies,
    invalidEntries,
    duplicateEdges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root,
    },
  };
}
