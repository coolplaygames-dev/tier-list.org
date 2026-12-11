// Pure-browser Fate/Grand Order (FGO) Material Simulator & Servant Planner.
// Zero inline styles, zero innerHTML, 100% client-side with #fgo= URL hash sharing.

(function initFgoSim(globalScope) {
  "use strict";

  const STORAGE_KEY = "tl_fgo_mat_sim_v1";
  const AP_PER_APPLE = 140;

  function clampInt(val, min, max, fallback) {
    const n = Math.floor(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function normalizeQueueItem(item) {
    const ascFrom = clampInt(item?.ascFrom, 0, 4, 0);
    const ascTo = clampInt(item?.ascTo, ascFrom, 4, 4);
    const s1From = clampInt(item?.s1From, 1, 10, 1);
    const s1To = clampInt(item?.s1To, s1From, 10, 10);
    const s2From = clampInt(item?.s2From, 1, 10, 1);
    const s2To = clampInt(item?.s2To, s2From, 10, 10);
    const s3From = clampInt(item?.s3From, 1, 10, 1);
    const s3To = clampInt(item?.s3To, s3From, 10, 10);
    const apFrom = clampInt(item?.apFrom, 0, 10, 0);
    const apTo = clampInt(item?.apTo, apFrom, 10, 0);
    return {
      id: String(item?.id || ""),
      ascFrom,
      ascTo,
      s1From,
      s1To,
      s2From,
      s2To,
      s3From,
      s3To,
      apFrom,
      apTo,
    };
  }

  function addMats(target, recipe) {
    if (!recipe) return;
    for (const [matId, qty] of Object.entries(recipe)) {
      target[matId] = (target[matId] || 0) + Number(qty || 0);
    }
  }

  function calculateTotals(queue, inventory, data) {
    const servantById = new Map((data?.servants || []).map((s) => [s.id, s]));
    const qpTables = data?.qpTables || {};
    const materials = data?.materials || {};

    let totalQp = 0;
    const needed = {};

    (queue || []).forEach((raw) => {
      const item = normalizeQueueItem(raw);
      const servant = servantById.get(item.id);
      if (!servant) return;
      const qpTable = qpTables[servant.rarity] || qpTables[5];

      // Ascension stages: from -> to (stages 0..3 correspond to asc[0..3])
      for (let stage = item.ascFrom; stage < item.ascTo; stage += 1) {
        totalQp += Number(qpTable?.asc?.[stage] || 0);
        addMats(needed, servant.asc?.[stage]);
      }

      // 3 Active Skills (levels 1..10; upgrade lv -> lv+1 uses skill[lv+1] and skillQp[lv-1])
      const skillPairs = [
        [item.s1From, item.s1To],
        [item.s2From, item.s2To],
        [item.s3From, item.s3To],
      ];
      skillPairs.forEach(([fromLv, toLv]) => {
        for (let lv = fromLv; lv < toLv; lv += 1) {
          const targetLv = lv + 1;
          totalQp += Number(qpTable?.skill?.[lv - 1] || 0);
          addMats(needed, servant.skill?.[targetLv]);
        }
      });

      // Append Skill (0 means unlocked at 0 -> 1 free coin unlock; 1..10 uses append recipes & skillQp)
      if (item.apTo > item.apFrom) {
        const startLv = Math.max(1, item.apFrom);
        for (let lv = startLv; lv < item.apTo; lv += 1) {
          const targetLv = lv + 1;
          totalQp += Number(qpTable?.skill?.[lv - 1] || 0);
          addMats(needed, servant.append?.[targetLv]);
        }
      }
    });

    const rows = Object.entries(needed)
      .filter(([, qty]) => qty > 0)
      .map(([matId, required]) => {
        const meta = materials[matId] || { id: matId, name: matId, rarity: "Bronze", node: "Free Quest", apPerDrop: 30 };
        const owned = Math.max(0, Math.floor(Number(inventory?.[matId]) || 0));
        const deficit = Math.max(0, required - owned);
        const estAp = Math.round(deficit * (Number(meta.apPerDrop) || 0));
        return {
          id: matId,
          name: meta.name,
          rarity: meta.rarity,
          node: meta.node,
          apPerDrop: Number(meta.apPerDrop) || 0,
          required,
          owned,
          deficit,
          estAp,
        };
      })
      .sort((a, b) => {
        if (a.id === "lore") return -1;
        if (b.id === "lore") return 1;
        return b.deficit - a.deficit || b.required - a.required || a.name.localeCompare(b.name);
      });

    const totalLores = needed.lore || 0;
    const totalEstAp = rows.reduce((sum, r) => sum + r.estAp, 0);
    const estApples = Math.ceil(totalEstAp / AP_PER_APPLE);

    return {
      servantCount: (queue || []).filter((q) => servantById.has(q.id)).length,
      totalQp,
      totalLores,
      totalEstAp,
      estApples,
      rows,
    };
  }

  function formatQp(qp) {
    const val = Number(qp) || 0;
    if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(2)}B`;
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)}K`;
    return String(val);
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

  function encodePlanHash(state) {
    const q = (state?.queue || []).slice(0, 20).map((raw) => {
      const it = normalizeQueueItem(raw);
      return [it.id, it.ascFrom, it.ascTo, it.s1From, it.s1To, it.s2From, it.s2To, it.s3From, it.s3To, it.apFrom, it.apTo];
    });
    const inv = {};
    for (const [k, v] of Object.entries(state?.inventory || {})) {
      const n = Math.max(0, Math.floor(Number(v) || 0));
      if (n > 0) inv[String(k).slice(0, 24)] = n;
    }
    return `#fgo=${toBase64Url(JSON.stringify({ v: 1, q, inv }))}`;
  }

  function decodePlanHash(hash, validServantIds) {
    const raw = String(hash || "");
    const idx = raw.indexOf("#fgo=");
    if (idx < 0) return null;
    const encoded = raw.slice(idx + 5).split("&")[0];
    if (!encoded || encoded.length > 8192) return null;
    try {
      const parsed = JSON.parse(fromBase64Url(encoded));
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.q)) return null;
      const queue = parsed.q
        .filter((row) => Array.isArray(row) && typeof row[0] === "string" && (!validServantIds || validServantIds.has(row[0])))
        .map((row) =>
          normalizeQueueItem({
            id: row[0],
            ascFrom: row[1],
            ascTo: row[2],
            s1From: row[3],
            s1To: row[4],
            s2From: row[5],
            s2To: row[6],
            s3From: row[7],
            s3To: row[8],
            apFrom: row[9],
            apTo: row[10],
          }),
        );
      const inventory = {};
      if (parsed.inv && typeof parsed.inv === "object") {
        for (const [k, v] of Object.entries(parsed.inv)) {
          const n = Math.max(0, Math.floor(Number(v) || 0));
          if (n > 0) inventory[String(k).slice(0, 24)] = n;
        }
      }
      return { queue, inventory };
    } catch {
      return null;
    }
  }

  function buildShareUrl(state, origin) {
    const base = String(origin || "https://tier-list.org").replace(/\/+$/, "");
    return `${base}/fgo-material-simulator${encodePlanHash(state)}`;
  }

  function buildMarkdownPlan(state, result, data, origin) {
    const servantById = new Map((data?.servants || []).map((s) => [s.id, s]));
    const lines = [
      "# FGO Material Farming Plan",
      "",
      `Servants: ${result.servantCount} | Total QP: ${result.totalQp.toLocaleString("en-US")} (${formatQp(result.totalQp)}) | Crystallized Lores: ${result.totalLores} | Est. AP: ${result.totalEstAp.toLocaleString("en-US")} (~${result.estApples} Golden Apples)`,
      "",
      "## Planned Servants",
    ];
    (state.queue || []).forEach((it) => {
      const s = servantById.get(it.id);
      if (!s) return;
      lines.push(
        `- **${s.name}** (${s.rarity}★ ${s.cls}): Asc ${it.ascFrom}->${it.ascTo} | Skills ${it.s1From}/${it.s2From}/${it.s3From} -> ${it.s1To}/${it.s2To}/${it.s3To} | Append ${it.apFrom}->${it.apTo}`,
      );
    });
    lines.push("", "## Material Deficit & Best Free Quests");
    const missing = result.rows.filter((r) => r.deficit > 0);
    if (!missing.length) {
      lines.push("- All required materials are covered by your current inventory!");
    } else {
      missing.forEach((r) => {
        lines.push(
          `- **${r.name}**: Need ${r.required}, Owned ${r.owned}, **Deficit ${r.deficit}** — Best Node: ${r.node}${r.estAp ? ` (~${r.estAp} AP)` : ""}`,
        );
      });
    }
    lines.push("", `Share Link: ${buildShareUrl(state, origin)}`);
    return lines.join("\n");
  }

  function buildJsonPlan(state, result) {
    return JSON.stringify(
      {
        game: "Fate/Grand Order",
        generatedAt: new Date().toISOString(),
        summary: {
          servantCount: result.servantCount,
          totalQp: result.totalQp,
          totalLores: result.totalLores,
          totalEstAp: result.totalEstAp,
          estGoldenApples: result.estApples,
        },
        queue: state.queue,
        materials: result.rows,
      },
      null,
      2,
    );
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

  function makeSelect(min, max, value, ariaLabel, onChange) {
    const sel = document.createElement("select");
    sel.className = "input fgo-mini-sel mono";
    sel.setAttribute("aria-label", ariaLabel);
    for (let v = min; v <= max; v += 1) {
      const opt = document.createElement("option");
      opt.value = String(v);
      opt.textContent = String(v);
      if (v === value) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener("change", () => onChange(Number(sel.value)));
    return sel;
  }

  function mountApp() {
    if (typeof document === "undefined") return;
    const root = document.querySelector("[data-fgo-app]");
    if (!root) return;
    const seedEl = root.querySelector("[data-fgo-seed]");
    if (!seedEl) return;

    let data;
    try {
      data = JSON.parse(seedEl.textContent || "{}");
    } catch {
      return;
    }

    const servants = Array.isArray(data.servants) ? data.servants : [];
    const presets = Array.isArray(data.presets) ? data.presets : [];
    const servantById = new Map(servants.map((s) => [s.id, s]));
    const validIds = new Set(servantById.keys());

    const queueEl = root.querySelector("[data-fgo-queue]");
    const matTbody = root.querySelector("[data-fgo-mat-tbody]");
    const catalogEl = root.querySelector("[data-fgo-catalog]");
    const catalogCountEl = root.querySelector("[data-fgo-catalog-count]");
    const searchInput = root.querySelector("[data-fgo-search]");
    const classSelect = root.querySelector("[data-fgo-class]");
    const deficitOnlyCheckbox = root.querySelector("[data-fgo-deficit-only]");
    const statusEl = root.querySelector("[data-fgo-status]");

    const kpiServants = root.querySelector("[data-fgo-kpi-servants]");
    const kpiQp = root.querySelector("[data-fgo-kpi-qp]");
    const kpiLores = root.querySelector("[data-fgo-kpi-lores]");
    const kpiAp = root.querySelector("[data-fgo-kpi-ap]");

    const presetBtns = [...root.querySelectorAll("[data-fgo-preset]")];
    const clearQueueBtn = root.querySelector("[data-fgo-clear-queue]");
    const resetInvBtn = root.querySelector("[data-fgo-reset-inv]");
    const copyMdBtn = root.querySelector("[data-fgo-copy-md]");
    const exportJsonBtn = root.querySelector("[data-fgo-export-json]");
    const copyShareBtn = root.querySelector("[data-fgo-copy-share]");

    const state = {
      queue: [],
      inventory: {},
      deficitOnly: false,
      search: "",
      cls: "all",
    };

    const fromHash = decodePlanHash(globalScope.location?.hash || "", validIds);
    if (fromHash && fromHash.queue.length) {
      state.queue = fromHash.queue;
      state.inventory = fromHash.inventory;
    } else {
      try {
        const saved = JSON.parse(globalScope.localStorage?.getItem(STORAGE_KEY) || "null");
        if (saved && Array.isArray(saved.queue) && saved.queue.length) {
          state.queue = saved.queue.filter((it) => validIds.has(it.id)).map(normalizeQueueItem);
          state.inventory = saved.inventory && typeof saved.inventory === "object" ? saved.inventory : {};
        }
      } catch {
        // Ignore storage errors
      }
      if (!state.queue.length && presets[0]) {
        state.queue = presets[0].queue.map(normalizeQueueItem);
      }
    }

    function persist() {
      try {
        globalScope.localStorage?.setItem(
          STORAGE_KEY,
          JSON.stringify({ queue: state.queue, inventory: state.inventory }),
        );
      } catch {
        // Ignore storage errors
      }
    }

    function announce(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function renderCatalog() {
      if (!catalogEl) return;
      const q = state.search.trim().toLowerCase();
      const filtered = servants.filter((s) => {
        if (state.cls !== "all" && s.cls !== state.cls) return false;
        if (q) {
          const hay = `${s.name} ${s.cls} ${s.role} ${s.rarity} star`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (catalogCountEl) catalogCountEl.textContent = `${filtered.length} available`;
      catalogEl.textContent = "";
      if (!filtered.length) {
        const p = document.createElement("p");
        p.className = "small muted";
        p.textContent = "No matching Servants. Clear search or pick All Classes.";
        catalogEl.appendChild(p);
        return;
      }
      const inQueueIds = new Set(state.queue.map((it) => it.id));
      filtered.forEach((s) => {
        const row = document.createElement("div");
        row.className = "fgo-cat-row";
        const info = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = s.name;
        const meta = document.createElement("span");
        meta.className = "tiny muted";
        meta.textContent = `${s.rarity}★ ${s.cls} · ${s.role}`;
        info.appendChild(strong);
        info.appendChild(meta);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-sm";
        btn.setAttribute("data-fgo-add", s.id);
        const already = inQueueIds.has(s.id);
        btn.textContent = already ? "Added ✓" : "+ Add";
        btn.disabled = already;
        btn.addEventListener("click", () => {
          if (state.queue.some((it) => it.id === s.id)) return;
          state.queue.push(
            normalizeQueueItem({
              id: s.id,
              ascFrom: 0,
              ascTo: 4,
              s1From: 1,
              s1To: 10,
              s2From: 1,
              s2To: 10,
              s3From: 1,
              s3To: 10,
              apFrom: 0,
              apTo: 1,
            }),
          );
          persist();
          renderAll();
          announce(`Added ${s.name} to your Servant queue.`);
        });

        row.appendChild(info);
        row.appendChild(btn);
        catalogEl.appendChild(row);
      });
    }

    function renderQueue() {
      if (!queueEl) return;
      queueEl.textContent = "";
      if (!state.queue.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = "Your planning queue is empty. Load a looping team preset above or click + Add on any Servant.";
        queueEl.appendChild(empty);
        return;
      }

      state.queue.forEach((item, index) => {
        const s = servantById.get(item.id);
        if (!s) return;
        const card = document.createElement("article");
        card.className = "fgo-q-item";
        card.setAttribute("data-fgo-q-id", s.id);

        const head = document.createElement("div");
        head.className = "fgo-q-head";
        const titleWrap = document.createElement("div");
        const h3 = document.createElement("h3");
        h3.textContent = s.name;
        const sub = document.createElement("span");
        sub.className = "tiny muted";
        sub.textContent = `${s.rarity}★ ${s.cls} · ${s.role}`;
        titleWrap.appendChild(h3);
        titleWrap.appendChild(sub);

        const headActions = document.createElement("div");
        headActions.className = "fgo-actions";
        const maxBtn = document.createElement("button");
        maxBtn.type = "button";
        maxBtn.className = "btn btn-sm";
        maxBtn.textContent = "Max 10/10/10";
        maxBtn.addEventListener("click", () => {
          state.queue[index] = normalizeQueueItem({
            ...item,
            ascTo: 4,
            s1To: 10,
            s2To: 10,
            s3To: 10,
          });
          persist();
          renderAll();
        });
        const rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "btn btn-sm btn-danger";
        rmBtn.textContent = "Remove";
        rmBtn.addEventListener("click", () => {
          state.queue.splice(index, 1);
          persist();
          renderAll();
          announce(`Removed ${s.name} from queue.`);
        });
        headActions.appendChild(maxBtn);
        headActions.appendChild(rmBtn);
        head.appendChild(titleWrap);
        head.appendChild(headActions);

        const grid = document.createElement("div");
        grid.className = "fgo-q-controls";

        const pairs = [
          ["Ascension", "ascFrom", "ascTo", 0, 4],
          ["Skill 1", "s1From", "s1To", 1, 10],
          ["Skill 2", "s2From", "s2To", 1, 10],
          ["Skill 3", "s3From", "s3To", 1, 10],
          ["Append", "apFrom", "apTo", 0, 10],
        ];

        pairs.forEach(([label, fromKey, toKey, min, max]) => {
          const grp = document.createElement("div");
          grp.className = "fgo-range-pair";
          const lbl = document.createElement("span");
          lbl.className = "tiny muted";
          lbl.textContent = label;
          const row = document.createElement("div");
          row.className = "fgo-pair-inputs";
          const fromSel = makeSelect(min, max, item[fromKey], `${s.name} ${label} current`, (val) => {
            const next = { ...state.queue[index], [fromKey]: val };
            if (next[toKey] < val) next[toKey] = val;
            state.queue[index] = normalizeQueueItem(next);
            persist();
            renderAll();
          });
          const arrow = document.createElement("span");
          arrow.className = "tiny muted";
          arrow.textContent = "→";
          const toSel = makeSelect(min, max, item[toKey], `${s.name} ${label} target`, (val) => {
            const next = { ...state.queue[index], [toKey]: val };
            if (next[fromKey] > val) next[fromKey] = val;
            state.queue[index] = normalizeQueueItem(next);
            persist();
            renderAll();
          });
          row.appendChild(fromSel);
          row.appendChild(arrow);
          row.appendChild(toSel);
          grp.appendChild(lbl);
          grp.appendChild(row);
          grid.appendChild(grp);
        });

        card.appendChild(head);
        card.appendChild(grid);
        queueEl.appendChild(card);
      });
    }

    function renderMaterialsAndKpis() {
      const result = calculateTotals(state.queue, state.inventory, data);
      if (kpiServants) kpiServants.textContent = String(result.servantCount);
      if (kpiQp) kpiQp.textContent = `${formatQp(result.totalQp)} QP`;
      if (kpiLores) kpiLores.textContent = String(result.totalLores);
      if (kpiAp) {
        const apLabel = result.totalEstAp >= 10000 ? `${(result.totalEstAp / 1000).toFixed(1)}K AP` : `${result.totalEstAp.toLocaleString("en-US")} AP`;
        kpiAp.textContent = `${apLabel} · ${result.estApples}🍎`;
      }

      if (!matTbody) return;
      matTbody.textContent = "";
      const visibleRows = state.deficitOnly ? result.rows.filter((r) => r.deficit > 0) : result.rows;
      if (!visibleRows.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 7;
        td.className = "small muted";
        td.textContent = state.queue.length
          ? "Zero missing materials — your owned inventory covers every planned upgrade!"
          : "Add a Servant or load a looping preset to calculate required materials.";
        tr.appendChild(td);
        matTbody.appendChild(tr);
        return;
      }

      visibleRows.forEach((row) => {
        const tr = document.createElement("tr");
        if (row.deficit === 0) tr.className = "fgo-row-done";

        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = row.name;

        const tdRar = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = `badge fgo-rar-${row.rarity.toLowerCase()}`;
        badge.textContent = row.rarity;
        tdRar.appendChild(badge);

        const tdNeed = document.createElement("td");
        tdNeed.className = "num";
        tdNeed.textContent = String(row.required);

        const tdOwned = document.createElement("td");
        const invInput = document.createElement("input");
        invInput.type = "number";
        invInput.min = "0";
        invInput.max = "99999";
        invInput.value = String(row.owned);
        invInput.className = "input mono fgo-inv-input";
        invInput.setAttribute("aria-label", `Owned ${row.name}`);
        invInput.setAttribute("data-fgo-inv", row.id);
        invInput.addEventListener("change", () => {
          const val = Math.max(0, Math.floor(Number(invInput.value) || 0));
          state.inventory[row.id] = val;
          persist();
          renderMaterialsAndKpis();
        });
        tdOwned.appendChild(invInput);

        const tdDef = document.createElement("td");
        tdDef.className = `num ${row.deficit > 0 ? "fgo-def-miss" : "fgo-def-ok"}`;
        tdDef.textContent = row.deficit > 0 ? `-${row.deficit}` : "Done ✓";

        const tdNode = document.createElement("td");
        tdNode.className = "small";
        tdNode.textContent = row.node;

        const tdAp = document.createElement("td");
        tdAp.className = "num";
        tdAp.textContent = row.id === "lore" ? "Event" : row.estAp > 0 ? `${row.estAp.toLocaleString("en-US")} AP` : "0 AP";

        tr.appendChild(th);
        tr.appendChild(tdRar);
        tr.appendChild(tdNeed);
        tr.appendChild(tdOwned);
        tr.appendChild(tdDef);
        tr.appendChild(tdNode);
        tr.appendChild(tdAp);
        matTbody.appendChild(tr);
      });
    }

    function renderAll() {
      renderQueue();
      renderCatalog();
      renderMaterialsAndKpis();
    }

    // Bind events
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-fgo-preset");
        const preset = presets.find((p) => p.id === pid);
        if (!preset) return;
        state.queue = preset.queue.map(normalizeQueueItem);
        presetBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        persist();
        renderAll();
        announce(`Loaded ${preset.name} (${state.queue.length} Servants).`);
      });
    });

    if (clearQueueBtn) {
      clearQueueBtn.addEventListener("click", () => {
        state.queue = [];
        presetBtns.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        persist();
        renderAll();
        announce("Cleared Servant queue.");
      });
    }

    if (resetInvBtn) {
      resetInvBtn.addEventListener("click", () => {
        state.inventory = {};
        persist();
        renderMaterialsAndKpis();
        announce("Reset owned material inventory to 0.");
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.search = searchInput.value;
        renderCatalog();
      });
    }
    if (classSelect) {
      classSelect.addEventListener("change", () => {
        state.cls = classSelect.value;
        renderCatalog();
      });
    }
    if (deficitOnlyCheckbox) {
      deficitOnlyCheckbox.addEventListener("change", () => {
        state.deficitOnly = deficitOnlyCheckbox.checked;
        renderMaterialsAndKpis();
      });
    }

    if (copyMdBtn) {
      copyMdBtn.addEventListener("click", () => {
        const result = calculateTotals(state.queue, state.inventory, data);
        const md = buildMarkdownPlan(state, result, data, globalScope.location?.origin);
        copyText(md).then(() => announce(`Copied Markdown farming plan (${result.servantCount} Servants).`));
      });
    }

    if (exportJsonBtn) {
      exportJsonBtn.addEventListener("click", () => {
        const result = calculateTotals(state.queue, state.inventory, data);
        const text = buildJsonPlan(state, result);
        downloadFile("fgo-material-plan.json", text, "application/json;charset=utf-8");
        announce(`Exported fgo-material-plan.json (${result.servantCount} Servants).`);
      });
    }

    if (copyShareBtn) {
      copyShareBtn.addEventListener("click", () => {
        const shareUrl = buildShareUrl(state, globalScope.location?.origin);
        try {
          globalScope.history?.replaceState(null, "", encodePlanHash(state));
        } catch {
          // Ignore history restrictions
        }
        copyText(shareUrl).then(() => announce("Copied #fgo= share link to clipboard."));
      });
    }

    renderAll();
  }

  globalScope.FgoMaterialSimulator = {
    normalizeQueueItem,
    calculateTotals,
    formatQp,
    encodePlanHash,
    decodePlanHash,
    buildShareUrl,
    buildMarkdownPlan,
    buildJsonPlan,
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mountApp);
    } else {
      mountApp();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
