# BFHL Node Processor

A full-stack web application built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS** that processes an array of hierarchical node edge strings (e.g., `A->B`). It builds directed graphs, resolves components, handles multi-parent conflicts, detects cycles, and serializes the hierarchy into an intuitive JSON structure. 

This project also includes a responsive, dark-themed frontend to seamlessly interact with the API and visualize the node hierarchies as interactive trees.

## 🚀 Features

- **Robust Data Parsing:** Trims whitespace, validates structure using strict Regex (`/^[A-Z]->[A-Z]$/`), and automatically filters out invalid inputs or self-loops (e.g., `A->A`).
- **Edge Deduplication:** Automatically detects and filters duplicate edges, returning exactly one instance of each repeated edge.
- **Advanced Graph Algorithms:**
  - **Component Grouping:** Utilizes Breadth-First Search (BFS) to isolate disconnected graphs.
  - **Cycle Detection:** Utilizes Depth-First Search (DFS) with a recursion stack to identify cycles.
- **Tree Serialization:** Recursively transforms valid connected acyclic components into nested JSON tree objects, calculating the depth of the longest path.
- **Frontend Visualization:** Includes a beautifully styled Single-Page Application (SPA) using Tailwind CSS with dedicated sections to visualize parsed trees, invalid edges, duplicate edges, and processing summaries.

## 🛠️ Technology Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS (Dark Mode Design System)
- **Deployment Target:** Vercel

## ⚙️ Algorithms and Business Rules

1. **Multi-Parent Resolution:** In directed acyclic trees, a node can have only one parent. If an edge introduces a second parent for an existing child, the system *silently discards* the subsequent edge.
2. **Cycle Prioritization:** If a pure cycle is found (e.g., `X->Y`, `Y->Z`, `Z->X`), the lexicographically smallest node acts as the root, and the hierarchy returns `{ "has_cycle": true }` instead of building a tree.
3. **Lexicographical Tiebreaking:** If multiple independent trees share the same max depth, the tree with the lexicographically smaller root string is marked as the "Largest Tree Root" in the summary.

## 📂 API Reference

### `POST /bfhl` and `POST /api/bfhl`

Accepts an array of edge strings and processes the graph.

**Request Body:**
```json
{
  "data": ["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X", "1->2"]
}
```

**Response Body:**
```json
{
  "user_id": "magesh_16052005",
  "email_id": "mk9315@srmist.edu.in",
  "college_roll_number": "RA2311003020361",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "A": {
          "B": {
            "D": {}
          },
          "C": {}
        }
      },
      "depth": 3
    },
    {
      "root": "X",
      "tree": {},
      "has_cycle": true
    }
  ],
  "invalid_entries": ["1->2"],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 1,
    "largest_tree_root": "A"
  }
}
```

## 💻 Running Locally

1. Ensure you have Node.js (v18+) installed.
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser to interact with the frontend UI.

## 🌐 Deployment

This application is fully optimized for **Vercel**.
It can be deployed via the Vercel CLI:
```bash
npx vercel --prod
```
The Next.js App Router API routes inherently support Serverless execution on Vercel Edge/Node environments, ensuring low latency.
