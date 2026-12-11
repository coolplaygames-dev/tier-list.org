const globals = Object.fromEntries(`console process Buffer global globalThis fetch Request Response Headers URL URLSearchParams crypto TextEncoder TextDecoder AbortController AbortSignal setTimeout clearTimeout setInterval clearInterval queueMicrotask structuredClone atob btoa window document navigator location history localStorage sessionStorage HTMLElement HTMLInputElement HTMLButtonElement HTMLCanvasElement HTMLFormElement HTMLImageElement HTMLSelectElement Element Node File FileReader Blob Image CustomEvent Event KeyboardEvent MouseEvent MutationObserver PerformanceObserver performance matchMedia getComputedStyle requestAnimationFrame cancelAnimationFrame self caches clients createImageBitmap OffscreenCanvas ClipboardItem IntersectionObserver DOMParser XMLSerializer FormData ReadableStream DOMException innerHeight addEventListener`.split(" ").map((key) => [key, "readonly"]));
export default [{
  files: ["**/*.js", "**/*.mjs"],
  ignores: ["node_modules/**", "artifacts/**"],
  languageOptions: { ecmaVersion: "latest", sourceType: "module", globals },
  rules: {
    "no-undef": "error", "no-dupe-args": "error", "no-dupe-keys": "error",
    "no-unreachable": "error", "no-unsafe-finally": "error", "valid-typeof": "error",
    "constructor-super": "error", "no-this-before-super": "error", "no-constant-binary-expression": "error",
  },
}];
