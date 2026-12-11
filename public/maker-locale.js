// Compatibility for older cached editor scripts. Product controls are English.
(() => {
  "use strict";
  const text = (message, values = {}) => message.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
  const apply = (root) => { root.lang = "en"; };
  window.TierMakerLocale = Object.freeze({ text, apply });
})();
