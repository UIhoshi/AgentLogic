---
name: diagram-flowchart-architect
description: Flowchart, system architecture, swimlane, sequence, ER, and whiteboard diagram generator supporting Draw.io (.drawio), Excalidraw (.excalidraw), and themed Mermaid. Triggered automatically when creating, syncing, or exporting diagrams, flowcharts, process maps, or visual schemas.
---

# Diagram & Flowchart Architect (`diagram-flowchart-architect`)

Focuses on **structural accuracy and rendering traps (`@hard`)** across `.drawio`, `.excalidraw`, and `Mermaid`, while keeping **palettes, grouping density, and visual styling adaptive to each domain (`@catalyst`).**

## 1. Automatic Activation & Format Choice

- **Formal / editable engineering & office deliverables** -> `.drawio` XML (optionally paired with a Mermaid preview).
- **Brainstorming / hand-drawn whiteboards / blogs** -> `.excalidraw` JSON.
- **Markdown docs / README / instant chat preview** -> validated `Mermaid` block.

---

## 2. `@hard` Guardrails (Non-Negotiable)

1. **Real-Source Grounding**: When diagramming an existing codebase or infra repo, extract actual nodes, edges, and schemas from source files (code, Terraform, K8s, SQL/Prisma, OpenAPI, Protobuf, Actions)—never invent component names. Preserve manual coordinates when syncing an existing `.drawio` file.
2. **Mermaid Syntax Traps**:
   - Use only supported diagram types (`flowchart TD/LR`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta`).
   - **Quote any node label containing parentheses, brackets, colons, or slashes** (e.g., `A["Auth Gateway (JWT / OAuth2)"]`). Avoid raw HTML tags inside labels.
3. **`.drawio` / `.excalidraw` Zero-Overlap Routing**:
   - Use grid-snapped explicit coordinates with clean gaps, orthogonal edge routing (`edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;`) and explicit `exitX/exitY` / `entryX/entryY` ports so arrows never cut across text boxes.
   - Verify zero overlapping bounding boxes, zero orphan edges, and sufficient width for CJK/English labels; bind text elements (`containerId`) properly in `.excalidraw`.

---

## 3. `@catalyst` Visual Freedom

- Choose color palettes, container grouping, cloud/vendor stencils (`mxgraph.aws4.*`, `mxgraph.kubernetes.*`, etc.), or transit/tube-map styling to fit the subject clearly—no hardcoded 5-color or fixed node-count limits. Split giant graphs into an overview + sub-flows whenever readability benefits.
