# OpenCode — Complete Project Task Specification for AI Agents

Below is a comprehensive, production-grade task document you can feed directly to your LLMs and AI agents. It's structured to be modular, unambiguous, and scalable.

---

## 0. Project Identity

```
Project Name    : OpenCode
Type            : AI-Native Terminal & Code Assistant (Browser-Based)
Design Language : Dark terminal aesthetic, Tailwind CSS v3.4+
Animation       : Framer Motion v11+
Protocol        : Model Context Protocol (MCP) Server Integration
Runtime         : Single HTML file, zero build steps, CDN-only
```

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    OpenCode Shell                        │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  Title Bar   │  │  Sidebar     │  │  Tab System   │  │
│  │  (draggable) │  │  (sessions,  │  │  (+terminal,  │  │
│  │              │  │   files,     │  │   editor,     │  │
│  │              │  │   mcp tools) │  │   preview)    │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
│                                                         │
│  ┌─────────────────────────────────────────────────────┐│
│  │                 Main Content Area                   ││
│  │                                                     ││
│  │  ┌─────────────────────┐ ┌────────────────────────┐ ││
│  │  │   Terminal Pane     │ │   AI Assistant Pane    │ ││
│  │  │   (xterm-like)      │ │   (chat + inline)      │ ││
│  │  │                     │ │                        │ ││
│  │  │                     │ │                        │ ││
│  │  └─────────────────────┘ └────────────────────────┘ ││
│  └─────────────────────────────────────────────────────┘│
│                                                         │
│  ┌─────────────────────────────────────────────────────┐│
│  │              Command Input Bar                      ││
│  │  [> ] Type a command or ask AI anything...    [▶]   ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

### Layer Stack

| Layer                 | Responsibility                           | Tech                                       |
| --------------------- | ---------------------------------------- | ------------------------------------------ |
| **UI Shell**          | Layout, panels, tabs, sidebar            | Tailwind CSS                               |
| **Animation**         | Transitions, micro-interactions, reveals | Framer Motion                              |
| **Terminal Emulator** | Command rendering, ANSI parsing, cursor  | Custom (DOM-based, no xterm.js dependency) |
| **AI Engine**         | Message routing, streaming, context      | Simulated LLM interface (pluggable)        |
| **MCP Client**        | Tool discovery, execution, result piping | Custom MCP protocol implementation         |
| **State Manager**     | Central store, reactive updates          | Pub/Sub pattern                            |
| **File System**       | Virtual FS for demo, real FS via MCP     | In-memory Map + IndexedDB fallback         |

---

## 2. MCP Server Integration — Detailed Specification

### What is MCP?

The Model Context Protocol (MCP) is an open standard that enables AI models to securely interact with external tools, files, and data sources through a standardized client-server architecture.

### MCP Architecture in OpenCode

```
┌──────────────┐     JSON-RPC 2.0     ┌──────────────┐
│   OpenCode   │ ◄──────────────────► │  MCP Server  │
│  (MCP Client)│    over WebSocket    │  (Provider)   │
└──────────────┘                       └──────────────┘
       │                                      │
       │         Tool Registry                │
       │  ┌──────────────────────────┐       │
       │  │ file_read    │ file_write │       │
       │  │ shell_exec   │ search     │       │
       │  │ git_status   │ git_diff   │       │
       │  │ web_fetch    │ db_query   │       │
       │  └──────────────────────────┘       │
       │                                      │
       ▼                                      ▼
  Tool Execution                       Resource Access
  Result Rendering                     Prompt Enrichment
```

### MCP Client Implementation Tasks

```javascript
// =============================================
// TASK: Implement MCPClient class
// =============================================
// Must support:
// 1. initialize()         - handshake with server
// 2. listTools()          - discover available tools
// 3. callTool(name, args) - execute a tool
// 4. listResources()      - discover resources
// 5. readResource(uri)    - read a resource
// 6. onNotification(cb)   - handle server push
// 7. disconnect()         - clean teardown
//
// Protocol: JSON-RPC 2.0 over WebSocket
// Transport fallback: SSE (Server-Sent Events) for read-only
//
// Error handling MUST cover:
//   - Connection timeout (30s)
//   - Server not responding (retry 3x with exponential backoff)
//   - Invalid response (malformed JSON-RPC)
//   - Tool execution failure (capture stderr)
//   - Permission denied (surface to user with retry option)

class MCPClient {
  // Implementation required — see Section 8 for full spec
}
```

### MCP Server Config Format

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-filesystem", "/path/to/project"],
      "transport": "stdio",
      "allowedTools": [
        "file_read",
        "file_write",
        "directory_list",
        "search_files"
      ],
      "env": {
        "NODE_ENV": "production"
      }
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-github"],
      "transport": "stdio",
      "allowedTools": ["create_issue", "search_repos", "read_file"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}"
      }
    },
    "web-search": {
      "url": "http://localhost:8765/mcp",
      "transport": "sse",
      "allowedTools": ["web_search", "fetch_url"]
    },
    "database": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-sqlite", "./data.db"],
      "transport": "stdio",
      "allowedTools": ["query", "list_tables", "describe_table"]
    }
  }
}
```

### MCP Tool Execution Flow

```
User Input
    │
    ▼
┌─────────────────┐
│ Parse Intent    │──► Is this a tool call?
│ (AI or manual)  │
└────────┬────────┘
         │ Yes
         ▼
┌─────────────────┐
│ Validate Tool   │──► Tool in allowlist?
│ Name & Args     │──► Args match schema?
└────────┬────────┘
         │ Valid
         ▼
┌─────────────────┐
│ Show Execution  │    ┌──────────────────┐
│ Indicator       │───►│ Spinner + label  │
│ (animated)      │    │ "Reading file…"  │
└────────┬────────┘    └──────────────────┘
         │
         ▼
┌─────────────────┐
│ Send to MCP     │    JSON-RPC Request:
│ Server          │    { method: "tools/call",
└────────┬────────┘      params: { name, arguments } }
         │
         ▼
