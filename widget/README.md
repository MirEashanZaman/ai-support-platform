# Embeddable Shadow-DOM Chat Widget (`/widget`)

> **Zero-Dependency, Style-Isolated Customer Support Chat Widget (`FR-6`)**
> Embeds onto any host website via a single `<script>` tag, rendering cited RAG answers, heuristic confidence badges, and one-click human handoff inside an isolated **Shadow DOM** boundary.
> **Live Customer Portal:** [`https://ai-support-platform-api.onrender.com/widget-demo`](https://ai-support-platform-api.onrender.com/widget-demo)

---

## 1. Quick Integration

Add the following `<script>` snippet prior to the closing `</body>` tag of any host website:

```html
<script
  src="https://ai-support-platform-api.onrender.com/widget.js"
  data-tenant-key="oil-supply"
  data-api-url="https://ai-support-platform-api.onrender.com"
  async
></script>
```

*(For local development, replace the origin with `http://localhost:4000`.)*

### Configuration Attributes

| Attribute | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| **`data-tenant-key`** | **Yes** | — | Public tenant identifier (e.g., `oil-supply`, `city-clinic`). Never exposes secret credentials. |
| **`data-api-url`** | No | Script origin | Base URL of the NestJS backend serving `/chat/:tenantKey/*` endpoints. |

*(Business owners can customize bot title, primary hex color, welcome message, and `allowed_origins` from the dashboard or `PATCH /tenants/me`.)*

---

## 2. Engineering & Security Architecture

- **Complete CSS Style Isolation (Shadow DOM):** Mounts inside `hostElement.attachShadow({ mode: 'open' })` with `:host { all: initial }`, preventing host CSS (Tailwind, Bootstrap, resets) from breaking the widget and vice versa.
- **Zero External Runtime Dependencies:** Pure Vanilla JavaScript (`src/widget.js`) using native `fetch`, `localStorage`, and DOM APIs (~14 KB).
- **XSS-Safe & CSS-Injection-Safe by Construction:** All user messages, bot answers, agent replies, and citation labels are rendered strictly via `element.textContent` (never `innerHTML`), and `primaryColor` is validated against `/^#[0-9a-fA-F]{3,8}$/` before stylesheet interpolation.
- **Cross-Origin Safe Delivery:** Served by NestJS at `/widget.js` with `Cross-Origin-Resource-Policy: cross-origin` and `Cache-Control: public, max-age=300` so external domains can load it cleanly under strict browser CORP policies.
- **Seamless Human Handoff:** Clicking **`Talk to human`** (or triggering a low-confidence escalation) transitions the conversation to `waiting` -> `human` and polls `/chat/:tenantKey/conversations/:id/messages` for live agent replies.

---

## 3. Live Demo Environment

- **Live Hosted Portal:** [`https://ai-support-platform-api.onrender.com/widget-demo`](https://ai-support-platform-api.onrender.com/widget-demo)
- **Local Portal:** `http://localhost:4000/widget-demo` (or [`widget/demo.html`](./demo.html)) with 6 one-click test scenarios for **Oil Supply**.
