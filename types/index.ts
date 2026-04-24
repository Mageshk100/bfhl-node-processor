export interface RequestBody {
  data: string[];
}

export interface HierarchyItem {
  root: string;
  tree: object;
  depth: number;
}

export interface CyclicHierarchyItem {
  root: string;
  tree: Record<string, never>;
  has_cycle: true;
}

export type Hierarchy = HierarchyItem | CyclicHierarchyItem;

export interface Summary {
  total_trees: number;
  total_cycles: number;
  largest_tree_root: string;
}

export interface ApiResponse {
  user_id: string;
  email_id: string;
  college_roll_number: string;
  hierarchies: Hierarchy[];
  invalid_entries: string[];
  duplicate_edges: string[];
  summary: Summary;
}