┌─────────────────┐
│ Stream Result   │──► Incremental render
│ Back to UI      │    (text, images, tables)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Store in        │──► Append to session history
│ Session Context │──► Update token count
└─────────────────┘
```

### MCP Tool Card UI (Required Component)

```
┌──────────────────────────────────────────────────────────┐
│ 🔧 file_read                                    ✅ Done  │
├──────────────────────────────────────────────────────────┤
│ Path: src/components/Header.tsx                          │
│ Lines: 1-45                                              │
├──────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────┐ │
│ │ 1  │ import React from 'react';                      │ │
│ │ 2  │ import { motion } from 'framer-motion';         │ │
│ │ 3  │                                                  │ │
│ │ 4  │ export function Header({ title }) {              │ │
│ │ 5  │   return (                                       │ │
│ │ ...│                                                  │ │
│ └──────────────────────────────────────────────────────┘ │
│                                            [Copy] [Open] │
└──────────────────────────────────────────────────────────┘
```

---

## 3. Design System — Non-Negotiable Rules

### Color Palette

```css
:root {
  /* === BACKGROUND LAYERS === */
  --bg-base: #0a0a0f; /* Deepest layer */
  --bg-surface: #12121a; /* Panels, cards */
  --bg-elevated: #1a1a26; /* Popovers, dropdowns */
  --bg-overlay: #22222e; /* Hover states, active items */

  /* === FOREGROUND === */
  --fg-primary: #e4e4e7; /* Main text */
  --fg-secondary: #a1a1aa; /* Muted text */
  --fg-tertiary: #71717a; /* Disabled, placeholders */
  --fg-inverse: #0a0a0f; /* Text on accent */

  /* === ACCENT (Electric Amber) === */
  --accent: #f59e0b; /* Primary actions */
  --accent-hover: #fbbf24;
  --accent-muted: rgba(245, 158, 11, 0.15);
  --accent-glow: rgba(245, 158, 11, 0.3);

  /* === SEMANTIC === */
  --success: #22c55e;
  --error: #ef4444;
  --warning: #f59e0b;
  --info: #06b6d4;

  /* === TERMINAL COLORS === */
  --term-green: #4ade80;
  --term-cyan: #22d3ee;
  --term-red: #f87171;
  --term-yellow: #fbbf24;
  --term-blue: #60a5fa;
  --term-magenta: #c084fc;
  --term-white: #e4e4e7;
  --term-dim: #52525b;

  /* === BORDERS === */
  --border: rgba(255, 255, 255, 0.06);
  --border-active: rgba(245, 158, 11, 0.4);

  /* === EFFECTS === */
  --glow-sm: 0 0 10px rgba(245, 158, 11, 0.2);
  --glow-md: 0 0 20px rgba(245, 158, 11, 0.15);
  --glow-lg: 0 0 40px rgba(245, 158, 11, 0.1);
  --shadow-lg: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}
```

### Typography Scale

```css
/* All via Tailwind classes — NEVER use custom font-size */
font-mono   → "JetBrains Mono", "Fira Code", monospace
font-sans   → "Inter", system-ui, sans-serif

text-xs     → 0.75rem    → Labels, badges, timestamps
text-sm     → 0.875rem   → Sidebar items, terminal text
text-base   → 1rem       → Body text, chat messages
text-lg     → 1.125rem   → Section headers
text-xl     → 1.25rem    → Panel titles
text-2xl    → 1.5rem     → Page title
text-3xl    → 1.875rem   → Hero / splash
```

### Spacing & Sizing

```
Terminal line-height:    leading-6 (1.5rem)
Panel gap:               gap-1 (0.25rem) for tabs, gap-4 for sections
Sidebar width:           w-64 (16rem) — collapsible to w-12
Input bar height:        h-12
Title bar height:        h-10
Scrollbar width:         w-1.5
Border radius:           rounded-lg (panels), rounded-md (inputs), rounded-full (badges)
```

### Tailwind Custom Config (embed in HTML)

```html
<script>
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          base: "#0a0a0f",
          surface: "#12121a",
          elevated: "#1a1a26",
          overlay: "#22222e",
          accent: "#f59e0b",
          "accent-hover": "#fbbf24",
        },
        fontFamily: {
          mono: ['"JetBrains Mono"', '"Fira Code"', "monospace"],
          sans: ['"Inter"', "system-ui", "sans-serif"],
        },
        animation: {
          "pulse-glow": "pulseGlow 2s ease-in-out infinite",
          "cursor-blink": "cursorBlink 1s step-end infinite",
          "slide-in-right": "slideInRight 0.3s ease-out",
          "slide-in-up": "slideInUp 0.3s ease-out",
          "fade-in": "fadeIn 0.2s ease-out",
          typing: "typing 0.8s ease-in-out",
        },
        keyframes: {
          pulseGlow: {
            "0%, 100%": { boxShadow: "0 0 10px rgba(245,158,11,0.2)" },
            "50%": { boxShadow: "0 0 25px rgba(245,158,11,0.4)" },
          },
          cursorBlink: {
            "0%, 100%": { opacity: "1" },
            "50%": { opacity: "0" },
          },
          slideInRight: {
            "0%": { transform: "translateX(20px)", opacity: "0" },
            "100%": { transform: "translateX(0)", opacity: "1" },
          },
          slideInUp: {
            "0%": { transform: "translateY(10px)", opacity: "0" },
            "100%": { transform: "translateY(0)", opacity: "1" },
          },
          fadeIn: {
            "0%": { opacity: "0" },
            "100%": { opacity: "1" },
          },
          typing: {
            "0%": { width: "0" },
            "100%": { width: "100%" },
          },
        },
      },
    },
  };
</script>
```

---

## 4. Component Inventory — Build These Exactly

### 4.1 Title Bar

```
Requirements:
- Height: h-10, bg-surface, border-b border-[rgba(255,255,255,0.06)]
- Left: App icon (SVG terminal icon, accent colored) + "OpenCode" text
- Center: Empty (or tab bar if tabs exist)
- Right: MCP status indicator (dot + label), settings gear, minimize/maximize/close buttons
- Framer Motion: Subtle backdrop-blur on focus, window-controls on hover scale
- Draggable region (CSS: -webkit-app-region: drag)
```

### 4.2 Sidebar

```
Requirements:
- Width: w-64, collapsible to w-12 (icon-only mode)
- Background: bg-surface with subtle left border glow
- Sections (top to bottom):
  1. New Session button (accent outlined)
  2. Session list (scrollable, max-h-[40vh])
     - Each item: icon + title + timestamp
     - Active: bg-accent-muted, border-l-2 border-accent
     - Hover: bg-overlay transition-colors
  3. Divider
  4. MCP Servers panel
     - Server name + status dot (green=connected, red=error, gray=disconnected)
     - Click to expand: shows available tools
     - Each tool: icon + name, click to see description tooltip
  5. Files panel (populated by MCP filesystem tool)
     - Tree view with indent guides
     - File icons by extension (JS=yellow, TS=blue, CSS=cyan, HTML=orange, MD=green)
