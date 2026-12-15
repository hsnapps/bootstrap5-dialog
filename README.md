# Bootstrap 5 Dialog (Vanilla JS)

A zero-dependency (no jQuery), drop-in replacement for [nakupanda/bootstrap3-dialog](https://github.com/nakupanda/bootstrap3-dialog) built natively for **Bootstrap 5.3+** using modern ES6+ JavaScript and CSS custom properties.

Create clean alerts, confirmations, stacked modals, draggable dialogs, and async loading buttons programmatically without writing boilerplate HTML modal markup.

---

## Features

* **Zero jQuery:** Pure vanilla JavaScript using native DOM APIs and `bootstrap.Modal`.
* **Bootstrap 5.3 Ready:** Uses BS5 CSS variables (`--bs-primary`, `--bs-body-bg`, etc.) for automatic light/dark mode compatibility and native `.btn-close` controls.
* **Module & Browser Support:** Ships with native ES Modules (`import`), CommonJS (`require`), UMD (`<script>`), and TypeScript definitions (`index.d.ts`).
* **API Compatible:** Preserves the original `BootstrapDialog` API (`show`, `alert`, `confirm`, `warning`, `danger`, `success`, hotkeys, and lifecycle hooks).
* **Stacked Modals:** Automatically manages z-index layering, focus restoration, and body scroll locking when multiple dialogs are open simultaneously.
* **Draggable Headers:** Optional hardware-accelerated (`transform: translate`) modal dragging.
* **Async Button States:** Built-in `.spin()`, `.stopSpin()`, `.enable()`, and `.disable()` helpers on dialog buttons.

---

## Installation

### Via npm

```bash
npm install bootstrap5-dialog bootstrap
