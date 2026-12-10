# Graph Report - bag-oliya-vercel  (2026-12-06)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 160 nodes · 287 edges · 13 communities (9 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 12

## God Nodes (most connected - your core abstractions)
1. `next` - 22 edges
2. `getCurrentUser()` - 20 edges
3. `db` - 16 edges
4. `compilerOptions` - 16 edges
5. `serializeJson()` - 14 edges
6. `scripts` - 8 edges
7. `react` - 7 edges
8. `POST()` - 6 edges
9. `setSessionCookie()` - 6 edges
10. `POST()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `getCurrentUser()`  [EXTRACTED]
  src/app/api/lists/route.ts → src/lib/auth.ts
- `POST()` --calls--> `getCurrentUser()`  [EXTRACTED]
  src/app/api/notifications/read/route.ts → src/lib/auth.ts
- `PATCH()` --calls--> `getCurrentUser()`  [EXTRACTED]
  src/app/api/orders/[id]/advance/route.ts → src/lib/auth.ts
- `PATCH()` --calls--> `serializeJson()`  [EXTRACTED]
  src/app/api/orders/[id]/advance/route.ts → src/lib/db.ts
- `POST()` --calls--> `getCurrentUser()`  [EXTRACTED]
  src/app/api/orders/route.ts → src/lib/auth.ts

## Import Cycles
- None detected.

## Communities (13 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (33): dependencies, bcryptjs@^2.4.3, jose@^5.9.6, lucide-react@^0.469.0, next@^15.1.3, @prisma/client@^6.1.0, react-dom@^19.0.0, @supabase/supabase-js@^2.47.10 (+25 more)

### Community 1 - "Community 1"
Cohesion: 0.18
Nodes (19): next, POST(), POST(), POST(), POST(), GET(), POST(), POST() (+11 more)

### Community 2 - "Community 2"
Cohesion: 0.11
Nodes (13): react@^19.0.0, react, CartLine, CartPage(), Product, CatalogPage(), Product, LoginPage() (+5 more)

### Community 3 - "Community 3"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 4 - "Community 4"
Cohesion: 0.29
Nodes (9): PATCH(), POST(), deriveParentOrderStatus(), isValidPhPhone(), isValidPhPostal(), normalizePhone(), ORDER_TRANSITIONS, PH_MOBILE_REGEX (+1 more)

### Community 5 - "Community 5"
Cohesion: 0.44
Nodes (8): POST(), POST(), hashPassword(), setSessionCookie(), verifyPassword(), checkRateLimit(), resetRateLimit(), isValidEmail()

### Community 6 - "Community 6"
Cohesion: 0.25
Nodes (8): scripts, build, db:push, db:seed, dev, lint, start, typecheck

### Community 7 - "Community 7"
Cohesion: 0.33
Nodes (6): NEXT_STATUS, Order, OrderItem, SellerPage(), advanceItem(), loadStudio()

### Community 8 - "Community 8"
Cohesion: 0.33
Nodes (3): inter, metadata, playfair

## Knowledge Gaps
- **1 isolated node(s):** `dynamic`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 59 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Community 1` to `Community 0`, `Community 2`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 10`?**
  _High betweenness centrality (0.373) - this node is a cross-community bridge._
- **What connects `dynamic` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07254623044096728 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Community 2` to `Community 0`, `Community 7`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `Community 6` to `Community 0`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._