- Framer Motion:
  - Collapse/expand: layout animation, width spring transition
  - Items: staggerChildren: 0.03 on mount
  - Tool items: whileHover={{ x: 4 }}
```

### 4.3 Tab System

```
Requirements:
- Horizontal tab bar below title bar
- Each tab: icon + label + close button (x, appears on hover)
- Active tab: bg-base, border-b-2 border-accent
- Inactive: bg-surface/50, hover:bg-overlay
- Tab types: "terminal", "editor", "preview", "settings"
- "+" button at end to add new tab
- Drag to reorder (implement basic drag)
- Middle-click to close
- Framer Motion:
  - New tab: animate from width 0 with spring
  - Close: animate to width 0 then remove
  - Active indicator: layoutId="tab-indicator" for smooth sliding underline
```

### 4.4 Terminal Pane

```
Requirements:
- Full monospace, font-mono text-sm
- Background: bg-base
- Line numbers optional (toggle in settings)
- Command prompt: green "❯" (or custom) + blinking cursor
- Output lines: color-coded by type
  - stdout: fg-primary
  - stderr: term-red
  - system: term-dim italic
  - success: term-green prefix "✓"
  - error: term-red prefix "✗"
  - info: term-cyan prefix "ℹ"
- ANSI escape code parser (basic subset: colors, bold, italic, underline)
- Auto-scroll to bottom (pause on scroll-up, resume on scroll-to-bottom)
- Input history: up/down arrows to cycle
- Ctrl+C to cancel current command
- Framer Motion:
  - Each new line: initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
  - Batch render: use staggerChildren for rapid output
  - Cursor: animate-pulse (or custom cursor-blink)
```

### 4.5 AI Assistant Pane

```
Requirements:
- Split from terminal or side-by-side (user toggle)
- Chat-style message bubbles
- User messages: right-aligned, bg-elevated, rounded-xl rounded-br-sm
- AI messages: left-aligned, bg-surface, rounded-xl rounded-bl-sm, border border-[rgba(255,255,255,0.06)]
- AI message features:
  - Markdown rendering (bold, italic, code blocks, lists, links)
  - Code blocks: syntax-highlighted, with "Copy" button and language label
  - Inline tool calls: rendered as compact cards (see MCP Tool Card above)
  - Streaming: text appears character by character with cursor
  - "Thinking" indicator: three bouncing dots animation
- Framer Motion:
  - Messages: initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", damping: 20 }}
  - Streaming cursor: animate-pulse inline-block w-0.5 h-4 bg-accent
  - Tool cards: AnimatePresence with exit={{ opacity: 0, height: 0 }}
```

### 4.6 Command Input Bar

```
Requirements:
- Fixed at bottom, full width, h-14
- Background: bg-surface/95 backdrop-blur-xl
- Border-top: border-[rgba(255,255,255,0.06)]
- Left: mode indicator (">" terminal, "@" AI, "🔧" tool)
- Input: flex-1, bg-transparent, text-fg-primary, placeholder-fg-tertiary
- Right: send button (accent bg, arrow icon), disabled when empty
- Slash command menu ("/" triggers dropdown):
  - /help     → Show available commands
  - /clear    → Clear terminal
  - /mcp      → Show MCP server status
  - /session  → Manage sessions
  - /theme    → Toggle theme variant
  - /tool     → Direct tool execution
- Framer Motion:
  - Slash menu: initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
  - Send button: whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
  - Mode indicator: rotate animation on mode switch
```

### 4.7 MCP Server Manager (Settings Panel)

```
Requirements:
- Accessible via sidebar or /mcp command
- Lists all configured servers with status
- Each server card shows:
  - Name, transport type badge (stdio/sse), status dot
  - Connected tool count
  - "Connect" / "Disconnect" / "Restart" buttons
  - Expandable: shows each tool with name + description
- Add new server: form with fields for name, command, args, transport, env vars
- Remove server: confirm modal (not alert!)
- Framer Motion:
  - Server cards: layout animation on add/remove
  - Status dot: animate={{ scale: [1, 1.3, 1] }} on status change
  - Expand/collapse: AnimatePresence with height animation
```

### 4.8 Status Bar

```
Requirements:
- Height: h-6, bg-surface, border-t border-[rgba(255,255,255,0.06)]
- Left sections: current mode, line:col (if editor), encoding
- Right sections: MCP connection count, token usage estimate, latency
- All text: text-xs text-fg-tertiary
- Hover on any section: tooltip with detail
- Framer Motion: tooltip fade-in/out
```

---

## 5. Animation Specification — Framer Motion

### Global Animation Presets

```javascript
// Use these EXACTLY — no ad-hoc animation values scattered in JSX
const presets = {
  // Element appears from nothing
  appear: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { type: "spring", damping: 25, stiffness: 300 },
  },

  // Slide in from right (messages, list items)
  slideRight: {
    initial: { opacity: 0, x: 16 },
    animate: { opacity: 1, x: 0 },
    transition: { type: "spring", damping: 20, stiffness: 250 },
  },

  // Scale in (modals, popovers)
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { type: "spring", damping: 25, stiffness: 400 },
  },

  // Layout animation (reordering, resizing)
  layout: {
    layout: true,
    transition: { type: "spring", damping: 25, stiffness: 300 },
  },

  // Stagger container
  stagger: {
    animate: { transition: { staggerChildren: 0.04 } },
  },

  // Interactive button
  button: {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { type: "spring", damping: 20, stiffness: 400 },
  },

  // Glow pulse (MCP active, recording, etc.)
  glowPulse: {
    animate: {
      boxShadow: [
        "0 0 10px rgba(245,158,11,0.2)",
        "0 0 25px rgba(245,158,11,0.4)",
        "0 0 10px rgba(245,158,11,0.2)",
      ],
    },
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },

  // Typing cursor
  cursor: {
    animate: { opacity: [1, 1, 0, 0] },
    transition: { duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] },
  },

  // Slide panel (sidebar collapse)
  panelSlide: {
    animate: { width: "auto" },
    transition: { type: "spring", damping: 30, stiffness: 300 },
  },

  // Toast notification
  toast: {
    initial: { opacity: 0, y: -20, x: "-50%" },
    animate: { opacity: 1, y: 0, x: "-50%" },
    exit: { opacity: 0, y: -20, x: "-50%" },
    transition: { type: "spring", damping: 20, stiffness: 300 },
  },
};
```

### Reduced Motion Support (REQUIRED)

```javascript
// MUST respect this at the APP LEVEL
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Wrap all motion components:
<motion.div
    {...(prefersReducedMotion ? {} : presets.appear)}
