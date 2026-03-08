import { onCleanup, onMount, type JSX, type Component } from "solid-js";
import { init } from "react-grab/src/core/index.js";
import type {
  Options,
  ReactGrabAPI,
  Plugin,
  SettableOptions,
  ToolbarState,
  SourceInfo,
  ReactGrabState,
  Theme,
} from "react-grab/src/types.js";

export type {
  Options,
  ReactGrabAPI,
  Plugin,
  SettableOptions,
  ToolbarState,
  SourceInfo,
  ReactGrabState,
  Theme,
};

declare global {
  interface Window {
    __REACT_GRAB__?: ReactGrabAPI;
    __REACT_GRAB_DISABLED__?: boolean;
  }
}

declare module "solid-js" {
  namespace JSX {
    interface Directives {
      grab: true | Options;
    }
  }
}

// ---------- Global singleton ----------

let globalApi: ReactGrabAPI | null = null;

const getOrCreateApi = (options?: Options): ReactGrabAPI => {
  if (globalApi) return globalApi;
  if (typeof window !== "undefined" && window.__REACT_GRAB__) {
    globalApi = window.__REACT_GRAB__;
    return globalApi;
  }
  globalApi = init(options);
  if (typeof window !== "undefined") {
    window.__REACT_GRAB__ = globalApi;
    window.dispatchEvent(
      new CustomEvent("react-grab:init", { detail: globalApi }),
    );
  }
  return globalApi;
};

/**
 * Get the current global API instance (if initialized).
 */
export const getGlobalApi = (): ReactGrabAPI | null => {
  if (typeof window !== "undefined" && window.__REACT_GRAB__) {
    return window.__REACT_GRAB__;
  }
  return globalApi;
};

// ---------- createGrab primitive ----------

/**
 * Creates and initializes the grab system, returning the API handle.
 *
 * Can also be used as a directive:
 * ```tsx
 * const grab = createGrab({ ... });
 * <div use:grab>...</div>
 * ```
 *
 * The directive form is a no-op on the element itself (grab instruments the
 * entire page), but it ensures the system is initialized.
 */
export function createGrab(
  options?: Options,
): ReactGrabAPI &
  ((el: Element, value: () => true | Options) => void) {
  const api = getOrCreateApi(options);

  // Make the returned object usable as a Solid directive
  const directive = (_el: Element, _value: () => true | Options) => {
    // Grab instruments the whole page; the directive just ensures init.
  };

  // Merge API methods onto the directive function so it serves double duty.
  return Object.assign(directive, api);
}

// ---------- <Grab> component ----------

export interface GrabProps extends Options {
  children?: JSX.Element;
}

/**
 * Component wrapper that initializes grab when mounted and optionally
 * disposes when unmounted.
 *
 * ```tsx
 * <Grab enabled={true}>
 *   <div>My app content</div>
 * </Grab>
 * ```
 */
export const Grab: Component<GrabProps> = (props) => {
  let api: ReactGrabAPI;

  onMount(() => {
    const { children: _, ...options } = props;
    api = getOrCreateApi(options);
  });

  onCleanup(() => {
    api?.dispose();
    globalApi = null;
    if (typeof window !== "undefined") {
      delete window.__REACT_GRAB__;
    }
  });

  return <>{props.children}</>;
};

// ---------- Plugin helpers ----------

const pendingPlugins: Plugin[] = [];

const flushPendingPlugins = (api: ReactGrabAPI): void => {
  while (pendingPlugins.length > 0) {
    const plugin = pendingPlugins.shift();
    if (plugin) api.registerPlugin(plugin);
  }
};

export const registerPlugin = (plugin: Plugin): void => {
  const api = getGlobalApi();
  if (api) {
    api.registerPlugin(plugin);
    return;
  }
  pendingPlugins.push(plugin);
};

export const unregisterPlugin = (name: string): void => {
  const api = getGlobalApi();
  if (api) {
    api.unregisterPlugin(name);
    return;
  }
  const idx = pendingPlugins.findIndex((p) => p.name === name);
  if (idx !== -1) pendingPlugins.splice(idx, 1);
};

// ---------- Auto-init (side-effect import) ----------

if (typeof window !== "undefined" && !window.__REACT_GRAB_DISABLED__) {
  if (!window.__REACT_GRAB__) {
    const api = getOrCreateApi();
    flushPendingPlugins(api);
  }
}
