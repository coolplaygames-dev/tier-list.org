// Pure-browser Project Zomboid Build 42 (B42) Interactive Map & Spawn Route Planner.
// Zero inline styles, zero innerHTML, 100% client-side with #b42= URL hash sharing.

(function initPzB42Map(globalScope) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const STORAGE_KEY = "tl_pz_b42_route_v1";
  const BASE_VIEW = { x: 0, y: 0, w: 1000, h: 640 };

  function coordToSvgX(x) {
    return Math.round((40 + (Number(x) / 15000) * 920) * 10) / 10;
  }

  function coordToSvgY(y) {
    return Math.round((30 + (Number(y) / 15500) * 580) * 10) / 10;
  }

  function svgToCoordX(sx) {
    return Math.max(0, Math.min(15000, Math.round(((sx - 40) / 920) * 15000)));
  }

  function svgToCoordY(sy) {
    return Math.max(0, Math.min(15500, Math.round(((sy - 30) / 580) * 15500)));
  }

  function teleportCommand(loc) {
    if (!loc) return "";
    return `/teleportto ${Math.round(Number(loc.x) || 0)},${Math.round(Number(loc.y) || 0)},0`;
  }

  function filterLocations(locations, filters) {
    const query = String(filters?.query || "").trim().toLowerCase();
    const town = filters?.town || "all";
    const category = filters?.category || "all";
    const density = filters?.density || "all";
    const b42Only = Boolean(filters?.b42Only);
    return (locations || []).filter((loc) => {
      if (town !== "all" && loc.town !== town) return false;
      if (category !== "all" && loc.category !== category) return false;
      if (density !== "all" && loc.density !== density) return false;
      if (b42Only && !loc.b42New) return false;
      if (query) {
        const hay = [
          loc.name,
          loc.town,
          loc.category,
          loc.density,
          loc.loot,
          loc.tip,
          `${loc.x},${loc.y}`,
          `${loc.x} ${loc.y}`,
          ...(loc.attrs || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function routeDistanceTiles(stops, byId) {
    let total = 0;
    for (let i = 1; i < stops.length; i += 1) {
      const a = byId.get(stops[i - 1]);
      const b = byId.get(stops[i]);
      if (!a || !b) continue;
      total += Math.hypot(b.x - a.x, b.y - a.y);
    }
    return Math.round(total);
  }

  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(b64) {
    const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
    const std = b64.replace(/-/g, "+").replace(/_/g, "/") + pad;
    const bin = atob(std);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encodeRouteHash(state) {
    const payload = {
      v: 1,
      sel: String(state?.selectedId || "").slice(0, 48),
      stops: Array.isArray(state?.route) ? state.route.slice(0, 20).map((id) => String(id).slice(0, 48)) : [],
    };
    return `#b42=${toBase64Url(JSON.stringify(payload))}`;
  }

  function decodeRouteHash(hash, validIds) {
    const raw = String(hash || "");
    const idx = raw.indexOf("#b42=");
    if (idx < 0) return null;
    const encoded = raw.slice(idx + 5).split("&")[0];
    if (!encoded || encoded.length > 4096) return null;
    try {
      const parsed = JSON.parse(fromBase64Url(encoded));
      if (!parsed || typeof parsed !== "object") return null;
      const stops = Array.isArray(parsed.stops)
        ? parsed.stops.filter((id) => typeof id === "string" && (!validIds || validIds.has(id)))
        : [];
      const selectedId =
        typeof parsed.sel === "string" && (!validIds || validIds.has(parsed.sel))
          ? parsed.sel
          : stops[0] || "";
      return { selectedId, route: [...new Set(stops)] };
    } catch {
      return null;
    }
  }

  function buildShareUrl(state, origin) {
    const base = String(origin || "https://tier-list.org").replace(/\/+$/, "");
    return `${base}/b42-map-project-zomboid${encodeRouteHash(state)}`;
  }

  function buildRouteMarkdown(routeIds, byId, townNameFn, origin) {
    const stops = routeIds.map((id) => byId.get(id)).filter(Boolean);
    const dist = routeDistanceTiles(routeIds, byId);
    const lines = [
      "# Project Zomboid Build 42 Spawn Route",
      "",
      `Stops: ${stops.length} | Approx. Straight-Line Distance: ${dist.toLocaleString("en-US")} tiles`,
      "",
    ];
    if (!stops.length) {
      lines.push("_No stops selected yet._");
    } else {
      stops.forEach((loc, i) => {
        lines.push(
          `${i + 1}. **${loc.name}** (${townNameFn(loc.town)}) — \`${loc.x}, ${loc.y}\` | Density: ${loc.density} | \`${teleportCommand(loc)}\``,
        );
        lines.push(`   - Loot: ${loc.loot}`);
      });
    }
    lines.push("", `Interactive Map: ${buildShareUrl({ route: routeIds, selectedId: stops[0]?.id || "" }, origin)}`);
    return lines.join("\n");
  }

  function buildRouteJson(routeIds, byId) {
    const stops = routeIds.map((id) => byId.get(id)).filter(Boolean);
    return JSON.stringify(
      {
        game: "Project Zomboid Build 42",
        generatedAt: new Date().toISOString(),
        stopCount: stops.length,
        approxDistanceTiles: routeDistanceTiles(routeIds, byId),
        stops: stops.map((loc, index) => ({
          order: index + 1,
          id: loc.id,
          name: loc.name,
          town: loc.town,
          category: loc.category,
          b42New: Boolean(loc.b42New),
          density: loc.density,
          x: loc.x,
          y: loc.y,
          teleport: teleportCommand(loc),
        })),
      },
      null,
      2,
    );
  }

  function densityBadgeClass(density) {
    const key = String(density || "").toLowerCase();
    if (key === "low") return "pz-dens-low";
    if (key === "medium") return "pz-dens-med";
    if (key === "high") return "pz-dens-high";
    return "pz-dens-ext";
  }

  function copyText(text) {
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        () => true,
        () => fallbackCopy(text),
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    if (typeof document === "undefined") return false;
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.className = "sr-only";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  function downloadFile(filename, content, mime) {
    if (typeof document === "undefined" || typeof Blob === "undefined") return;
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function mountApp() {
    if (typeof document === "undefined") return;
    const root = document.querySelector("[data-pz-app]");
    if (!root) return;
    const seedEl = root.querySelector("[data-pz-seed]");
    if (!seedEl) return;

    let seed;
    try {
      seed = JSON.parse(seedEl.textContent || "{}");
    } catch {
      return;
    }

    const locations = Array.isArray(seed.locations) ? seed.locations : [];
    const towns = Array.isArray(seed.towns) ? seed.towns : [];
    const categories = Array.isArray(seed.categories) ? seed.categories : [];
    const presets = Array.isArray(seed.presets) ? seed.presets : [];

    const byId = new Map(locations.map((loc) => [loc.id, loc]));
    const townById = new Map(towns.map((t) => [t.id, t]));
    const catById = new Map(categories.map((c) => [c.id, c]));
    const validIds = new Set(byId.keys());

    const townName = (id) => townById.get(id)?.name || id;
    const catLabel = (id) => catById.get(id)?.label || id;

    // DOM elements
    const svg = root.querySelector("[data-pz-svg]");
    const routeLayer = root.querySelector("[data-pz-route-layer]");
    const searchInput = root.querySelector("[data-pz-search]");
    const townSelect = root.querySelector("[data-pz-town]");
    const densitySelect = root.querySelector("[data-pz-density]");
    const b42Checkbox = root.querySelector("[data-pz-b42-only]");
    const catButtons = [...root.querySelectorAll("[data-pz-cat]")];
    const zoomInBtn = root.querySelector("[data-pz-zoom-in]");
    const zoomOutBtn = root.querySelector("[data-pz-zoom-out]");
    const zoomResetBtn = root.querySelector("[data-pz-zoom-reset]");
    const zoomLabel = root.querySelector("[data-pz-zoom-label]");
    const visibleCountEl = root.querySelector("[data-pz-visible-count]");
    const cursorCoordsEl = root.querySelector("[data-pz-cursor-coords]");
    const listCountEl = root.querySelector("[data-pz-list-count]");
    const locGrid = root.querySelector("[data-pz-loc-grid]");
    const statusEl = root.querySelector("[data-pz-status]");

    // Inspector elements
    const detailTown = root.querySelector("[data-pz-detail-town]");
    const detailName = root.querySelector("[data-pz-detail-name]");
    const detailDensity = root.querySelector("[data-pz-detail-density]");
    const detailCoords = root.querySelector("[data-pz-detail-coords]");
    const detailB42 = root.querySelector("[data-pz-detail-b42]");
    const detailAttrs = root.querySelector("[data-pz-detail-attrs]");
    const detailLoot = root.querySelector("[data-pz-detail-loot]");
    const detailTip = root.querySelector("[data-pz-detail-tip]");
    const detailTp = root.querySelector("[data-pz-detail-tp]");
    const copyTpBtn = root.querySelector("[data-pz-copy-tp]");
    const toggleRouteBtn = root.querySelector("[data-pz-toggle-route]");
    const focusPinBtn = root.querySelector("[data-pz-focus-pin]");

    // Route elements
    const routeMeta = root.querySelector("[data-pz-route-meta]");
    const routeList = root.querySelector("[data-pz-route-list]");
    const routeClearBtn = root.querySelector("[data-pz-route-clear]");
    const copyMdBtn = root.querySelector("[data-pz-copy-md]");
    const exportJsonBtn = root.querySelector("[data-pz-export-json]");
    const copyShareBtn = root.querySelector("[data-pz-copy-share]");
    const presetButtons = [...root.querySelectorAll("[data-pz-preset]")];

    const state = {
      filters: { query: "", town: "all", category: "all", density: "all", b42Only: false },
      selectedId: locations[0]?.id || "",
      route: [],
      view: { ...BASE_VIEW },
      zoom: 1,
    };

    // Hydrate from URL hash first, else localStorage, else default first preset stop preview
    const fromHash = decodeRouteHash(globalScope.location?.hash || "", validIds);
    if (fromHash) {
      state.route = fromHash.route;
      if (fromHash.selectedId) state.selectedId = fromHash.selectedId;
    } else {
      try {
        const saved = JSON.parse(globalScope.localStorage?.getItem(STORAGE_KEY) || "null");
        if (saved && Array.isArray(saved.route)) {
          state.route = saved.route.filter((id) => validIds.has(id));
        }
      } catch {
        // Ignore storage restrictions
      }
      if (!state.route.length && presets[0]) {
        state.route = presets[0].stops.filter((id) => validIds.has(id));
      }
    }

    function persistRoute() {
      try {
        globalScope.localStorage?.setItem(STORAGE_KEY, JSON.stringify({ route: state.route }));
      } catch {
        // Ignore storage restrictions
      }
    }

    function announce(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function applyViewBox() {
      if (!svg) return;
      const w = Math.max(220, Math.min(BASE_VIEW.w, state.view.w));
      const h = (w / BASE_VIEW.w) * BASE_VIEW.h;
      const maxX = BASE_VIEW.w - w;
      const maxY = BASE_VIEW.h - h;
      state.view.w = w;
      state.view.h = h;
      state.view.x = Math.max(0, Math.min(maxX, state.view.x));
      state.view.y = Math.max(0, Math.min(maxY, state.view.y));
      state.zoom = Math.round((BASE_VIEW.w / state.view.w) * 10) / 10;
      svg.setAttribute(
        "viewBox",
        `${state.view.x.toFixed(1)} ${state.view.y.toFixed(1)} ${state.view.w.toFixed(1)} ${state.view.h.toFixed(1)}`,
      );
      if (zoomLabel) zoomLabel.textContent = `${state.zoom.toFixed(1)}×`;
    }

    function zoomBy(factor, cxRatio = 0.5, cyRatio = 0.5) {
      const nextW = Math.max(220, Math.min(BASE_VIEW.w, state.view.w / factor));
      const nextH = (nextW / BASE_VIEW.w) * BASE_VIEW.h;
      const anchorX = state.view.x + state.view.w * cxRatio;
      const anchorY = state.view.y + state.view.h * cyRatio;
      state.view.w = nextW;
      state.view.h = nextH;
      state.view.x = anchorX - nextW * cxRatio;
      state.view.y = anchorY - nextH * cyRatio;
      applyViewBox();
    }

    function centerOnCoord(x, y, targetZoom = 2.4) {
      const sx = coordToSvgX(x);
      const sy = coordToSvgY(y);
      const w = BASE_VIEW.w / targetZoom;
      const h = (w / BASE_VIEW.w) * BASE_VIEW.h;
      state.view.w = w;
      state.view.h = h;
      state.view.x = sx - w / 2;
      state.view.y = sy - h / 2;
      applyViewBox();
    }

    function renderInspector() {
      const loc = byId.get(state.selectedId) || locations[0];
      if (!loc) return;
      if (detailTown) detailTown.textContent = `${townName(loc.town)} · ${catLabel(loc.category)}`;
      if (detailName) detailName.textContent = loc.name;
      if (detailDensity) {
        detailDensity.textContent = `${loc.density} Density`;
        detailDensity.className = `badge ${densityBadgeClass(loc.density)}`;
      }
      if (detailCoords) detailCoords.textContent = `X: ${loc.x} · Y: ${loc.y} · Z: 0`;
      if (detailB42) {
        detailB42.textContent = loc.b42New ? "B42 New" : "Classic + B42";
        detailB42.className = loc.b42New ? "badge badge-live" : "badge";
      }
      if (detailAttrs) {
        detailAttrs.textContent = "";
        (loc.attrs || []).forEach((attr) => {
          const span = document.createElement("span");
          span.className = "badge";
          span.textContent = attr;
          detailAttrs.appendChild(span);
        });
      }
      if (detailLoot) detailLoot.textContent = loc.loot;
      if (detailTip) detailTip.textContent = loc.tip;
      if (detailTp) detailTp.textContent = teleportCommand(loc);
      if (toggleRouteBtn) {
        const inRoute = state.route.includes(loc.id);
        toggleRouteBtn.textContent = inRoute ? "Remove from Route" : "Add to Spawn Route";
      }
    }

    function renderRouteOverlay() {
      if (!routeLayer) return;
      routeLayer.textContent = "";
      const stops = state.route.map((id) => byId.get(id)).filter(Boolean);
      if (stops.length >= 2) {
        const poly = document.createElementNS(SVG_NS, "polyline");
        poly.setAttribute(
          "points",
          stops.map((loc) => `${coordToSvgX(loc.x)},${coordToSvgY(loc.y)}`).join(" "),
        );
        poly.setAttribute("class", "pz-route-line");
        routeLayer.appendChild(poly);
      }
      stops.forEach((loc, idx) => {
        const g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "pz-route-stop-badge");
        const cx = coordToSvgX(loc.x) + 10;
        const cy = coordToSvgY(loc.y) - 10;
        const c = document.createElementNS(SVG_NS, "circle");
        c.setAttribute("cx", String(cx));
        c.setAttribute("cy", String(cy));
        c.setAttribute("r", "7");
        const t = document.createElementNS(SVG_NS, "text");
        t.setAttribute("x", String(cx));
        t.setAttribute("y", String(cy + 3));
        t.setAttribute("text-anchor", "middle");
        t.textContent = String(idx + 1);
        g.appendChild(c);
        g.appendChild(t);
        routeLayer.appendChild(g);
      });
    }

    function renderRoutePanel() {
      if (!routeList) return;
      routeList.textContent = "";
      const stops = state.route.map((id) => byId.get(id)).filter(Boolean);
      const dist = routeDistanceTiles(state.route, byId);
      if (routeMeta) {
        routeMeta.textContent = stops.length
          ? `${stops.length} stop${stops.length === 1 ? "" : "s"} · ~${dist.toLocaleString("en-US")} tiles straight-line`
          : "0 stops selected · Pick a preset or click Add to Spawn Route";
      }
      if (!stops.length) {
        const li = document.createElement("li");
        li.className = "small muted pz-route-empty";
        li.textContent = "No stops yet. Load a preset above or click Add to Spawn Route on any pin.";
        routeList.appendChild(li);
      } else {
        stops.forEach((loc, idx) => {
          const li = document.createElement("li");
          li.className = "pz-route-item";

          const btnSelect = document.createElement("button");
          btnSelect.type = "button";
          btnSelect.className = "pz-route-item-main";
          const title = document.createElement("strong");
          title.textContent = `${idx + 1}. ${loc.name}`;
          const sub = document.createElement("span");
          sub.className = "tiny mono muted";
          sub.textContent = `${townName(loc.town)} · ${loc.x}, ${loc.y}`;
          btnSelect.appendChild(title);
          btnSelect.appendChild(sub);
          btnSelect.addEventListener("click", () => {
            state.selectedId = loc.id;
            renderAll();
            centerOnCoord(loc.x, loc.y, 2.2);
          });

          const rmBtn = document.createElement("button");
          rmBtn.type = "button";
          rmBtn.className = "btn btn-sm pz-route-rm";
          rmBtn.setAttribute("aria-label", `Remove ${loc.name}`);
          rmBtn.textContent = "×";
          rmBtn.addEventListener("click", () => {
            state.route = state.route.filter((id) => id !== loc.id);
            persistRoute();
            renderRoutePanel();
            renderRouteOverlay();
            renderInspector();
          });

          li.appendChild(btnSelect);
          li.appendChild(rmBtn);
          routeList.appendChild(li);
        });
      }
    }

    function renderAll() {
      const visible = filterLocations(locations, state.filters);
      const visibleIds = new Set(visible.map((l) => l.id));
      if (visible.length && !visibleIds.has(state.selectedId)) {
        state.selectedId = visible[0].id;
      }

      if (visibleCountEl) {
        visibleCountEl.textContent = `Showing ${visible.length} of ${locations.length} locations`;
      }
      if (listCountEl) {
        listCountEl.textContent = `${visible.length} location${visible.length === 1 ? "" : "s"}`;
      }

      // Sync SVG pins
      const pinEls = root.querySelectorAll("[data-pz-pin]");
      pinEls.forEach((el) => {
        const id = el.getAttribute("data-pz-pin");
        const isVis = visibleIds.has(id);
        const isSel = id === state.selectedId;
        el.classList.toggle("is-hidden", !isVis);
        el.classList.toggle("is-selected", isSel);
      });

      // Sync location cards grid
      if (locGrid) {
        locGrid.textContent = "";
        if (!visible.length) {
          const empty = document.createElement("div");
          empty.className = "empty";
          empty.textContent = "No Build 42 locations match your current filters. Clear search or switch town to All.";
          locGrid.appendChild(empty);
        } else {
          visible.forEach((loc) => {
            const card = document.createElement("article");
            card.className = `pz-loc-card${loc.id === state.selectedId ? " is-selected" : ""}`;
            card.setAttribute("data-pz-card", loc.id);

            const top = document.createElement("div");
            top.className = "between";
            const townSpan = document.createElement("span");
            townSpan.className = "tiny muted";
            townSpan.textContent = `${townName(loc.town)} · ${catLabel(loc.category)}`;
            const densSpan = document.createElement("span");
            densSpan.className = `badge ${densityBadgeClass(loc.density)}`;
            densSpan.textContent = loc.density;
            top.appendChild(townSpan);
            top.appendChild(densSpan);

            const h3 = document.createElement("h3");
            h3.textContent = loc.name;

            const coords = document.createElement("p");
            coords.className = "mono tiny muted";
            coords.textContent = `X: ${loc.x} · Y: ${loc.y}${loc.b42New ? " · B42 New" : ""}`;

            const lootP = document.createElement("p");
            lootP.className = "small muted";
            lootP.textContent = loc.loot;

            const actions = document.createElement("div");
            actions.className = "pz-card-actions";
            const inspectBtn = document.createElement("button");
            inspectBtn.type = "button";
            inspectBtn.className = "btn btn-sm";
            inspectBtn.textContent = "Inspect Pin";
            inspectBtn.addEventListener("click", () => {
              state.selectedId = loc.id;
              renderAll();
              centerOnCoord(loc.x, loc.y, 2.2);
            });

            const addBtn = document.createElement("button");
            addBtn.type = "button";
            addBtn.className = "btn btn-sm";
            addBtn.textContent = state.route.includes(loc.id) ? "In Route ✓" : "+ Route";
            addBtn.addEventListener("click", () => {
              if (state.route.includes(loc.id)) {
                state.route = state.route.filter((id) => id !== loc.id);
              } else {
                state.route = [...state.route, loc.id];
              }
              persistRoute();
              renderAll();
            });

            actions.appendChild(inspectBtn);
            actions.appendChild(addBtn);

            card.appendChild(top);
            card.appendChild(h3);
            card.appendChild(coords);
            card.appendChild(lootP);
            card.appendChild(actions);
            locGrid.appendChild(card);
          });
        }
      }

      renderInspector();
      renderRoutePanel();
      renderRouteOverlay();
    }

    // Bind filter events
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.filters.query = searchInput.value;
        renderAll();
      });
    }
    if (townSelect) {
      townSelect.addEventListener("change", () => {
        state.filters.town = townSelect.value;
        renderAll();
        const t = townById.get(townSelect.value);
        if (t) centerOnCoord(t.x, t.y, 2.0);
        else {
          state.view = { ...BASE_VIEW };
          applyViewBox();
        }
      });
    }
    if (densitySelect) {
      densitySelect.addEventListener("change", () => {
        state.filters.density = densitySelect.value;
        renderAll();
      });
    }
    if (b42Checkbox) {
      b42Checkbox.addEventListener("change", () => {
        state.filters.b42Only = b42Checkbox.checked;
        renderAll();
      });
    }
    catButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextCat = btn.getAttribute("data-pz-cat") || "all";
        state.filters.category = nextCat;
        catButtons.forEach((b) => {
          const active = b.getAttribute("data-pz-cat") === nextCat;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderAll();
      });
    });

    // Bind SVG pin clicks & keyboard selection
    root.querySelectorAll("[data-pz-pin]").forEach((pin) => {
      const selectPin = () => {
        const id = pin.getAttribute("data-pz-pin");
        if (id && byId.has(id)) {
          state.selectedId = id;
          renderAll();
          const loc = byId.get(id);
          announce(`Selected ${loc.name} (${loc.x}, ${loc.y}).`);
        }
      };
      pin.addEventListener("click", selectPin);
      pin.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectPin();
        }
      });
    });

    // Pan & live cursor coords on SVG
    if (svg) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let startViewX = 0;
      let startViewY = 0;

      const clientToSvgPoint = (clientX, clientY) => {
        const rect = svg.getBoundingClientRect();
        if (!rect.width || !rect.height) return { sx: 500, sy: 320 };
        const rx = (clientX - rect.left) / rect.width;
        const ry = (clientY - rect.top) / rect.height;
        return {
          sx: state.view.x + rx * state.view.w,
          sy: state.view.y + ry * state.view.h,
        };
      };

      svg.addEventListener("pointerdown", (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest("[data-pz-pin]")) return;
        dragging = true;
        startX = ev.clientX;
        startY = ev.clientY;
        startViewX = state.view.x;
        startViewY = state.view.y;
        svg.classList.add("is-dragging");
      });

      svg.addEventListener("pointermove", (ev) => {
        const pt = clientToSvgPoint(ev.clientX, ev.clientY);
        if (cursorCoordsEl) {
          cursorCoordsEl.textContent = `Cursor: X ${svgToCoordX(pt.sx)} · Y ${svgToCoordY(pt.sy)}`;
        }
        if (!dragging) return;
        const rect = svg.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = ((ev.clientX - startX) / rect.width) * state.view.w;
        const dy = ((ev.clientY - startY) / rect.height) * state.view.h;
        state.view.x = startViewX - dx;
        state.view.y = startViewY - dy;
        applyViewBox();
      });

      const stopDrag = () => {
        dragging = false;
        svg.classList.remove("is-dragging");
      };
      svg.addEventListener("pointerup", stopDrag);
      svg.addEventListener("pointerleave", stopDrag);
    }

    if (zoomInBtn) zoomInBtn.addEventListener("click", () => zoomBy(1.35));
    if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => zoomBy(1 / 1.35));
    if (zoomResetBtn) {
      zoomResetBtn.addEventListener("click", () => {
        state.view = { ...BASE_VIEW };
        applyViewBox();
      });
    }

    if (copyTpBtn) {
      copyTpBtn.addEventListener("click", () => {
        const loc = byId.get(state.selectedId);
        if (!loc) return;
        const cmd = teleportCommand(loc);
        copyText(cmd).then(() => announce(`Copied teleport command: ${cmd}`));
      });
    }

    if (toggleRouteBtn) {
      toggleRouteBtn.addEventListener("click", () => {
        const loc = byId.get(state.selectedId);
        if (!loc) return;
        if (state.route.includes(loc.id)) {
          state.route = state.route.filter((id) => id !== loc.id);
          announce(`Removed ${loc.name} from My B42 Spawn Route.`);
        } else {
          state.route = [...state.route, loc.id];
          announce(`Added ${loc.name} to My B42 Spawn Route (${state.route.length} stops).`);
        }
        persistRoute();
        renderAll();
      });
    }

    if (focusPinBtn) {
      focusPinBtn.addEventListener("click", () => {
        const loc = byId.get(state.selectedId);
        if (!loc) return;
        centerOnCoord(loc.x, loc.y, 2.5);
        announce(`Centered map on ${loc.name}.`);
      });
    }

    presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-pz-preset");
        const preset = presets.find((p) => p.id === pid);
        if (!preset) return;
        state.route = preset.stops.filter((id) => validIds.has(id));
        if (state.route[0]) state.selectedId = state.route[0];
        persistRoute();
        presetButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderAll();
        const first = byId.get(state.selectedId);
        if (first) centerOnCoord(first.x, first.y, 1.8);
        announce(`Loaded preset: ${preset.name} (${state.route.length} stops).`);
      });
    });

    if (routeClearBtn) {
      routeClearBtn.addEventListener("click", () => {
        state.route = [];
        persistRoute();
        presetButtons.forEach((b) => b.classList.remove("is-active"));
        renderAll();
        announce("Cleared spawn route.");
      });
    }

    if (copyMdBtn) {
      copyMdBtn.addEventListener("click", () => {
        const md = buildRouteMarkdown(state.route, byId, townName, globalScope.location?.origin);
        copyText(md).then(() => announce(`Copied Markdown route checklist (${state.route.length} stops).`));
      });
    }

    if (exportJsonBtn) {
      exportJsonBtn.addEventListener("click", () => {
        const jsonText = buildRouteJson(state.route, byId);
        downloadFile("pz-b42-spawn-route.json", jsonText, "application/json;charset=utf-8");
        announce(`Exported pz-b42-spawn-route.json (${state.route.length} stops).`);
      });
    }

    if (copyShareBtn) {
      copyShareBtn.addEventListener("click", () => {
        const shareUrl = buildShareUrl(state, globalScope.location?.origin);
        try {
          globalScope.history?.replaceState(null, "", encodeRouteHash(state));
        } catch {
          // Ignore history restrictions
        }
        copyText(shareUrl).then(() => announce("Copied #b42= share link to clipboard."));
      });
    }

    applyViewBox();
    renderAll();
  }

  globalScope.PzB42Map = {
    coordToSvgX,
    coordToSvgY,
    svgToCoordX,
    svgToCoordY,
    teleportCommand,
    filterLocations,
    routeDistanceTiles,
    encodeRouteHash,
    decodeRouteHash,
    buildShareUrl,
    buildRouteMarkdown,
    buildRouteJson,
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mountApp);
    } else {
      mountApp();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