>
```

---

## 6. State Management Architecture

```javascript
// =============================================
// TASK: Implement OpenCodeStore
// =============================================
// Pattern: Single source of truth, pub/sub reactive
// NO external state library — pure JavaScript

class OpenCodeStore {
  constructor() {
    this.state = {
      // App
      app: {
        activeTab: "terminal-0",
        sidebarOpen: true,
        sidebarWidth: 256, // px, for resize
        theme: "dark", // 'dark' | 'darker' | 'light' (future)
        panelLayout: "split", // 'split' | 'tabs' | 'terminal-only' | 'ai-only'
        commandHistory: [],
        historyIndex: -1,
      },

      // Sessions
      sessions: {
        activeId: null,
        list: [
          // { id, title, createdAt, messages[], tokens, mcpCalls[] }
        ],
      },

      // Tabs
      tabs: {
        list: [
          // { id, type: 'terminal'|'editor'|'preview'|'settings', title, closable, data }
        ],
        order: [],
      },

      // MCP
      mcp: {
        servers: {
          // { id, name, status: 'connected'|'disconnected'|'error'|'connecting',
          //   transport, tools[], error?, config }
        },
        activeCalls: [],
        toolResults: {},
      },

      // Terminal
      terminal: {
        lines: [], // { id, type, content, timestamp }
        cursorPos: { line: 0, col: 0 },
        scrollLocked: false,
      },

      // UI
      ui: {
        slashMenuOpen: false,
        slashMenuFilter: "",
        modalOpen: null, // null | 'settings' | 'mcp-add' | 'confirm'
        modalData: {},
        toasts: [],
        tooltips: {},
      },
    };

    this.listeners = new Map(); // path -> Set<callback>
    this.middlewares = []; // (action, nextState) => nextState
  }

  // Core API
  getState(path) {
    /* deep get */
  }
  setState(path, value) {
    /* deep set + notify */
  }
  subscribe(path, callback) {
    /* return unsubscribe fn */
  }
  addMiddleware(fn) {
    /* intercept all state changes */
  }

  // Convenience
  dispatch(action) {
    /* { type, payload } — action pattern for complex updates */
  }
  select(path) {
    /* returns computed value + auto-update */
  }
}
```

### State Flow Rules

```
1. ALL UI reads from store.getState()
2. ALL mutations go through store.setState() or store.dispatch()
3. Components subscribe to specific paths, NOT the whole state
4. MCP events update store → store notifies → UI re-renders
5. No direct DOM manipulation for state-driven UI
6. Terminal output is the ONLY exception (high-frequency append)
```

---

## 7. Terminal Implementation Specification

### Virtual Terminal Engine

```javascript
// =============================================
// TASK: Implement TerminalEngine
// =============================================

class TerminalEngine {
  // Buffer management
  maxLines = 10000; // Roll over after this
  scrollbackBuffer = []; // Lines scrolled past
  activeBuffer = []; // Visible lines

  // ANSI Parser (required subset)
  // \x1b[0m   → reset
  // \x1b[1m   → bold
  // \x1b[3m   → italic
  // \x1b[4m   → underline
  // \x1b[30-37m → foreground color
  // \x1b[90-97m → bright foreground
  // \x1b[38;5;Nm → 256-color
  // \x1b[2J   → clear screen
  // \x1b[H   → cursor home
  // \x1b[?25h/l → show/hide cursor
  // \x1b[A/B/C/D → cursor movement

  parseANSI(raw) {
    // Return array of { text, style: { bold, italic, underline, color } }
  }

  // Built-in commands (no MCP needed)
  commands = {
    help: () => this.showHelp(),
    clear: () => this.clearScreen(),
    history: () => this.showHistory(),
    echo: (args) => args.join(" "),
    date: () => new Date().toISOString(),
    whoami: () => "opencode-user",
    pwd: () => "/home/opencode",
    ls: (args) => this.virtualFS.list(args[0] || "."),
    cat: (args) => this.virtualFS.read(args[0]),
    cd: (args) => this.virtualFS.cd(args[0]),
    mcp: (args) => this.mcpCommand(args),
    theme: (args) => this.setTheme(args[0]),
    session: (args) => this.sessionCommand(args),
  };

  // MCP passthrough
  // Any command starting with "mcp:" routes to MCP tool
  // Example: "mcp:file_read src/App.tsx"
  async executeMCPCommand(input) {
    const [toolName, ...args] = input.slice(4).split(" ");
    // Call MCPClient.callTool(toolName, { path: args.join(' ') })
  }
}
```

### Virtual File System (Demo Data)

```javascript
const DEMO_FILESYSTEM = {
  "/home/opencode": {
    type: "directory",
    children: {
      "README.md": {
        type: "file",
        content: "# OpenCode\n\nAI-native terminal for the browser.",
        language: "markdown",
      },
      src: {
        type: "directory",
        children: {
          "index.html": {
            type: "file",
            content: "<!DOCTYPE html>...",
            language: "html",
          },
          "app.ts": {
            type: "file",
            content: 'import { Terminal } from "./terminal";\n...',
            language: "typescript",
          },
          "terminal.ts": {
            type: "file",
            content: "export class Terminal {\n  // ...\n}",
            language: "typescript",
          },
          "styles.css": {
            type: "file",
            content: ":root {\n  --bg: #0a0a0f;\n}",
            language: "css",
          },
        },
      },
      "package.json": {
        type: "file",
        content: '{\n  "name": "opencode",\n  "version": "1.0.0"\n}',
        language: "json",
      },
    },
  },
};
```

---

## 8. MCP Client — Full Implementation Spec

```javascript
// =============================================
// TASK: Implement this EXACT class
// =============================================

