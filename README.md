# Bootstrap 5 Dialog (Vanilla JS)

A zero-dependency (no jQuery), drop-in replacement for [nakupanda/bootstrap3-dialog](https://github.com/nakupanda/bootstrap3-dialog) built natively for **Bootstrap 5.3+** using modern ES6+ JavaScript and CSS custom properties.

Create clean alerts, confirmations, stacked modals, draggable dialogs, and async loading buttons programmatically without writing boilerplate HTML modal markup.

---

## Features

- **Zero jQuery:** Pure vanilla JavaScript using native DOM APIs and `bootstrap.Modal`.
- **Bootstrap 5.3 Ready:** Uses BS5 CSS variables (`--bs-primary`, `--bs-body-bg`, etc.) for automatic light/dark mode compatibility and native `.btn-close` controls.
- **Module & Browser Support:** Ships with native ES Modules (`import`), CommonJS (`require`), UMD (`<script>`), and TypeScript definitions (`index.d.ts`).
- **API Compatible:** Preserves the original `BootstrapDialog` API (`show`, `alert`, `confirm`, `warning`, `danger`, `success`, hotkeys, and lifecycle hooks).
- **Stacked Modals:** Automatically manages z-index layering, focus restoration, and body scroll locking when multiple dialogs are open simultaneously.
- **Draggable Headers:** Optional hardware-accelerated (`transform: translate`) modal dragging.
- **Async Button States:** Built-in `.spin()`, `.stopSpin()`, `.enable()`, and `.disable()` helpers on dialog buttons.

---

## Installation

### Via npm

```bash
npm install @hasanabb/bootstrap5-dialog bootstrap
```

#### ES Modules (Vite, Webpack, Rollup, React, Vue)

```javascript
import "bootstrap/dist/css/bootstrap.min.css";
import "@hasanabb/bootstrap5-dialog/css";
import BootstrapDialog from "@hasanabb/bootstrap5-dialog";
```

#### CommonJS

```javascript
const BootstrapDialog = require("@hasanabb/bootstrap5-dialog");
```

### Via Browser `<script>` Tag

Include Bootstrap 5.3 CSS/JS along with `bootstrap5-dialog.min.css` and `bootstrap5-dialog.min.js`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
    <link href="dist/bootstrap5-dialog.min.css" rel="stylesheet" />
  </head>
  <body>
    <script src="[https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="dist/bootstrap5-dialog.min.js"></script>
  </body>
</html>
```

Or you can use jsdeliver

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
    <link href="https://cdn.jsdelivr.net/npm/@hasanabb/bootstrap5-dialog@1/dist/bootstrap5-dialog.min.css" />
  </head>
  <body>
    <script src="[https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@hasanabb/bootstrap5-dialog@1/dist/bootstrap5-dialog.min.js"></script>
  </body>
</html>
```

---

## Quick Start

### 1. Basic Dialog

```javascript
BootstrapDialog.show({
  title: "Welcome",
  message: "Bootstrap 5 Dialog works without jQuery!",
});
```

### 2. Alert

```javascript
BootstrapDialog.alert("Operation completed successfully!", function () {
  console.log("Alert closed");
});
```

### 3. Confirmation

```javascript
BootstrapDialog.confirm({
  title: "Delete Item",
  message: "Are you sure you want to permanently delete this record?",
  type: BootstrapDialog.TYPE_DANGER,
  btnCancelLabel: "Keep It",
  btnOKLabel: "Delete",
  btnOKClass: "btn-danger",
  callback: function (result) {
    if (result) {
      BootstrapDialog.success("Record deleted.");
    }
  },
});
```

### 4. Async Button Spinner & Controls

```javascript
BootstrapDialog.show({
  title: "Save Changes",
  message: "Click Save to simulate an API request.",
  buttons: [
    {
      label: "Cancel",
      action: function (dialog) {
        dialog.close();
      },
    },
    {
      id: "btn-save",
      label: "Save",
      cssClass: "btn-primary",
      autospin: true,
      action: function (dialog) {
        dialog.enableButtons(false);
        dialog.setClosable(false);

        setTimeout(() => {
          dialog.close();
        }, 1500);
      },
    },
  ],
});
```

### 5. Draggable & Dynamic Content

```javascript
BootstrapDialog.show({
  title: "Draggable Window",
  message: function (dialog) {
    const container = document.createElement("div");
    container.innerHTML = "<p>Drag me by the header bar.</p>";
    return container;
  },
  draggable: true,
  size: BootstrapDialog.SIZE_WIDE,
});
```

---

## Configuration Options

Pass any of the following options to `new BootstrapDialog(options)` or `BootstrapDialog.show(options)`:

| Option | Type     | Default                        | Description                                                                                               |
| :----- | :------- | :----------------------------- | :-------------------------------------------------------------------------------------------------------- |
| `id`   | `string` | Auto-generated UUID            | Unique DOM ID for the modal element.                                                                      |
| `type` | `string` | `BootstrapDialog.TYPE_PRIMARY` | Header theme: `type-default`, `type-info`, `type-primary`, `type-success`, `type-warning`, `type-danger`. |
| `size` | `string` | `BootstrapDialog.SIZE_NORMAL`  | Modal width: `size-normal`, `size-small` (`modal-sm`), `size-wide` (`modal-lg`),                          |
