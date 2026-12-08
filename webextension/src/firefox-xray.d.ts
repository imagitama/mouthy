// Firefox content-script-only APIs (not present in Chrome)
interface CloneIntoOptions {
  cloneFunctions?: boolean
  wrapReflectors?: boolean
}

declare function cloneInto<T>(
  obj: T,
  targetScope: object,
  options?: CloneIntoOptions,
): T

declare function exportFunction<T extends (...args: any[]) => any>(
  fn: T,
  targetScope: object,
  options?: { defineAs?: string; allowCrossOriginArguments?: boolean },
): T

// wrappedJSObject is an Xray-unwrapped view of the same object
interface Window {
  wrappedJSObject?: Window & typeof globalThis
}

interface HTMLElement {
  wrappedJSObject?: HTMLElement
}