class MCPClient {
  #connections = new Map(); // serverId → { ws, status, pending }
  #requestId = 0;
  #listeners = new Map(); // event → Set<callback>

  /**
   * Initialize connection to an MCP server
   * @param {string} serverId - Unique identifier
   * @param {object} config - Server config (from mcpServers JSON)
   * @returns {Promise<{ protocolVersion, capabilities, serverInfo }>}
   */
  async connect(serverId, config) {
    // 1. Create transport (WebSocket or SSE)
    // 2. Send initialize request
    // 3. Receive initialize response
    // 4. Send initialized notification
    // 5. Update status to 'connected'
    // 6. Auto-discover tools via listTools()
    // 7. Emit 'connected' event
    //
    // MUST handle:
    // - Connection timeout (30s) → reject with clear error
    // - Wrong protocol version → warn and attempt compatible mode
    // - Server sends error → store error, status = 'error'
  }

  /**
   * List all available tools from a server
   * @param {string} serverId
   * @returns {Promise<Tool[]>} where Tool = { name, description, inputSchema }
   */
  async listTools(serverId) {
    // Send: { method: "tools/list", params: {} }
    // Parse: { tools: [...] }
    // Cache result in this.#connections.get(serverId).tools
  }

  /**
   * Execute a tool on a server
   * @param {string} serverId
   * @param {string} toolName
   * @param {object} arguments - Tool input matching inputSchema
   * @returns {Promise<{ content: [{ type, text, data }], isError }>}
   */
  async callTool(serverId, toolName, arguments) {
    // 1. Validate tool exists in allowlist
    // 2. Validate arguments against inputSchema (basic JSON Schema validation)
    // 3. Send: { method: "tools/call", params: { name: toolName, arguments } }
    // 4. Stream progress via 'tool-progress' events
    // 5. Return result or throw with structured error
    //
    // Progress events format:
    //   { type: 'tool-progress', serverId, toolName, stage: 'executing'|'streaming'|'done', data? }
  }

  /**
   * List available resources
   */
  async listResources(serverId) {
    // Send: { method: "resources/list" }
  }

  /**
   * Read a specific resource
   */
  async readResource(serverId, uri) {
    // Send: { method: "resources/read", params: { uri } }
  }

  /**
   * Send a raw JSON-RPC request
   * @private
   */
  #sendRequest(serverId, method, params = {}) {
    const id = ++this.#requestId;
    const message = {
      jsonrpc: "2.0",
      id,
      method,
      params,
    };
    // Return promise that resolves when response with matching id arrives
    // Timeout: 60s for tool calls, 30s for metadata
  }

  /**
   * Send a JSON-RPC notification (no id, no response expected)
   * @private
   */
  #sendNotification(serverId, method, params = {}) {
    const message = {
      jsonrpc: "2.0",
      method,
      params,
    };
  }

  /**
   * Handle incoming message from server
   * @private
   */
  #handleMessage(serverId, rawMessage) {
    // 1. Parse JSON (catch malformed)
    // 2. If has 'id' → resolve/reject pending request
    // 3. If no 'id' → it's a notification, emit to listeners
    // 4. Handle special notifications:
    //    - "tools/tools_list_changed" → auto-refresh tools
    //    - "resources/resources_list_changed" → auto-refresh resources
    //    - "progress" → update tool progress
  }

  /**
   * Event system
   */
  on(event, callback) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(callback);
    return () => this.#listeners.get(event).delete(callback);
  }

  emit(event, data) {
    this.#listeners.get(event)?.forEach((cb) => {
      try {
        cb(data);
      } catch (e) {
        console.error(`MCP event handler error [${event}]:`, e);
      }
    });
  }

  /**
   * Disconnect from a server
   */
  async disconnect(serverId) {
    // 1. Send closing message if protocol supports
    // 2. Close WebSocket
    // 3. Reject all pending requests for this server
    // 4. Clear cached tools
    // 5. Emit 'disconnected'
  }

  /**
   * Disconnect all servers
   */
  async disconnectAll() {
    for (const serverId of this.#connections.keys()) {
      await this.disconnect(serverId);
    }
  }

  /**
   * Get connection status
   */
  getStatus(serverId) {
    return this.#connections.get(serverId)?.status || "disconnected";
  }

  /**
   * Get all tools across all connected servers
   */
  getAllTools() {
    const tools = [];
    for (const [serverId, conn] of this.#connections) {
      if (conn.status === "connected" && conn.tools) {
        tools.push(...conn.tools.map((t) => ({ ...t, serverId })));
      }
    }
    return tools;
  }
}
```

### MCP JSON-RPC Message Schema Reference

```javascript
// === CLIENT → SERVER ===

// Initialize
{ "jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": { "roots": { "listChanged": true } },
    "clientInfo": { "name": "OpenCode", "version": "1.0.0" }
}}

// Initialized notification
{ "jsonrpc": "2.0", "method": "notifications/initialized" }

// List tools
{ "jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {} }

// Call tool
{ "jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {
    "name": "file_read",
    "arguments": { "path": "/src/app.tsx" }
}}

// List resources
{ "jsonrpc": "2.0", "id": 4, "method": "resources/list", "params": {} }

// Read resource
{ "jsonrpc": "2.0", "id": 5, "method": "resources/read", "params": {
    "uri": "file:///src/app.tsx"
}}

// === SERVER → CLIENT ===

// Initialize response
{ "jsonrpc": "2.0", "id": 1, "result": {
    "protocolVersion": "2024-11-05",
    "capabilities": { "tools": { "listChanged": true }, "resources": {} },
    "serverInfo": { "name": "filesystem", "version": "1.0.0" }
}}

