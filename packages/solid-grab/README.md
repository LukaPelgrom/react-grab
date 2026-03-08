# solid-grab

SolidJS wrapper for [react-grab](https://react-grab.com) — select context for coding agents directly from your website.

## Installation

```bash
npm install solid-grab
# or
pnpm add solid-grab
```

## Usage

### Option A: `createGrab()` primitive

```tsx
import { createGrab } from "solid-grab";

function App() {
  const grab = createGrab();

  return <div>My app content</div>;
}
```

### Option B: Directive-style

```tsx
import { createGrab } from "solid-grab";

function App() {
  const grab = createGrab();

  return <div use:grab>My app content</div>;
}
```

### Option C: `<Grab>` component wrapper

```tsx
import { Grab } from "solid-grab";

function App() {
  return (
    <Grab>
      <div>My app content</div>
    </Grab>
  );
}
```

## API

### `createGrab(options?)`

Initializes the grab system and returns the API handle. The returned object can also be used as a SolidJS directive via `use:grab`.

### `<Grab>`

Component wrapper that initializes grab on mount and disposes on unmount. Accepts all grab options as props.

### `registerPlugin(plugin)` / `unregisterPlugin(name)`

Register or unregister plugins, even before initialization.

### `getGlobalApi()`

Returns the current global API instance if initialized, or `null`.

## License

MIT
