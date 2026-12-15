# Bootstrap 5 Dialog (Vanilla JS)

A zero-dependency (no jQuery), drop-in replacement for [nakupanda/bootstrap3-dialog](https://github.com/nakupanda/bootstrap3-dialog) built natively for **Bootstrap 5.3+** using modern ES6+ JavaScript and CSS custom properties.

Create clean alerts, confirmations, stacked modals, draggable dialogs, and async loading buttons programmatically without writing boilerplate HTML modal markup.

---

## Features

* **Zero jQuery:** Pure vanilla JavaScript using native DOM APIs and `bootstrap.Modal`.
* **Bootstrap 5.3 Ready:** Uses BS5 CSS variables (`--bs-primary`, `--bs-body-bg`, etc.) for automatic light/dark mode compatibility and native `.btn-close` controls.
* **API Compatible:** Preserves the original `BootstrapDialog` API (`show`, `alert`, `confirm`, `warning`, `danger`, `success`, hotkeys, and lifecycle hooks).
* **Stacked Modals:** Automatically manages z-index layering, focus restoration, and body scroll locking when multiple dialogs are open simultaneously.
* **Draggable Headers:** Optional hardware-accelerated (`transform: translate`) modal dragging.
* **Async Button States:** Built-in `.spin()`, `.stopSpin()`, `.enable()`, and `.disable()` helpers on dialog buttons.

---

## Installation

Include Bootstrap 5.3 CSS/JS along with `bootstrap5-dialog.min.css` and `bootstrap5-dialog.min.js`:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="[https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css](https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css)" rel="stylesheet">
  <link href="dist/bootstrap5-dialog.min.css" rel="stylesheet">
</head>
<body>

  <script src="[https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js](https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js)"></script>
  <script src="dist/bootstrap5-dialog.min.js"></script>
</body>
</html>