// Tools list response
{ "jsonrpc": "2.0", "id": 2, "result": {
    "tools": [
        {
            "name": "file_read",
            "description": "Read the contents of a file",
            "inputSchema": {
                "type": "object",
                "properties": { "path": { "type": "string", "description": "File path" } },
                "required": ["path"]
            }
        }
    ]
}}

// Tool call response
{ "jsonrpc": "2.0", "id": 3, "result": {
    "content": [
        { "type": "text", "text": "import React from 'react';\n..." }
    ]
}}

// Error response
{ "jsonrpc": "2.0", "id": 3, "error": {
    "code": -32602,
    "message": "Invalid params",
    "data": { "details": "Missing required property: path" }
}}

// Server notification
{ "jsonrpc": "2.0", "method": "notifications/tools/list_changed" }

// Progress notification
{ "jsonrpc": "2.0", "method": "notifications/progress", "params": {
    "progressToken": 3,
    "progress": 50,
    "total": 100,
    "message": "Reading file..."
}}
```

---

## 9. Simulated AI Responses (No API Key Needed)

```javascript
// =============================================
// TASK: Implement SimulatedAI
// =============================================
// Since this runs in-browser with no API keys,
// create a convincing simulated AI that:
// 1. Recognizes common intents
// 2. Uses MCP tools when relevant
// 3. Streams responses character by character
// 4. Has typing delay proportional to response length

class SimulatedAI {
  // Intent patterns and responses
  responses = {
    greeting: {
      patterns: [/^(hi|hello|hey|greetings)/i],
      reply: `Hey! I'm OpenCode's assistant. I can help you with:

• **File operations** — "read the README", "show me app.tsx"
• **Code questions** — "how does the terminal work?"
• **MCP tools** — "list available tools", "search for TODO comments"
• **System tasks** — "clear terminal", "new session"

What would you like to do?`,
    },

    fileRead: {
      patterns: [/(read|show|open|cat|display)\s+(the\s+)?(.+)/i],
      handler: async (match, mcpClient) => {
        const fileName = match[3];
        // Attempt MCP file_read, fallback to virtual FS
        return {
          type: "tool_call",
          tool: "file_read",
          args: { path: fileName },
        };
      },
    },

    listTools: {
      patterns: [/(list|show|what)\s+(tools|mcp|capabilities)/i],
      handler: async (match, mcpClient) => {
        const tools = mcpClient.getAllTools();
        if (tools.length === 0) {
          return `No MCP tools are currently connected. Go to **Settings → MCP Servers** to connect a server.`;
        }
        return (
          `**Available Tools (${tools.length}):**\n\n` +
          tools
            .map(
              (t) => `• **${t.name}** — ${t.description} \`[${t.serverId}]\``,
            )
            .join("\n")
        );
      },
    },

    help: {
      patterns: [/^help$/i],
      reply: `# OpenCode Help

## Commands
| Command | Description |
|---------|-------------|
| \`/help\` | Show this help |
| \`/clear\` | Clear terminal |
| \`/mcp\` | MCP server status |
| \`/session\` | Manage sessions |
| \`/theme\` | Change theme |

## AI Capabilities
Ask me in natural language to:
- Read, write, or search files
- Execute MCP tools
- Explain code
- Manage your workspace

## MCP Integration
Connect MCP servers in Settings to unlock:
- File system access
- Git operations
- Web search
- Database queries
- Custom tools`,
    },

    explain: {
      patterns: [/(explain|how does|what is|describe)\s+(.+)/i],
      reply: `Great question! Let me look into that for you. In the full version, I'd analyze the relevant code and provide a detailed explanation with references to specific files and line numbers.`,
    },

    fallback: {
      reply: `I understand you're asking about "{input}". In the demo mode, I have limited capabilities. Connect an MCP server to unlock full AI-assisted workflows.

**Try these instead:**
- "help" — See all commands
- "list tools" — Show MCP capabilities  
- "read README.md" — Read a file
- "/mcp" — Check server status`,
    },
  };

  async generateResponse(input, mcpClient, onToken) {
    // 1. Match intent
    // 2. If handler → execute and stream result
    // 3. If static reply → stream character by character
    // 4. Fallback → stream fallback template
    //
    // Streaming: call onToken(textChunk) every 10-30ms
    // Simulate "thinking" delay: 500-1500ms before first token
  }
}
```

---

## 10. Keyboard Shortcuts

```
Ctrl+L          → Clear terminal
Ctrl+K          → Open command palette (future)
Ctrl+B          → Toggle sidebar
Ctrl+Shift+T    → New terminal tab
Ctrl+W          → Close current tab
Ctrl+Tab        → Next tab
Ctrl+Shift+Tab  → Previous tab
Ctrl+1/2/3      → Switch to tab 1/2/3
Up/Down         → Command history (in input)
Ctrl+C          → Cancel current operation
Ctrl+Shift+M    → Toggle MCP panel
Escape          → Close modal/slash menu
/               → Open slash command menu (when input focused & empty)
Tab             → Autocomplete (command/file names)
```

---

## 11. Error Handling Specification

### Error Types and UI Treatment

```javascript
const ERROR_HANDLING = {
  // MCP Connection Error
  MCP_CONNECTION_FAILED: {
    severity: "error",
    message: 'Failed to connect to MCP server "{name}"',
    action: "Retry",
    toast: true,
    terminal: true,
    recovery: async (ctx) => ctx.mcpClient.connect(ctx.serverId, ctx.config),
  },

  // MCP Tool Execution Error
  MCP_TOOL_ERROR: {
    severity: "error",
    message: 'Tool "{tool}" failed: {error}',
    action: null,
    toast: false,
    terminal: true, // Show in terminal as stderr
    recovery: null,
  },

  // MCP Permission Denied
  MCP_PERMISSION_DENIED: {
    severity: "warning",
    message: 'Tool "{tool}" requires permission for: {resource}',
    action: "Grant Access",
    toast: true,
    terminal: true,
    recovery: async (ctx) => {
      // Show permission dialog, re-execute on grant
    },
  },

  // Invalid Command
  INVALID_COMMAND: {
    severity: "info",
    message:
      'Command not found: {command}. Type "help" for available commands.',
    action: null,
    toast: false,
    terminal: true,
    recovery: null,
  },

  // State Error
  STATE_ERROR: {
    severity: "error",
    message: "Internal error: {error}",
    action: null,
    toast: true,
    terminal: false,
    recovery: () => window.location.reload(), // Last resort
  },

  // Network Error (WebSocket)
  NETWORK_ERROR: {
    severity: "warning",
    message: "Connection lost. Reconnecting…",
    action: null,
    toast: true,
    terminal: true,
    recovery: async (ctx) => {
      // Auto-retry with exponential backoff: 1s, 2s, 4s, 8s, max 5 attempts
    },
  },
};
```

### Toast Notification Component

```html
<!-- Toast stack: fixed top-4 right-4, z-50, flex flex-col gap-2 -->
<!-- Each toast: -->
<div
  class="flex items-center gap-3 px-4 py-3 rounded-lg bg-elevated border border-[rgba(255,255,255,0.06)] shadow-lg max-w-sm"
