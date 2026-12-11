/* Tier List maker. No framework, no build step. The server renders the initial
   board; this script only takes over when it is present. */
(() => {
  "use strict";

  const root = document.querySelector("[data-maker]");
  if (!root) return;
  const t = (message, values = {}) => message.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

  const dataNode = root.querySelector("[data-maker-data]");
  if (!dataNode) return;
  let initial;
  try {
    initial = JSON.parse(dataNode.textContent);
  } catch {
    return;
  }

  const boardEl = root.querySelector("[data-maker-board]");
  const poolEl = root.querySelector("[data-maker-pool]");
  const filterEl = root.querySelector("[data-maker-filter]");
  const tagBarEl = root.querySelector("[data-maker-tags]");
  let poolFilter = "";
  let activeTag = "";
  const titleEl = root.querySelector("[data-maker-title]");
  const statusEl = root.querySelector("[data-maker-status]");
  const selectionEl = root.querySelector("[data-maker-selection]");
  const selectionBar = root.querySelector("[data-maker-selection-bar]");
  const shareEl = root.querySelector("[data-maker-share]");
  const shareInput = root.querySelector("[data-maker-share-url]");
  const shareImageButton = root.querySelector("[data-maker-share-image]");
  const nextEl = root.querySelector("[data-maker-next]");
  const upsellEl = root.querySelector("[data-maker-upsell]");
  const nudgeEl = root.querySelector("[data-maker-nudge]");
  const nudgeProEl = nudgeEl?.querySelector("[data-nudge-pro]");
  const nudgeLoginEl = nudgeEl?.querySelector("[data-nudge-login]");
  const nudgeBoardLink = nudgeEl?.querySelector("[data-nudge-board]");
  const agreementEl = root.querySelector("[data-maker-agreement]");
  const agreementScoreEl = agreementEl?.querySelector("[data-agreement-score]");
  const agreementTakeEl = agreementEl?.querySelector("[data-agreement-take]");
  const agreementCopyBtn = agreementEl?.querySelector("[data-agreement-copy]");
  let exportedImage = null;
  const openLink = root.querySelector("[data-maker-open]");
  // A button, not an <a>: until a board is saved there is no URL to link to,
  // and an <a> without href is not crawlable and reads as a broken link.
  if (openLink) {
    openLink.addEventListener("click", () => {
      if (openLink.dataset.url) window.open(openLink.dataset.url, "_blank", "noopener");
    });
  }
  const addForm = root.querySelector("[data-maker-add]");
  const newItemInput = root.querySelector("[data-maker-new]");
  const fileInput = root.querySelector("[data-maker-files]");
  const palette = ["s", "a", "b", "c", "d", "f"];
  const namesToggle = root.querySelector("[data-maker-names]");
  const compactToggle = root.querySelector("[data-maker-compact]");
  const proLink = root.querySelector("[data-maker-pro]");
  const proNote = root.querySelector("[data-maker-pro-note]");
  const draftHintEl = root.querySelector("[data-maker-draft-hint]");
  const transparentWrap = root.querySelector("[data-maker-transparent-wrap]");
  const transparentToggle = root.querySelector("[data-maker-transparent]");
  const unrankedCount = root.querySelector("[data-maker-unranked-count]");
  const signupEl = root.querySelector("[data-maker-signup]");
  const signupClose = root.querySelector("[data-maker-signup-close]");
  const dialogEl = root.querySelector("[data-tier-dialog]");
  const tierNameInput = root.querySelector("[data-tier-name]");
  const tierColorInputs = dialogEl ? [...dialogEl.querySelectorAll('input[name="tier-color"]')] : [];
  let dialogIndex = -1;

  let state = clone(initial);
  let history = [];
  let selected = null;
  let currentId = initial.listId || "";
  let currentToken = "";
  try {
    currentToken = initial.listId ? localStorage.getItem(`tl:edit:${initial.listId}`) || "" : "";
  } catch {
    // A blocked storage API loses the anonymous capability, not the board ID.
  }
  let busy = false;
  let activated = false;
  let started = false;
  let rankedMoves = 0;
  let agreementViewed = false;
  let recentMoved = [];
  let lastAgreement = null;
  const standardTiers = ["S", "A", "B", "C", "D", "F"];
  const baselineMap = (() => {
    const map = new Map();
    if (initial.baseline && typeof initial.baseline === "object") {
      for (const [name, tier] of Object.entries(initial.baseline)) {
        const idx = standardTiers.indexOf(String(tier || "").trim().toUpperCase());
        if (name && idx >= 0) map.set(name.toLowerCase(), { name, tier: standardTiers[idx], idx });
      }
    } else if (initial.mode !== "edit" && initial.mode !== "remix" && Array.isArray(initial.rows)) {
      for (const row of initial.rows) {
        const idx = standardTiers.indexOf(String(row?.label || "").trim().toUpperCase());
        if (idx < 0 || !Array.isArray(row.items)) continue;
        for (const item of row.items) {
          if (item?.name) map.set(item.name.toLowerCase(), { name: item.name, tier: standardTiers[idx], idx });
        }
      }
    }
    return map.size >= 3 ? map : new Map();
  })();
  // Set by /api/entitlement, which reads the signed cookie against the ledger.
  // Until it answers, the export behaves like the free one: never draw the paid
  // file from a guess.
  let proExport = false;

  if (!state.rows || !state.rows.length) {
    state.rows = ["S", "A", "B", "C", "D", "F"].map((label) => ({ label, items: [] }));
  }
  if (!Array.isArray(state.pool)) state.pool = [];
  if (initial.mode !== "remix") restoreDraft();

  render();
  updateShare();
  bind();
  const coach = root.querySelector("[data-maker-coach]");
  const coachKey = "tier-list-coach";
  let coachSeen = false;
  try { coachSeen = sessionStorage.getItem(coachKey) === "1"; } catch { coachSeen = false; }
  // A board that arrives fully ranked has an empty tray, and an empty tray looks
  // like a broken editor: 42% of blank-board visitors place an item, while a
  // pre-ranked board converts in the low single digits. Tell those visitors the
  // move that actually exists here — tap a placed name, then a tier.
  if (coach && !coachSeen) {
    const copy = coach.querySelector("[data-maker-coach-text]");
    if (copy) {
      copy.textContent = state.pool.length
        ? t("Tap a name in the tray, then tap a tier. Saving is what publishes your order.")
        : t("Everyone is already placed. Tap a name on the board, then tap the tier you would move it to.");
    }
    coach.hidden = false;
  }
  coach?.querySelector("[data-maker-coach-close]")?.addEventListener("click", () => {
    coach.hidden = true;
    try { sessionStorage.setItem(coachKey, "1"); } catch { /* private mode still hides it */ }
  });
  // The free PNG is already in the visitor's downloads folder when this appears,
  // so the offer is a comparison against a file they are holding rather than a
  // promise. Session-scoped: dismiss it once and it stays gone for the visit.
  const upsellKey = "tier-list-upsell";
  function offerUpsell() {
    if (!upsellEl || proExport || !upsellEl.hidden) return;
    try { if (sessionStorage.getItem(upsellKey) === "1") return; } catch { /* private mode */ }
    upsellEl.hidden = false;
  }
  upsellEl?.querySelector("[data-maker-upsell-close]")?.addEventListener("click", () => {
    upsellEl.hidden = true;
    try { sessionStorage.setItem(upsellKey, "1"); } catch { /* private mode still hides it */ }
  });
  upsellEl?.querySelector("[data-maker-upsell-link]")?.addEventListener("click", () => {
    track("cta_click", { label: "export-pro" });
  });
  draftHintEl?.querySelector("[data-maker-draft-hint-close]")?.addEventListener("click", () => {
    draftHintEl.hidden = true;
  });
  draftHintEl?.querySelector("[data-maker-draft-hint-link]")?.addEventListener("click", () => {
    track("cta_click", { label: "autodraft-pro" });
  });
  proLink?.addEventListener("click", () => {
    track("cta_click", { label: "toolbar-pro" });
  });
  // The first drag is the moment the visitor has something worth keeping. GA4
  // shows 103 activations turning into 6 exports or shares in a week, so the
  // next step is offered right there instead of waiting for them to find the
  // toolbar. It is a status bar, not a modal: it never blocks the board.
  const nextKey = "tier-list-next-step";
  function nextStepHidden() {
    try { return sessionStorage.getItem(nextKey) === "1"; } catch { return false; }
  }
  function hideNextStep(remember) {
    if (!nextEl) return;
    nextEl.hidden = true;
    if (remember) { try { sessionStorage.setItem(nextKey, "1"); } catch { /* private mode */ } }
  }
  function offerNextStep() {
    if (!nextEl || nextStepHidden()) return;
    nextEl.hidden = false;
    track("next_step", { label: "shown" });
  }
  const nudgeKey = "tl:pro-nudge-shown";
  const hotBoards = [
    ["genshin-impact", "Genshin Impact"],
    ["warframe", "Warframe"],
    ["aba", "Anime Battle Arena (ABA)"],
    ["bfdi-characters", "BFDI Characters"],
    ["valorant", "Valorant"],
    ["one-piece-arcs", "One Piece Arcs"],
  ];
  function offerProNudge(trigger) {
    if (!nudgeEl || !nudgeEl.hidden) return;
    try { if (sessionStorage.getItem(nudgeKey) === "1") return; } catch { /* private mode */ }
    if (nudgeProEl) nudgeProEl.hidden = Boolean(proExport);
    if (nudgeLoginEl) nudgeLoginEl.hidden = root.dataset.signedIn === "1";
    if (nudgeBoardLink) {
      const pick = hotBoards.find(([slug]) => slug !== initial.slug) || hotBoards[0];
      nudgeBoardLink.setAttribute("href", `/tier-list/${pick[0]}`);
      nudgeBoardLink.textContent = t("Rank {name} →", { name: pick[1] });
    }
    if (nextEl) nextEl.hidden = true;
    nudgeEl.hidden = false;
    try { sessionStorage.setItem(nudgeKey, "1"); } catch { /* private mode */ }
    track("pro_nudge_shown", { label: trigger, slug: initial.slug || "blank" });
  }
  function closeProNudge() {
    if (!nudgeEl || nudgeEl.hidden) return;
    nudgeEl.hidden = true;
  }
  nudgeEl?.querySelectorAll?.("[data-nudge-close]")?.forEach((button) => {
    button.addEventListener("click", closeProNudge);
  });
  nudgeEl?.querySelectorAll?.("[data-nudge-cta]")?.forEach((link) => {
    link.addEventListener("click", () => {
      track("pro_nudge_click", { label: link.dataset.nudgeCta || "cta", slug: initial.slug || "blank" });
    });
  });
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nudgeEl && !nudgeEl.hidden) closeProNudge();
    });
  }
  root.dataset.makerReady = "true";
  const visibility = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    // `count` is the tray size. It is the one number that separates the two
    // makers that convert differently: a small tray, an empty one, or a wall.
    track("maker_open", { slug: initial.slug || "blank", count: state.pool.length });
    visibility.disconnect();
  });
  visibility.observe(root);
  loadEntitlement();

  async function loadEntitlement() {
    try {
      const response = await fetch("/api/entitlement", { headers: { accept: "application/json" } });
      const result = await response.json();
      proExport = result?.pro === true;
    } catch {
      proExport = false;
    }
    if (proExport) {
      transparentWrap?.removeAttribute("hidden");
      proLink?.setAttribute("hidden", "");
      if (proNote) proNote.hidden = true;
      if (draftHintEl) draftHintEl.hidden = true;
    } else {
      proLink?.removeAttribute("hidden");
      if (proNote) proNote.hidden = false;
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function snapshot() {
    if (!started) { started = true; track("start_maker", { slug: initial.slug || "blank" }); }
    history.push(clone(state));
    if (history.length > 30) history.shift();
    scheduleDraft();
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(draftKey()) || (!initial.slug && !currentId ? localStorage.getItem("tl:draft") : null);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (!draft || !Array.isArray(draft.rows) || !draft.rows.length || draft.rows.length > 12 || !Array.isArray(draft.pool) || typeof draft.title !== "string") return;
      if (!draft.rows.every((row) => typeof row.label === "string" && Array.isArray(row.items))) return;
      if (![...draft.pool, ...draft.rows.flatMap((row) => row.items)].every((item) => item && typeof item.name === "string")) return;
      state = draft;
      setStatus("Draft restored from this browser.");
    } catch {
      /* a broken draft is ignored */
    }
  }

  function draftKey() {
    return `tl:draft:${currentId || initial.slug || "blank"}`;
  }

  function scheduleDraft() {
    clearTimeout(scheduleDraft.timer);
    scheduleDraft.timer = setTimeout(() => {
      try {
        localStorage.setItem(draftKey(), JSON.stringify(state));
      } catch {
        /* storage may be full or disabled */
      }
    }, 250);
  }

  function setStatus(text, kind = "") {
    statusEl.textContent = t(text);
    statusEl.dataset.kind = kind;
  }

  function tierClassFor(label, index) {
    const upper = String(label).toUpperCase();
    return ["S", "A", "B", "C", "D", "F"].includes(upper)
      ? `t-${upper.toLowerCase()}`
      : `t-${palette[index % palette.length]}`;
  }

  function rowTier(row, index) {
    const color = String(row.color || "").toLowerCase();
    if (color === "none" || palette.includes(color)) return color;
    return tierClassFor(row.label, index).replace(/^t-/, "");
  }

  function chip(item, tierClass, { dim = false } = {}) {
    const name = item.name;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `item ${tierClass}${dim ? " item-dim" : ""}`;
    button.draggable = true;
    button.dataset.item = name;
    if (Array.isArray(item.tags) && item.tags.length) {
      button.dataset.tags = item.tags.join("|");
    }
    button.setAttribute("aria-label", t("Select {name}", { name }));
    if (item.image) {
      const image = document.createElement("img");
      image.className = "item-img";
      image.src = item.image;
      image.alt = "";
      image.width = 28;
      image.height = 28;
      image.loading = "lazy";
      button.append(image);
    } else {
      const badge = document.createElement("span");
      badge.className = "mono-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = (name.trim().charAt(0) || "?").toUpperCase();
      button.append(badge);
    }
    const text = document.createElement("span");
    text.textContent = name;
    button.append(text);
    return button;
  }

  function render() {
    clearExport();
    boardEl.textContent = "";
    state.rows.forEach((row, index) => {
      const rowEl = document.createElement("div");
      rowEl.className = "maker-row";
      rowEl.dataset.rowIndex = String(index);

      const tier = rowTier(row, index);
      const label = document.createElement("div");
      label.className = `tier-label t-${tier}`;
      label.dataset.rowLabel = "";
      label.tabIndex = 0;
      label.setAttribute("role", "button");
      label.setAttribute("aria-label", t("Rename tier {name}", { name: row.label }));
      const labelText = document.createElement("span");
      labelText.textContent = row.label;
      label.append(labelText);

      const items = document.createElement("div");
      items.className = "maker-items";
      items.dataset.rowItems = "";
      for (const item of row.items) {
        const dim = Boolean(activeTag && Array.isArray(item.tags) && !item.tags.includes(activeTag));
        const chipEl = chip(item, `t-${tier}`, { dim });
        if (selected === item.name) chipEl.classList.add("selected");
        items.append(chipEl);
      }
      items.addEventListener("dragover", onDragOver);
      items.addEventListener("dragleave", onDragLeave);
      items.addEventListener("drop", (event) => onDrop(event, index));
      items.addEventListener("click", (event) => {
        const chipEl = event.target.closest("[data-item]");
        if (chipEl) selectItem(chipEl.dataset.item);
      });

      const tools = document.createElement("div");
      tools.className = "maker-row-tools";
      tools.append(
        toolButton("up", "↑", t("Move {name} up", { name: row.label })),
        toolButton("down", "↓", t("Move {name} down", { name: row.label })),
      );
      const settings = document.createElement("button");
      settings.type = "button";
      settings.className = "maker-tool";
      settings.dataset.rowSettings = "";
      settings.setAttribute("aria-label", t("Edit settings for {name}", { name: row.label }));
      settings.textContent = t("Edit");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "maker-tool";
      remove.dataset.rowDelete = "";
      remove.setAttribute("aria-label", t("Delete tier {name}", { name: row.label }));
      remove.textContent = "×";
      tools.append(settings, remove);

      rowEl.append(label, items, tools);
      boardEl.append(rowEl);
    });

    poolEl.textContent = "";
    // The filter never removes anything from the board: it only decides which
    // unranked chips are drawn, so a saved list still carries the whole pool.
    const needle = poolFilter.trim().toLowerCase();
    let shown = 0;
    for (const item of state.pool) {
      if (needle && !String(item.name).toLowerCase().includes(needle)) continue;
      if (activeTag && Array.isArray(item.tags) && !item.tags.includes(activeTag)) continue;
      const chipEl = chip(item, "t-none");
      if (selected === item.name) chipEl.classList.add("selected");
      poolEl.append(chipEl);
      shown += 1;
    }
    if (!state.pool.length) {
      const empty = document.createElement("p");
      empty.className = "maker-tip";
      empty.textContent = t("Every roster item is ranked. Add your own below.");
      poolEl.append(empty);
    } else if (!shown) {
      const none = document.createElement("p");
      none.className = "maker-tip";
      none.textContent = t("No unranked item matches “{query}”.", { query: poolFilter.trim() });
      poolEl.append(none);
    }
    if (unrankedCount) unrankedCount.textContent = String(state.pool.length);
    titleEl.value = state.title;
    syncSelection();
    updateAgreement();
  }

  function updateAgreement() {
    if (!agreementEl) return;
    if (baselineMap.size < 3) {
      agreementEl.hidden = true;
      lastAgreement = null;
      return;
    }
    const compared = [];
    let movedFromBaseline = 0;
    state.rows.forEach((row, rowIndex) => {
      const upper = String(row.label || "").trim().toUpperCase();
      const stdIdx = standardTiers.indexOf(upper);
      const userIdx = stdIdx >= 0 ? stdIdx : Math.min(standardTiers.length - 1, rowIndex);
      const userTier = stdIdx >= 0 ? standardTiers[stdIdx] : (row.label || standardTiers[userIdx]);
      for (const item of row.items) {
        const base = baselineMap.get(String(item.name || "").toLowerCase());
        if (!base) continue;
        const gap = Math.abs(userIdx - base.idx);
        if (gap > 0) movedFromBaseline += 1;
        compared.push({
          name: item.name,
          userTier,
          userIdx,
          baseTier: base.tier,
          baseIdx: base.idx,
          gap,
        });
      }
    });
    if (compared.length < 3 || (rankedMoves < 3 && movedFromBaseline < 3)) {
      agreementEl.hidden = true;
      lastAgreement = null;
      return;
    }
    const matching = compared.filter((entry) => entry.gap <= 1).length;
    const score = Math.round((matching / compared.length) * 100);
    let hotTake = null;
    for (const entry of compared) {
      if (entry.gap < 1) continue;
      if (!hotTake) {
        hotTake = entry;
        continue;
      }
      if (entry.gap > hotTake.gap) {
        hotTake = entry;
      } else if (entry.gap === hotTake.gap) {
        const aRecent = recentMoved.indexOf(entry.name.toLowerCase());
        const bRecent = recentMoved.indexOf(hotTake.name.toLowerCase());
        const aScore = aRecent === -1 ? 9999 : aRecent;
        const bScore = bRecent === -1 ? 9999 : bRecent;
        if (aScore < bScore || (aScore === bScore && entry.userIdx < hotTake.userIdx)) {
          hotTake = entry;
        }
      }
    }
    lastAgreement = { score, hotTake, comparedCount: compared.length };
    if (agreementScoreEl) agreementScoreEl.textContent = `${score}%`;
    if (agreementTakeEl) {
      agreementTakeEl.textContent = hotTake
        ? t("Biggest Hot Take: {name} — Your {userTier} vs Consensus {baseTier}", {
            name: hotTake.name,
            userTier: hotTake.userTier,
            baseTier: hotTake.baseTier,
          })
        : t("100% aligned with consensus so far — move a pick across tiers to spark a hot take.");
    }
    agreementEl.hidden = false;
    if (!agreementViewed) {
      agreementViewed = true;
      track("agreement_view", { slug: initial.slug || "blank", count: score });
    }
  }

  async function copyHotTake() {
    if (!lastAgreement) return;
    const url = shareInput?.value || `${location.origin}${location.pathname}`;
    const boardTitle = state.title || "Tier List";
    const text = lastAgreement.hotTake
      ? t("My {title} hot take: {name} is {userTier}-tier (Consensus: {baseTier}) — {score}% community agreement. Rank yours: {url}", {
          title: boardTitle,
          name: lastAgreement.hotTake.name,
          userTier: lastAgreement.hotTake.userTier,
          baseTier: lastAgreement.hotTake.baseTier,
          score: lastAgreement.score,
          url,
        })
      : t("I scored {score}% community agreement on {title}. Rank yours: {url}", {
          score: lastAgreement.score,
          title: boardTitle,
          url,
        });
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Hot take copied to clipboard.");
      if (agreementCopyBtn) {
        const label = agreementCopyBtn.querySelector("[data-maker-label]") || agreementCopyBtn;
        const original = label.textContent;
        label.textContent = t("Copied!");
        setTimeout(() => { label.textContent = original; }, 1800);
      }
    } catch {
      setStatus("Could not copy automatically. Save or share your board link below.");
    }
    track("hot_take_copy", {
      slug: initial.slug || "blank",
      label: lastAgreement.hotTake ? `${lastAgreement.hotTake.userTier}-vs-${lastAgreement.hotTake.baseTier}` : "aligned",
      count: lastAgreement.score,
    });
  }

  function toolButton(action, text, label) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "maker-tool";
    button.dataset.rowAction = action;
    button.setAttribute("aria-label", label);
    button.textContent = text;
    return button;
  }

  function selectItem(name) {
    selected = selected === name ? null : name;
    syncSelection();
    setStatus(selected ? t("Selected “{name}”. Tap a tier to place it.", { name: selected }) : "Selection cleared.");
    if (selected) boardEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function syncSelection() {
    root.querySelectorAll("[data-item]").forEach((element) => {
      const active = element.dataset.item === selected;
      element.classList.toggle("selected", active);
      element.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (selectionBar) selectionBar.hidden = !selected;
    if (!selectionEl) return;
    selectionEl.textContent = selected
      ? t("Selected “{name}” — now tap S, A, B, C, D or F.", { name: selected })
      : "";
  }

  function removeByName(name) {
    for (const row of state.rows) {
      const index = row.items.findIndex((item) => item.name === name);
      if (index >= 0) return row.items.splice(index, 1)[0];
    }
    const poolIndex = state.pool.findIndex((item) => item.name === name);
    if (poolIndex >= 0) return state.pool.splice(poolIndex, 1)[0];
    return null;
  }

  function moveTo(name, targetIndex) {
    if (!name) return;
    snapshot();
    const item = removeByName(name);
    if (!item) return;
    if (targetIndex === null || targetIndex === undefined) {
      state.pool.push(item);
    } else {
      state.rows[targetIndex].items.push(item);
    }
    selected = null;
    if (Number.isInteger(targetIndex)) {
      rankedMoves += 1;
      const lower = name.toLowerCase();
      recentMoved = [lower, ...recentMoved.filter((entry) => entry !== lower)].slice(0, 30);
    }
    render();
    setStatus(t("Moved “{name}”.", { name }));
    if (Number.isInteger(targetIndex)) {
      if (!activated) {
        activated = true;
        track("maker_activate", { slug: initial.slug || "blank" });
        track("first_item_ranked", { slug: initial.slug || "blank" });
        offerNextStep();
      }
      if (rankedMoves >= 5) offerProNudge("rank_5");
    }
  }

  function onDragStart(event) {
    const chipEl = event.target.closest("[data-item]");
    if (!chipEl) return;
    event.dataTransfer.setData("text/plain", chipEl.dataset.item);
    event.dataTransfer.effectAllowed = "move";
  }

  function onDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const row = event.currentTarget.closest(".maker-row, .maker-pool");
    if (row) row.classList.add("drag-over");
  }

  function onDragLeave(event) {
    const row = event.currentTarget.closest(".maker-row, .maker-pool");
    if (row) row.classList.remove("drag-over");
  }

  function onDrop(event, rowIndex) {
    event.preventDefault();
    const row = event.currentTarget.closest(".maker-row, .maker-pool");
    if (row) row.classList.remove("drag-over");
    if (event.dataTransfer.files?.length) {
      uploadFiles([...event.dataTransfer.files]);
      return;
    }
    const name = event.dataTransfer.getData("text/plain");
    if (name) moveTo(name, rowIndex);
  }

  function bind() {
    root.addEventListener("dragstart", onDragStart);
    poolEl.addEventListener("dragover", onDragOver);
    poolEl.addEventListener("dragleave", onDragLeave);
    poolEl.addEventListener("drop", (event) => onDrop(event, null));
    poolEl.addEventListener("click", (event) => {
      const chipEl = event.target.closest("[data-item]");
      if (chipEl) selectItem(chipEl.dataset.item);
    });

    boardEl.addEventListener("click", (event) => {
      event.preventDefault();
      const actionButton = event.target.closest("[data-row-action]");
      if (actionButton) {
        const row = actionButton.closest(".maker-row");
        handleRowAction(Number(row.dataset.rowIndex), actionButton.dataset.rowAction);
        return;
      }
      const settingsButton = event.target.closest("[data-row-settings]");
      if (settingsButton) {
        openTierDialog(Number(settingsButton.closest(".maker-row").dataset.rowIndex));
        return;
      }
      const deleteButton = event.target.closest("[data-row-delete]");
      if (deleteButton) {
        deleteRow(Number(deleteButton.closest(".maker-row").dataset.rowIndex));
        return;
      }
      if (event.target.closest("[data-item]")) return;
      const label = event.target.closest("[data-row-label]");
      if (label && !selected) {
        editLabel(label);
        return;
      }
      const row = event.target.closest(".maker-row");
      if (row && !selected) {
        // An empty row is most of the screen on a phone. Dropping pool[0] into
        // it made the first roster name look pre-ranked (Bulbasaur in S).
        setStatus(state.pool.length
          ? "Tap an item in the tray, then tap the tier."
          : "Every item is ranked. Add an item below or drag one between tiers.");
        return;
      }
      if (row && selected) {
        moveTo(selected, Number(row.dataset.rowIndex));
        return;
      }
    });
    boardEl.addEventListener("keydown", (event) => {
      if (event.target.closest("input, textarea")) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      const row = event.target.closest(".maker-row");
      if (row && selected) {
        event.preventDefault();
        moveTo(selected, Number(row.dataset.rowIndex));
        return;
      }
      const label = event.target.closest("[data-row-label]");
      if (label) {
        event.preventDefault();
        editLabel(label);
      }
    });

    titleEl.addEventListener("input", () => {
      clearExport();
      state.title = titleEl.value.slice(0, 90);
      scheduleDraft();
    });

    if (filterEl) filterEl.addEventListener("input", () => {
      poolFilter = filterEl.value.slice(0, 40);
      render();
    });

    tagBarEl?.addEventListener("click", (event) => {
      const btn = event.target?.closest?.("[data-maker-tag]");
      if (!btn) return;
      activeTag = btn.dataset.makerTag || "";
      tagBarEl.querySelectorAll?.("[data-maker-tag]")?.forEach((node) => {
        node.setAttribute("aria-pressed", (node.dataset?.makerTag || "") === activeTag ? "true" : "false");
      });
      render();
      setStatus(
        activeTag
          ? t("Filtering by {tag}. Drag or tap picks to adjust tiers.", { tag: activeTag })
          : "Showing all items.",
      );
    });

    if (fileInput) fileInput.addEventListener("change", () => {
      const files = [...fileInput.files];
      fileInput.value = "";
      uploadFiles(files);
    });

    addForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = newItemInput.value.trim().replace(/\s+/g, " ").slice(0, 80);
      if (!name) return;
      if (allNames().has(name.toLowerCase())) {
        setStatus("That item is already on the board.", "error");
        return;
      }
      snapshot();
      state.pool.push({ name });
      newItemInput.value = "";
      render();
      setStatus(t("Added “{name}” to the unranked tray.", { name }));
    });

    root.querySelectorAll("[data-maker-action]").forEach((button) => {
      button.addEventListener("click", () => action(button.dataset.makerAction, button));
    });
    root.querySelector("[data-maker-copy]").addEventListener("click", copyShare);
    agreementCopyBtn?.addEventListener("click", copyHotTake);
    shareImageButton?.addEventListener("click", shareImage);
    shareInput.addEventListener("focus", () => shareInput.select());
    nextEl?.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-next-action]");
      if (!button) return;
      const action = button.dataset.nextAction;
      track("next_step", { label: action });
      if (action === "dismiss") { hideNextStep(true); return; }
      if (action === "png") { await exportPng(); return; }
      if (action === "share") {
        await save(button, { share: true });
        // `save` only clears `busy` when it finishes; the share input is now
        // filled in and sits right under the board, so the bar has done its job.
        if (shareInput.value) hideNextStep(false);
      }
    });
    root.querySelector("[data-maker-remove]")?.addEventListener("click", () => {
      if (!selected) return;
      snapshot();
      removeByName(selected);
      selected = null;
      render();
      setStatus("Item removed.");
    });

    if (dialogEl) {
      dialogEl.addEventListener("click", (event) => {
        if (event.target === dialogEl) closeTierDialog();
      });
      dialogEl.querySelectorAll("[data-tier-cancel]").forEach((button) => {
        button.addEventListener("click", closeTierDialog);
      });
      dialogEl.querySelector("[data-tier-save]")?.addEventListener("click", saveTierDialog);
    }
    namesToggle?.addEventListener("change", () => {
      root.classList.toggle("maker-hide-names", !namesToggle.checked);
    });
    compactToggle?.addEventListener("change", () => {
      root.classList.toggle("maker-compact", compactToggle.checked);
    });
    signupClose?.addEventListener("click", () => {
      if (signupEl) signupEl.hidden = true;
    });
  }

  function editLabel(label) {
    if (label.querySelector("input")) return;
    const rowEl = label.closest(".maker-row");
    if (!rowEl) return;
    const index = Number(rowEl.dataset.rowIndex);
    const current = state.rows[index]?.label;
    if (!current) return;
    const input = document.createElement("input");
    input.value = current;
    input.maxLength = 24;
    input.setAttribute("aria-label", t("Tier name"));
    label.textContent = "";
    label.append(input);
    input.focus();
    input.select();
    let done = false;
    const onBlur = () => finish(true);
    const finish = (save) => {
      if (done) return;
      done = true;
      input.removeEventListener("blur", onBlur);
      if (save && input.isConnected) {
        const next = input.value.trim().slice(0, 24) || current;
        if (next !== current) {
          snapshot();
          state.rows[index].label = next;
        }
      }
      render();
    };
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        finish(true);
      } else if (event.key === "Escape") {
        event.preventDefault();
        finish(false);
      }
    });
    input.addEventListener("blur", onBlur);
  }

  function handleRowAction(index, name) {
    if (name === "up") moveRow(index, -1);
    else if (name === "down") moveRow(index, 1);
  }

  function moveRow(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.rows.length) return;
    snapshot();
    const [row] = state.rows.splice(index, 1);
    state.rows.splice(target, 0, row);
    render();
    setStatus(t("Moved “{name}”.", { name: row.label }));
  }

  function deleteRow(index) {
    if (state.rows.length <= 1) {
      setStatus("Keep at least one tier.", "error");
      return;
    }
    const row = state.rows[index];
    if (!window.confirm(t("Delete tier “{name}”?", { name: row.label }))) return;
    snapshot();
    state.rows.splice(index, 1);
    state.pool.push(...row.items);
    selected = null;
    render();
    setStatus("Tier deleted. Its items are back in Unranked.");
  }

  function openTierDialog(index) {
    if (!dialogEl || !tierNameInput) return;
    const row = state.rows[index];
    if (!row) return;
    dialogIndex = index;
    tierNameInput.value = row.label;
    const tier = rowTier(row, index);
    for (const input of tierColorInputs) input.checked = input.value === tier;
    dialogEl.showModal();
    tierNameInput.focus();
    tierNameInput.select();
  }

  function closeTierDialog() {
    if (dialogEl?.open) dialogEl.close();
    dialogIndex = -1;
  }

  function saveTierDialog() {
    if (dialogIndex < 0) return;
    const row = state.rows[dialogIndex];
    if (!row) return closeTierDialog();
    const nextLabel = (tierNameInput.value.trim() || row.label).slice(0, 24);
    const nextColor = tierColorInputs.find((input) => input.checked)?.value || rowTier(row, dialogIndex);
    if (nextLabel !== row.label || nextColor !== rowTier(row, dialogIndex)) {
      snapshot();
      row.label = nextLabel;
      row.color = nextColor;
    }
    render();
    closeTierDialog();
    setStatus("Tier updated.");
  }

  async function action(name, button) {
    if (name === "autodraft") {
      if (!state.pool.length) {
        setStatus("Every item is already in a tier. Drag any pick to adjust, or Reset first.");
        if (!proExport && draftHintEl) draftHintEl.hidden = false;
        return;
      }
      const tierOrder = ["S", "A", "B", "C", "D"];
      let targets = tierOrder
        .map((wanted) => state.rows.find((row) => String(row.label || "").trim().toUpperCase() === wanted))
        .filter(Boolean);
      if (!targets.length) {
        targets = state.rows.slice(0, Math.min(5, state.rows.length));
      }
      if (!targets.length) return;
      snapshot();
      const queued = state.pool.splice(0, state.pool.length);
      queued.forEach((item, index) => {
        targets[index % targets.length].items.push(item);
      });
      rankedMoves += queued.length;
      selected = null;
      if (coach) coach.hidden = true;
      render();
      setStatus("Draft distributed across S–D. Drag any pick to adjust, or press Undo.");
      if (!proExport) {
        proLink?.removeAttribute("hidden");
        if (draftHintEl) draftHintEl.hidden = false;
      }
      if (!activated) {
        activated = true;
        track("maker_activate", { slug: initial.slug || "blank" });
        track("first_item_ranked", { slug: initial.slug || "blank" });
      }
      track("maker_autodraft", { slug: initial.slug || "blank", count: queued.length });
    } else if (name === "undo") {
      const previous = history.pop();
      if (!previous) {
        setStatus("Nothing to undo.");
        return;
      }
      state = previous;
      selected = null;
      scheduleDraft();
      render();
      setStatus("Undone.");
    } else if (name === "add-tier") {
      if (state.rows.length >= 12) {
        setStatus("Twelve tiers is the limit; more rows stop being a ranking.", "error");
        return;
      }
      snapshot();
      state.rows.push({
        label: `Tier ${state.rows.length + 1}`,
        items: [],
        color: palette[state.rows.length % palette.length],
      });
      render();
      setStatus("Tier added. Click its label to rename it.");
    } else if (name === "reset") {
      if (!window.confirm(t("Reset the board to the starter layout?"))) return;
      state = clone(initial);
      history = [];
      selected = null;
      rankedMoves = 0;
      recentMoved = [];
      scheduleDraft();
      render();
      setStatus("Reset to the starter layout.");
    } else if (name === "save") {
      save(button);
    } else if (name === "share") {
      save(button, { share: true });
    } else if (name === "images") {
      fileInput?.click();
    } else if (name === "png") {
      await exportPng();
    }
  }

  function allNames() {
    const set = new Set();
    for (const row of state.rows) for (const item of row.items) set.add(item.name.toLowerCase());
    for (const item of state.pool) set.add(item.name.toLowerCase());
    return set;
  }

  function payload() {
    return { title: state.title || "Untitled tier list", data: { rows: state.rows, pool: state.pool }, slug: initial.slug || undefined,
      analytics: { ...window.TierAnalytics?.context?.(), path: location.pathname } };
  }

  async function save(button, { share = false } = {}) {
    if (busy) return;
    busy = true;
    if (button) button.disabled = true;
    setStatus(currentId ? "Updating…" : "Saving…");
    const updating = Boolean(currentId);
    const submitted = clone(payload());
    try {
      const headers = { "content-type": "application/json" };
      if (currentId && currentToken) headers["x-edit-token"] = currentToken;
      const response = await fetch(currentId ? `/api/lists/${currentId}` : "/api/lists", {
        method: currentId ? "PUT" : "POST",
        headers,
        body: JSON.stringify(submitted),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Save failed");
      const previousDraftKey = draftKey();
      currentId = result.id;
      if (result.editToken) {
        currentToken = result.editToken;
      }
      let storageAvailable = true;
      clearTimeout(scheduleDraft.timer);
      try {
        if (currentToken) localStorage.setItem(`tl:edit:${currentId}`, currentToken);
        // A saved copy is no longer a draft. Keeping it would hide newer
        // server edits when another device subsequently saves this board.
        localStorage.removeItem(draftKey());
        if (previousDraftKey !== draftKey()) localStorage.removeItem(previousDraftKey);
        localStorage.removeItem("tl:draft");
      } catch { storageAvailable = false; }
      // Editing can continue while the request is in flight. Those newer,
      // unsaved changes still need browser recovery under the saved board ID.
      const current = payload();
      if (current.title !== submitted.title || JSON.stringify(current.data) !== JSON.stringify(submitted.data)) scheduleDraft();
      // The URL contains only the public board ID. Editing authority stays in
      // this browser's storage and is checked by the API on every update.
      window.history.replaceState(null, "", `/tier-list-maker?edit=${encodeURIComponent(currentId)}`);
      const url = result.url || `${location.origin}/t/${currentId}`;
      shareEl.classList.add("visible");
      shareInput.value = url;
      openLink.dataset.url = url;
      setStatus(storageAvailable ? "Saved. The share link is live." : "Saved, but browser storage is blocked. Keep this tab open to retain editing access.");
      if (signupEl && root.dataset.signedIn !== "1") signupEl.hidden = false;
      track(updating ? "list_update" : "list_save", { slug: initial.slug || "blank" }, { server: false });
      if (share) await copyShare();
      offerProNudge("board_save");
    } catch (error) {
      setStatus(error.message || "Could not save the list.", "error");
    } finally {
      busy = false;
      if (button) button.disabled = false;
    }
  }

  async function copyShare() {
    const value = shareInput.value;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Share link copied.");
      track("list_share", {});
    } catch {
      shareInput.select();
      setStatus("Press Ctrl/Cmd+C to copy the selected link.");
    }
  }

  function clearExport() {
    exportedImage = null;
    if (shareImageButton) shareImageButton.hidden = true;
  }

  async function shareImage() {
    if (!exportedImage) return;
    try {
      await navigator.share({ files: [exportedImage], title: state.title || "My tier list" });
      setStatus("PNG shared.");
      track("list_share", { format: "png" });
    } catch (error) {
      setStatus(error.name === "AbortError" ? "Share cancelled. Your PNG is still downloaded." : "Could not open sharing. Use the downloaded PNG instead.");
    }
  }

  function updateShare() {
    if (!currentId) return;
    const url = `${location.origin}/t/${currentId}`;
    shareEl.classList.add("visible");
    shareInput.value = url;
    openLink.dataset.url = url;
  }

  async function uploadFiles(files) {
    const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
    const valid = files.filter((file) => allowed.has(file.type) && file.size <= 5 * 1024 * 1024);
    if (!valid.length) {
      setStatus("Choose a JPEG, PNG, WebP or GIF under 5 MB.", "error");
      return;
    }
    setStatus(t("Uploading {count} images…", { count: valid.length }));
    snapshot();
    let added = 0;
    for (const file of valid) {
      try {
        const response = await fetch("/api/uploads", {
          method: "POST",
          headers: { "content-type": file.type },
          body: file,
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "upload failed");
        const base = file.name.replace(/\.[^.]+$/, "").replace(/\s+/g, " ").trim().slice(0, 60) || "Image";
        let name = base;
        let index = 2;
        while (allNames().has(name.toLowerCase())) {
          name = `${base} (${index})`;
          index += 1;
        }
        state.pool.push({ name, image: result.url });
        added += 1;
      } catch (error) {
        setStatus(t("Image upload failed: {reason}", { reason: error.message }), "error");
      }
    }
    render();
    if (added) {
      setStatus(t("{count} images added to the unranked tray.", { count: added }));
      track("image_upload", { count: added });
    }
  }

  async function exportPng() {
    // Pro buys three things and only three: 2.75× the pixels, an optional
    // transparent background, and no credit line. The layout is computed at the
    // same logical width either way, so the paid file is the same board — the
    // buyer is not paying for a different picture.
    const pro = proExport;
    const transparent = pro && Boolean(transparentToggle?.checked);
    const scale = pro ? 2.75 : 1;
    const width = 1400;
    const labelWidth = 132;
    const padding = 20;
    const chipHeight = 40;
    const chipGap = 8;
    const rowGap = 5;
    const ctx = document.createElement("canvas").getContext("2d");
    const css = getComputedStyle(document.documentElement);
    const token = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    const colors = {
      s: token("--s", "#ff5a5f"),
      a: token("--a", "#ff9f43"),
      b: token("--b", "#ffd93d"),
      c: token("--c", "#4cd97b"),
      d: token("--d", "#4aa8ff"),
      f: token("--f", "#8b93a7"),
      none: token("--border-strong", "#8b93a7"),
    };
    const bgColor = token("--bg", "#0a0b0f");
    const surfaceColor = token("--surface", "#12141c");
    const surface2Color = token("--surface-2", "#171a23");
    const fgColor = token("--fg", "#f3f5f9");
    const mutedColor = token("--muted", "#9aa3b4");
    const muted2Color = token("--muted-2", "#737c8d");
    const accentColor = token("--accent", "#c8f751");
    const inkColor = token("--ink", "#0a0b0f");
    ctx.font = "600 20px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";

    const images = new Map();
    const allItems = [...state.rows.flatMap((row) => row.items), ...state.pool];
    await Promise.all(
      [...new Set(allItems.filter((item) => item.image).map((item) => item.image))].map(async (src) => {
        try {
          images.set(src, await loadImage(src));
        } catch {
          /* a failed image falls back to the text chip */
        }
      }),
    );

    const rows = state.rows.map((row, index) => {
      const available = width - labelWidth - padding * 2;
      const lines = [[]];
      let lineWidth = 0;
      for (const item of row.items) {
        const textWidth = ctx.measureText(item.name).width;
        const chipWidth = Math.min(available, textWidth + (item.image ? 92 : 58));
        if (lineWidth + chipWidth > available && lines[lines.length - 1].length) {
          lines.push([]);
          lineWidth = 0;
        }
        lines[lines.length - 1].push({ name: item.name, width: chipWidth, image: item.image || null });
        lineWidth += chipWidth + chipGap;
      }
      const height = Math.max(64, lines.length * (chipHeight + chipGap) + 12);
      return { label: row.label, color: rowTier(row, index), lines, height };
    });
    const header = 150;
    const footer = pro ? 44 : 74;
    const height = header + rows.reduce((sum, row) => sum + row.height + rowGap, 0) + footer;

    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const draw = canvas.getContext("2d");
    draw.scale(scale, scale);
    if (!transparent) {
      draw.fillStyle = bgColor;
      draw.fillRect(0, 0, width, height);
    }
    draw.fillStyle = accentColor;
    draw.font = "700 16px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    draw.fillText("TIER LIST", padding, 42);
    draw.fillStyle = fgColor;
    draw.font = "800 40px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    draw.fillText(clip(draw, state.title || "Untitled tier list", width - padding * 2), padding, 92);
    draw.fillStyle = mutedColor;
    draw.font = "500 16px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    draw.fillText(`${location.host} · ${new Date().toISOString().slice(0, 10)}`, padding, 122);

    let y = header;
    rows.forEach((row) => {
      const color = colors[row.color] || colors.none;
      draw.fillStyle = surfaceColor;
      draw.fillRect(padding, y, width - padding * 2, row.height);
      draw.fillStyle = color;
      draw.fillRect(padding, y, labelWidth, row.height);
      draw.fillStyle = inkColor;
      draw.font = "900 30px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
      draw.textAlign = "center";
      draw.fillText(clip(draw, row.label, labelWidth - 16), padding + labelWidth / 2, y + row.height / 2 + 10);
      draw.textAlign = "left";
      let x = padding + labelWidth + padding;
      let lineY = y + 12;
      row.lines.forEach((line) => {
        x = padding + labelWidth + padding;
        line.forEach((item) => {
          draw.fillStyle = surface2Color;
          roundRect(draw, x, lineY, item.width, chipHeight, 8);
          draw.fillStyle = color;
          draw.fillRect(x + 6, lineY + 8, 5, chipHeight - 16);
          draw.fillStyle = fgColor;
          draw.font = "600 17px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
          const image = item.image ? images.get(item.image) : null;
          if (image) {
            draw.save();
            draw.beginPath();
            draw.roundRect(x + 6, lineY + 6, 28, 28, 5);
            draw.clip();
            draw.drawImage(image, x + 6, lineY + 6, 28, 28);
            draw.restore();
            draw.fillText(clip(draw, item.name, item.width - 52), x + 42, lineY + 26);
          } else {
            draw.fillText(clip(draw, item.name, item.width - 26), x + 18, lineY + 26);
          }
          x += item.width + chipGap;
        });
        lineY += chipHeight + chipGap;
      });
      y += row.height + rowGap;
    });

    if (!pro) {
      draw.fillStyle = muted2Color;
      draw.font = "500 15px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
      draw.fillText("Starter ranking + your edits · rank anything at " + location.host, padding, height - 30);
    }

    canvas.toBlob((blob) => {
      if (!blob) {
        setStatus("PNG export failed in this browser.", "error");
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${slugify(state.title || "tier-list")}${pro ? "-4k" : ""}.png`;
      const file = new File([blob], link.download, { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        exportedImage = file;
        if (shareImageButton) shareImageButton.hidden = false;
      }
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      setStatus(pro ? "4K PNG downloaded." : "PNG downloaded at 1400 px.");
      track("png_export", { pro });
      if (!pro) {
        offerUpsell();
        offerProNudge("png_export");
      }
    }, "image/png");
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  function clip(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let value = text;
    while (value.length > 1 && ctx.measureText(`${value}…`).width > maxWidth) {
      value = value.slice(0, -1);
    }
    return `${value}…`;
  }

  function roundRect(ctx, x, y, w, h, radius) {
    const r = Math.min(radius, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function slugify(value) {
    return String(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "tier-list";
  }

  function track(name, props, options) {
    window.TierAnalytics?.track(name, props, options);
  }

  function initControversialDuel() {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    if (!root || typeof document.createElement !== "function" || typeof root.appendChild !== "function") return;
    let duelArm = "on";
    try {
      const qp = new URLSearchParams(location.search || "");
      const forced = qp.get("ab_tl_duel");
      if (forced === "on" || forced === "off") {
        duelArm = forced;
      } else {
        duelArm = "on";
        localStorage.setItem("tl_exp_duel_v1", duelArm);
      }
      if (typeof window.pvuv === "function") window.pvuv("exp", { tl_rerank_duel: duelArm });
    } catch { /* storage optional */ }

    const cleanShort = (v, max = 28) => String(v || "").replace(/[<>"]/g, "").trim().slice(0, max);
    let challenger = "";
    let chTop = "";
    let chLow = "";
    try {
      const qp = new URLSearchParams(location.search || "");
      challenger = cleanShort(qp.get("challenger"), 24);
      chTop = cleanShort(qp.get("s"), 44);
      chLow = cleanShort(qp.get("f"), 44);
    } catch {}

    const makeEl = (tag, cls, text) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text !== undefined) el.textContent = text;
      return el;
    };

    if (challenger && !root.querySelector("[data-tl-duel-banner]") && typeof root.insertBefore === "function") {
      const banner = makeEl("div", "tl-duel-banner");
      banner.setAttribute("data-tl-duel-banner", "1");
      const msg = makeEl("span");
      msg.appendChild(document.createTextNode("⚔️ "));
      msg.appendChild(makeEl("strong", "", challenger));
      if (chTop) {
        msg.appendChild(document.createTextNode(" put "));
        msg.appendChild(makeEl("strong", "", chTop));
        msg.appendChild(document.createTextNode(" in S-Tier"));
        if (chLow) {
          msg.appendChild(document.createTextNode(" (and "));
          msg.appendChild(makeEl("strong", "", chLow));
          msg.appendChild(document.createTextNode(" in the bottom tier)"));
        }
      } else {
        msg.appendChild(document.createTextNode(" challenged your taste on this tier list"));
      }
      msg.appendChild(document.createTextNode(". Think they’re wrong? Re-rank it and fire yours back!"));
      banner.appendChild(msg);
      root.insertBefore(banner, root.firstChild || null);
      track("duel_land", { slug: root.dataset?.slug || "", arm: duelArm }, { server: false });
    }

    if (duelArm !== "on" || root.querySelector("[data-tl-duel-bar]")) return;

    const getHotTakePicks = () => {
      const rows = Array.from(
        root.querySelectorAll("[data-maker-rows] .maker-row, [data-maker-board] .maker-row, [data-maker-board] .tier-row, [data-maker-board] [data-tier-row]"),
      );
      const namesInRow = (row) => Array.from(row?.querySelectorAll("[data-item], .chip, [data-item-name]") || [])
        .map((el) => cleanShort(el.getAttribute("data-item") || el.getAttribute("data-item-name") || el.textContent, 24))
        .filter(Boolean);
      const populated = rows.map((r) => namesInRow(r)).filter((arr) => arr.length > 0);
      const topPicks = (rows.length ? namesInRow(rows[0]) : []).slice(0, 3);
      const effectiveTop = topPicks.length ? topPicks : (populated[0] || []).slice(0, 3);
      const bottomRow = rows.length > 1 ? namesInRow(rows[rows.length - 1]) : [];
      const effectiveLow = (bottomRow.length ? bottomRow : (populated.length > 1 ? populated[populated.length - 1] : [])).slice(0, 3);
      return { topPicks: effectiveTop, lowPicks: effectiveLow };
    };

    const buildDuelPayload = (myName) => {
      const titleInput = root.querySelector("[data-maker-title]");
      const boardTitle = cleanShort(titleInput?.value || (document.title || "").split("|")[0], 48) || "Tier List";
      const { topPicks, lowPicks } = getHotTakePicks();
      const u = new URL(location.origin + location.pathname);
      u.searchParams.set("challenger", myName || "Your friend");
      if (topPicks.length) u.searchParams.set("s", topPicks.join(", "));
      if (lowPicks.length) u.searchParams.set("f", lowPicks.join(", "));
      u.searchParams.set("utm_source", "tl_duel");
      u.searchParams.set("utm_medium", "social");
      const hook = topPicks.length
        ? `⚔️ I put ${topPicks.join(" & ")} in S-Tier on ${boardTitle}. Disagree? Re-rank & send yours back:`
        : `⚔️ Think you can rank ${boardTitle} better than me? Re-rank & send yours back:`;
      return { url: u.toString(), boardTitle, topPicks, lowPicks, text: `${hook} ${u.toString()}` };
    };

    const exportHotTakeStory = (myName) => {
      const payload = buildDuelPayload(myName);
      const cv = document.createElement("canvas");
      cv.width = 1080;
      cv.height = 1920;
      const cx = cv.getContext("2d");
      if (!cx) return;
      const grad = cx.createLinearGradient(0, 0, 1080, 1920);
      grad.addColorStop(0, "#111827");
      grad.addColorStop(0.55, "#1f2937");
      grad.addColorStop(1, "#0b0f19");
      cx.fillStyle = grad;
      cx.fillRect(0, 0, 1080, 1920);
      cx.strokeStyle = "#f59e0b";
      cx.lineWidth = 8;
      cx.strokeRect(52, 52, 976, 1816);
      cx.textAlign = "center";
      cx.fillStyle = "#f59e0b";
      cx.font = "800 38px system-ui, sans-serif";
      cx.fillText("HOT-TAKE TIER LIST DUEL", 540, 210);
      cx.fillStyle = "#ffffff";
      cx.font = "800 62px system-ui, sans-serif";
      cx.fillText(clip(cx, payload.boardTitle, 900), 540, 340);
      cx.fillStyle = "#9ca3af";
      cx.font = "700 36px system-ui, sans-serif";
      cx.fillText(`Ranked by ${myName || "Guest"} · Think I'm wrong?`, 540, 425);

      cx.fillStyle = "#ef4444";
      roundRect(cx, 110, 560, 140, 150, 20);
      cx.fillStyle = "#111827";
      cx.font = "900 76px system-ui, sans-serif";
      cx.fillText("S", 180, 662);
      cx.fillStyle = "rgba(255,255,255,0.08)";
      roundRect(cx, 270, 560, 700, 150, 20);
      cx.fillStyle = "#fef3c7";
      cx.font = "700 42px system-ui, sans-serif";
      cx.fillText(clip(cx, payload.topPicks.join(" · ") || "My Undisputed #1 Picks", 640), 620, 650);

      cx.fillStyle = "#3b82f6";
      roundRect(cx, 110, 770, 140, 150, 20);
      cx.fillStyle = "#ffffff";
      cx.font = "900 72px system-ui, sans-serif";
      cx.fillText("D/F", 180, 868);
      cx.fillStyle = "rgba(255,255,255,0.08)";
      roundRect(cx, 270, 770, 700, 150, 20);
      cx.fillStyle = "#bfdbfe";
      cx.font = "700 42px system-ui, sans-serif";
      cx.fillText(clip(cx, payload.lowPicks.join(" · ") || "Most Overrated Picks", 640), 620, 860);

      cx.fillStyle = "#f59e0b";
      roundRect(cx, 150, 1420, 780, 112, 24);
      cx.fillStyle = "#111827";
      cx.font = "800 40px system-ui, sans-serif";
      cx.fillText("⚔️ Re-Rank & Beat My List", 540, 1490);
      cx.fillStyle = "#ffffff";
      cx.font = "800 48px system-ui, sans-serif";
      cx.fillText("tier-list.org", 540, 1660);

      const openStoryModal = (dataUrl, fileName) => {
        const existing = document.querySelector("[data-tl-story-modal]");
        if (existing) existing.remove();
        const backdrop = makeEl("div", "tl-story-modal");
        backdrop.setAttribute("data-tl-story-modal", "1");
        backdrop.setAttribute("role", "dialog");
        backdrop.setAttribute("aria-modal", "true");
        backdrop.setAttribute("aria-label", "9:16 Hot-Take Story Card Preview");

        const sheet = makeEl("div", "tl-story-sheet");
        const topRow = makeEl("div", "tl-story-head");
        topRow.appendChild(makeEl("strong", "", "9:16 Hot-Take Story Card (1080×1920)"));
        const closeBtn = makeEl("button", "btn btn-sm btn-ghost", "✕ Close");
        closeBtn.type = "button";
        closeBtn.setAttribute("data-tl-story-close", "1");
        topRow.appendChild(closeBtn);
        sheet.appendChild(topRow);

        const hint = makeEl("p", "tl-story-hint", "In WeChat, Instagram, TikTok, or Discord in-app browser? Long-press the card below to save directly to Photos.");
        sheet.appendChild(hint);

        const img = makeEl("img", "tl-story-img");
        img.src = dataUrl;
        img.alt = `${payload.boardTitle} 9:16 Hot-Take Story Card`;
        sheet.appendChild(img);

        const actions = makeEl("div", "tl-story-actions");
        const dlLink = makeEl("a", "btn btn-sm btn-primary", "⬇️ Download PNG");
        dlLink.href = dataUrl;
        dlLink.download = fileName;
        actions.appendChild(dlLink);

        const copyDuelBtn = makeEl("button", "btn btn-sm", "⚔️ Copy Dare Link");
        copyDuelBtn.type = "button";
        copyDuelBtn.addEventListener("click", () => {
          navigator.clipboard?.writeText(payload.text).catch(() => {});
          hint.textContent = "Dare link copied! Drop the card + link into your group chat.";
          track("duel_share", { slug: root.dataset?.slug || "", arm: duelArm, channel: "story_modal_copy" }, { server: false });
        });
        actions.appendChild(copyDuelBtn);
        sheet.appendChild(actions);

        backdrop.appendChild(sheet);
        const close = () => backdrop.remove();
        closeBtn.addEventListener("click", close);
        backdrop.addEventListener("click", (ev) => {
          if (ev.target === backdrop) close();
        });
        document.body.appendChild(backdrop);
      };

      const fileName = `${slugify(payload.boardTitle)}-hot-take-story.png`;
      let dataUrl = "";
      try {
        dataUrl = cv.toDataURL("image/png");
      } catch { /* canvas fallback */ }
      if (dataUrl) {
        openStoryModal(dataUrl, fileName);
        track("duel_story_export", { slug: root.dataset?.slug || "", arm: duelArm, topCount: payload.topPicks.length }, { server: false });
        return;
      }
      cv.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        track("duel_story_export", { slug: root.dataset?.slug || "", arm: duelArm, topCount: payload.topPicks.length }, { server: false });
      }, "image/png");
    };

    const bar = makeEl("section", "tl-duel-bar");
    bar.setAttribute("data-tl-duel-bar", "1");
    bar.setAttribute("aria-label", "Dare friends to re-rank");
    const savedName = (() => { try { return localStorage.getItem("tl_duel_name") || ""; } catch { return ""; } })();

    const head = makeEl("div", "tl-duel-head");
    head.appendChild(makeEl("strong", "", challenger ? `⚔️ Fire Your Re-Rank Back at ${challenger}` : "⚔️ Start a Group-Chat Argument — Dare Friends to Re-Rank"));
    bar.appendChild(head);

    const row = makeEl("div", "tl-duel-row");
    const nameInput = makeEl("input", "tl-duel-input");
    nameInput.type = "text";
    nameInput.maxLength = 24;
    nameInput.placeholder = "Your name (optional)";
    nameInput.value = savedName;
    nameInput.setAttribute("data-tl-duel-name", "1");
    row.appendChild(nameInput);

    const copyBtn = makeEl("button", "btn btn-sm btn-primary", challenger ? `⚔️ Send Re-Rank Back to ${challenger}` : "⚔️ Copy Dare Link");
    copyBtn.type = "button";
    copyBtn.setAttribute("data-tl-duel-copy", "1");
    row.appendChild(copyBtn);

    const storyBtn = makeEl("button", "btn btn-sm", "📸 9:16 Hot-Take Story");
    storyBtn.type = "button";
    storyBtn.setAttribute("data-tl-duel-story", "1");
    row.appendChild(storyBtn);

    for (const [ch, label, ext] of [["sms", "💬 SMS", false], ["wa", "💬 WhatsApp", true], ["x", "𝕏 Post", true]]) {
      const a = makeEl("a", "btn btn-sm btn-ghost", label);
      a.href = "#";
      a.setAttribute("data-tl-duel-ch", ch);
      if (ext) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      row.appendChild(a);
    }
    bar.appendChild(row);

    const statusNode = makeEl("p", "tl-duel-status", "");
    statusNode.setAttribute("data-tl-duel-status", "1");
    bar.appendChild(statusNode);

    const anchor = shareEl || root.querySelector(".maker-actions") || root.lastElementChild;
    if (anchor && anchor.parentNode && typeof anchor.parentNode.insertBefore === "function") {
      anchor.parentNode.insertBefore(bar, anchor.nextSibling || null);
    } else {
      root.appendChild(bar);
    }

    if (typeof bar.addEventListener === "function") {
      bar.addEventListener("click", (ev) => {
        const btn = ev.target?.closest?.("button, a");
        if (!btn) return;
        const nm = cleanShort(nameInput.value, 24) || "Me";
        if (nm !== "Me") { try { localStorage.setItem("tl_duel_name", nm); } catch {} }
        if (btn.hasAttribute("data-tl-duel-copy")) {
          const p = buildDuelPayload(nm);
          track("duel_share", { slug: root.dataset?.slug || "", arm: duelArm, channel: "copy" }, { server: false });
          if (navigator.share) {
            navigator.share({ title: p.boardTitle, text: p.text, url: p.url }).catch(() => {
              navigator.clipboard?.writeText(p.text).catch(() => {});
              statusNode.textContent = "Dare link copied! Drop it in your group chat.";
            });
          } else {
            navigator.clipboard?.writeText(p.text).catch(() => {});
            statusNode.textContent = "Dare link copied! Drop it in your group chat.";
          }
        } else if (btn.hasAttribute("data-tl-duel-story")) {
          exportHotTakeStory(nm);
          statusNode.textContent = "1080×1920 Hot-Take Story Card exported!";
        } else if (btn.hasAttribute("data-tl-duel-ch")) {
          const ch = btn.getAttribute("data-tl-duel-ch") || "sms";
          const p = buildDuelPayload(nm);
          const enc = encodeURIComponent(p.text);
          if (ch === "sms") btn.setAttribute("href", `sms:?&body=${enc}`);
          else if (ch === "wa") btn.setAttribute("href", `https://wa.me/?text=${enc}`);
          else if (ch === "x") btn.setAttribute("href", `https://x.com/intent/tweet?text=${enc}`);
          track("duel_share", { slug: root.dataset?.slug || "", arm: duelArm, channel: ch }, { server: false });
        }
      });
    }
  }

  initControversialDuel();

  if (typeof document !== "undefined" && typeof document.addEventListener === "function") document.addEventListener("click", (event) => {
    const trigger = event.target?.closest?.("[data-hero-autodraft]");
    if (!trigger) return;
    const maker = document.getElementById("maker");
    if (maker) maker.scrollIntoView({ behavior: "smooth", block: "start" });
    const btn = maker?.querySelector('[data-maker-action="autodraft"]');
    if (btn) btn.click();
  });
})();