>
  <!-- Severity icon -->
  <span class="text-sm"
    ><!-- error: ✗ red, warning: ⚠ amber, info: ℹ cyan, success: ✓ green --></span
  >
  <!-- Message -->
  <span class="text-sm text-fg-primary flex-1">Message text</span>
  <!-- Action button (if any) -->
  <button class="text-xs text-accent hover:text-accent-hover">Action</button>
  <!-- Dismiss -->
  <button class="text-fg-tertiary hover:text-fg-primary text-xs">✕</button>
</div>
```

---

## 12. Accessibility Requirements

```
[ ] All interactive elements have visible focus rings (ring-2 ring-accent ring-offset-2 ring-offset-base)
[ ] ARIA labels on all icon-only buttons
[ ] ARIA-live="polite" on terminal output region for screen readers
[ ] ARIA-live="assertive" on error toasts
[ ] role="tablist", role="tab", role="tabpanel" for tab system
[ ] role="tree" for file explorer
[ ] role="status" for MCP connection indicators
[ ] Keyboard navigation: Tab order follows visual order
[ ] Escape closes all overlays
[ ] Skip-to-content link (hidden, focusable)
[ ] prefers-reduced-motion: disable all Framer Motion animations
[ ] Color contrast: minimum 4.5:1 for all text (test with contrast checker)
```

---

## 13. Performance Constraints

```
Terminal render:     MUST handle 1000+ lines without jank (use virtual scrolling if needed)
Animation FPS:       MUST stay above 55fps during any animation
State updates:       MUST batch within same frame (requestAnimationFrame)
MCP requests:        MUST not block UI thread (all async, show progress)
DOM nodes:           MUST stay under 5000 active nodes (virtualize lists)
Memory:              MUST not leak — clean up event listeners on component unmount
Bundle size:         Target < 200KB gzipped (CDN deps excluded)
```

---

## 14. File Structure (Single HTML, Logical Sections)

```html
<!DOCTYPE html>
<html lang="en" class="dark">
  <head>
    <!-- Meta, Title, Fonts, Tailwind, Framer Motion CDN -->

    <script>
      /* Tailwind Config */
    </script>
    <style>
      /* Custom CSS: scrollbar, ANSI colors, cursor, animations */
    </style>
  </head>
  <body class="bg-base text-fg-primary font-mono overflow-hidden h-screen">
    <!-- SECTION 1: Title Bar -->
    <header id="titlebar">...</header>

    <!-- SECTION 2: Main Layout (flex row) -->
    <div class="flex flex-1 overflow-hidden">
      <!-- SECTION 2a: Sidebar -->
      <aside id="sidebar">...</aside>

      <!-- SECTION 2b: Content Area (flex col) -->
      <main class="flex-1 flex flex-col overflow-hidden">
        <!-- SECTION 2b-i: Tab Bar -->
        <div id="tabbar">...</div>

        <!-- SECTION 2b-ii: Panels (terminal + AI) -->
        <div id="panels" class="flex-1 flex overflow-hidden">
          <div id="terminal-pane">...</div>
          <div id="resize-handle">...</div>
          <div id="ai-pane">...</div>
        </div>

        <!-- SECTION 2b-iii: Command Input -->
        <div id="command-input">...</div>
      </main>
    </div>

    <!-- SECTION 3: Status Bar -->
    <footer id="statusbar">...</footer>

    <!-- SECTION 4: Overlays (modals, slash menu, toasts) -->
    <div id="overlay-layer">...</div>

    <!-- SECTION 5: Scripts (order matters) -->
    <script>
      // 5.1  Utility functions
      // 5.2  OpenCodeStore (state management)
      // 5.3  VirtualFileSystem
      // 5.4  ANSI Parser
      // 5.5  TerminalEngine
      // 5.6  MCPClient
      // 5.7  SimulatedAI
      // 5.8  UI Components (render functions)
      //      - TitleBar
      //      - Sidebar
      //      - TabSystem
      //      - TerminalPane
      //      - AIPane
      //      - CommandInput
      //      - StatusBar
      //      - SlashMenu
      //      - MCPServerManager
      //      - ToastSystem
      //      - ModalSystem
      //      - ToolCard
      // 5.9  KeyboardShortcuts
      // 5.10 ErrorHandling
      // 5.11 App Init (bootstrap)
    </script>
  </body>
</html>
```

---

## 15. Agent Task Breakdown (Copy-Paste These as Separate Tasks)

### Task 1: Foundation — HTML Shell + Tailwind + Design Tokens

> Create the complete HTML skeleton with all CDN imports (Tailwind, Framer Motion, Google Fonts), the Tailwind config with all custom colors/fonts/animations, CSS custom properties, and the base layout grid (titlebar → sidebar + main → statusbar). No functionality yet, just the structural divs with correct classes and a visible layout.

### Task 2: State Management — OpenCodeStore

> Implement the OpenCodeStore class with getState, setState, subscribe, dispatch, and middleware support. Include the complete initial state shape as defined in Section 6. Write 5 unit-test-style assertions at the bottom (in comments) proving it works.

### Task 3: Title Bar + Status Bar

> Build the title bar (app icon, name, MCP status dot, window controls) and status bar (mode indicator, line:col, MCP count, token estimate). Apply Framer Motion animations per Section 5 presets. All interactive, all accessible.

### Task 4: Sidebar — Sessions + MCP Panel

> Build the collapsible sidebar with session list, new session button, MCP servers panel (expandable with tool list), and files panel. Implement collapse/expand with Framer Motion layout animations. Use staggerChildren for list items.

### Task 5: Tab System

> Build the tab bar with add/close/switch/reorder tabs. Implement the sliding active indicator using layoutId. Support tab types: terminal, editor, preview, settings. Framer Motion enter/exit animations per spec.

### Task 6: Terminal Engine + ANSI Parser

> Implement TerminalEngine with command parser, built-in commands (help, clear, ls, cat, cd, echo, date, history, mcp), ANSI escape code parser (bold, italic, underline, 8-color foreground, reset, clear screen), virtual file system with demo data, and command history (up/down arrows).

### Task 7: Terminal Pane UI

> Build the terminal pane that renders output from TerminalEngine. Virtual scrolling for 10000+ lines. Auto-scroll with pause-on-scroll-up. Blinking cursor. Color-coded output lines. Each new line animates in with Framer Motion stagger.

### Task 8: MCP Client Implementation

> Implement the complete MCPClient class per Section 8 spec: connect, listTools, callTool, listResources, readResource, event system, error handling with retries, disconnect. Include JSON-RPC 2.0 message construction and parsing. Handle all error cases listed.

### Task 9: MCP Server Manager UI

> Build the MCP server manager panel (accessible as a tab or settings section). Server cards with status, tool count, connect/disconnect/restart buttons. Add server form. Tool list with descriptions. All animated per spec.

### Task 10: MCP Tool Card Component

> Build the reusable tool execution result card. Shows tool name, status badge, parameters, result content (with syntax highlighting for code, table rendering for structured data), copy/open actions. AnimatePresence for mount/unmount.

### Task 11: AI Assistant Pane

> Build the chat-style AI pane with user/AI message bubbles, markdown rendering (bold, italic, code blocks with copy button, lists, links), inline tool call cards, streaming text with cursor, thinking indicator (bouncing dots). All Framer Motion animations per spec.

### Task 12: Simulated AI Engine

> Implement SimulatedAI with intent matching (greeting, file read, list tools, help, explain, fallback), MCP tool triggering, character-by-character streaming with variable delay, thinking delay before first token.

### Task 13: Command Input Bar + Slash Menu

> Build the command input with mode indicator (>/@/🔧), slash command menu (triggered by "/"), autocomplete, send button, keyboard shortcuts (Up/Down history, Escape close menu, Enter send, Tab autocomplete). Framer Motion on menu and button.

### Task 14: Toast + Modal + Error System

> Build the toast notification stack (top-right, auto-dismiss, severity icons, action buttons), modal system (backdrop + centered card, close on Escape/backdrop click), and wire up the complete error handling spec from Section 11.

### Task 15: Keyboard Shortcuts + Accessibility

> Wire all keyboard shortcuts from Section 10. Add ARIA labels, roles, live regions. Implement skip-to-content, focus management for modals, visible focus rings. Test reduced-motion support.

### Task 16: Integration + Polish

> Wire all components together through OpenCodeStore. Ensure MCP tool calls from AI flow through to tool cards. Ensure terminal commands that trigger MCP show results properly. Add startup animation sequence. Test all flows end-to-end. Fix any layout/animation glitches.

---

## 16. Quality Gates (Each Task Must Pass Before Moving On)

```
□ No console errors or warnings
□ All Tailwind classes are valid (no typos)
□ All Framer Motion animations have reduced-motion fallback
□ All interactive elements have hover/focus/active states
□ All text meets 4.5:1 contrast ratio on dark background
□ No hardcoded colors in JS — all from CSS variables or Tailwind config
□ All event listeners are cleaned up properly
□ All async operations have error handling
□ Component renders correctly at 1280px, 1920px, and 768px widths
□ Text is never blurry (no fractional pixels on text positions)
```

---

## 17. What "Done" Looks Like

When you hand me the final file, I should be able to:

1. **Open it in a browser** — instant dark terminal UI, no blank screen, no loading spinner
2. **See the sidebar** with session list, MCP panel, files tree
3. **Type in the terminal** — commands work (help, ls, cat, clear, etc.)
4. **See MCP status** — disconnected servers shown with clear "Connect" flow
5. **Ask the AI** — type in the AI pane, get streaming responses
6. **Trigger a tool** — say "list tools" or "read README.md", see tool cards render
7. **Open/close tabs** — smooth animations, layout adjusts
8. **Collapse sidebar** — smooth spring animation, content reflows
9. **Use keyboard shortcuts** — Ctrl+B, Ctrl+L, /, Escape all work
10. **See zero errors** in console at any point during normal usage

---

This document is your **single source of truth**. Every design decision, every animation value, every color, every component behavior is specified here. Follow it exactly. Do not improvise. Do not substitute. Build what is described, in the order described, to the quality described.

□ Component renders correctly at 1280px, 1920px, and 768px widths
□ Text is never blurry (no fractional pixels on text positions)

```

---

## 17. What "Done" Looks Like

When you hand me the final file, I should be able to:

1. **Open it in a browser** — instant dark terminal UI, no blank screen, no loading spinner
2. **See the sidebar** with session list, MCP panel, files tree
3. **Type in the terminal** — commands work (help, ls, cat, clear, etc.)
4. **See MCP status** — disconnected servers shown with clear "Connect" flow
5. **Ask the AI** — type in the AI pane, get streaming responses
6. **Trigger a tool** — say "list tools" or "read README.md", see tool cards render
7. **Open/close tabs** — smooth animations, layout adjusts
8. **Collapse sidebar** — smooth spring animation, content reflows
9. **Use keyboard shortcuts** — Ctrl+B, Ctrl+L, /, Escape all work
10. **See zero errors** in console at any point during normal usage

---

This document is your **single source of truth**. Every design decision, every animation value, every color, every component behavior is specified here. Follow it exactly. Do not improvise. Do not substitute. Build what is described, in the order described, to the quality described.
```

This document is your **single source of truth**. Every design decision, every animation value, every color, every component behavior is specified here. Follow it exactly. Do not improvise. Do not substitute. Build what is described, in the order described, to the quality described.
