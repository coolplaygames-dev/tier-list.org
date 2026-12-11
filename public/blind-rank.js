/* Blind Rank 1-10 interactive game. Zero framework, pure DOM nodes. */
(() => {
  "use strict";

  const root = document.querySelector("[data-blind-rank]");
  if (!root) return;

  const dataNode = root.querySelector("[data-blind-data]");
  if (!dataNode) return;
  let config;
  try {
    config = JSON.parse(dataNode.textContent);
  } catch {
    return;
  }

  const TIERS = ["S", "A", "B", "C", "D", "F"];
  const SLOT_TIERS = ["s", "s", "a", "a", "b", "b", "c", "c", "d", "f"];
  const TOTAL = 10;

  const topicSelect = root.querySelector("[data-blind-topic]");
  const progressEl = root.querySelector("[data-blind-progress]");
  const stageEl = root.querySelector("[data-blind-stage]");
  const kickerEl = root.querySelector("[data-blind-kicker]");
  const statusEl = root.querySelector("[data-blind-status]");
  const avatarEl = root.querySelector("[data-blind-avatar]");
  const nameEl = root.querySelector("[data-blind-name]");
  const subEl = root.querySelector("[data-blind-sub]");
  const resultEl = root.querySelector("[data-blind-result]");
  const scoreLabelEl = root.querySelector("[data-blind-score-label]");
  const accuracyEl = root.querySelector("[data-blind-accuracy]");
  const wildestEl = root.querySelector("[data-blind-wildest]");
  const pngBtn = root.querySelector("[data-blind-png]");
  const copyBtn = root.querySelector("[data-blind-copy]");
  const againBtn = root.querySelector("[data-blind-again]");
  const restartBtn = root.querySelector("[data-blind-restart]");
  const slotButtons = [...root.querySelectorAll("[data-blind-slot]")];

  let deck = [];
  let slots = Array(TOTAL).fill(null);
  let cursor = 0;
  let started = false;
  let finished = false;
  let summary = null;

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function startRound() {
    const pool = Array.isArray(config.items) ? config.items : [];
    deck = shuffle(pool).slice(0, TOTAL);
    slots = Array(TOTAL).fill(null);
    cursor = 0;
    started = false;
    finished = false;
    summary = null;
    if (resultEl) resultEl.hidden = true;
    if (stageEl) stageEl.hidden = false;
    renderAll();
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function renderAvatar(container, item) {
    container.textContent = "";
    if (item?.image) {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = "";
      img.width = 40;
      img.height = 40;
      img.className = "blind-avatar-img";
      container.append(img);
    } else {
      const initial = String(item?.name || "?").trim().charAt(0).toUpperCase() || "?";
      container.textContent = initial;
    }
  }

  function renderAll() {
    if (finished || cursor >= deck.length) {
      if (progressEl) {
        progressEl.textContent = "10 of 10 locked";
      }
      if (stageEl) stageEl.hidden = true;
    } else {
      const current = deck[cursor];
      if (progressEl) {
        progressEl.textContent = "";
        const dot = document.createElement("span");
        dot.className = "dot";
        progressEl.append(dot, `Pick ${cursor + 1} of ${deck.length}`);
      }
      if (kickerEl) kickerEl.textContent = `Now drawing · Pick ${cursor + 1} of ${deck.length}`;
      if (nameEl) nameEl.textContent = current.name;
      if (subEl) subEl.textContent = `Lock ${current.name} into an open slot before seeing pick #${Math.min(deck.length, cursor + 2)}.`;
      if (avatarEl) renderAvatar(avatarEl, current);
      if (stageEl) stageEl.hidden = false;
    }

    slotButtons.forEach((btn, idx) => {
      const placed = slots[idx];
      const body = btn.querySelector("[data-slot-body]");
      const tag = btn.querySelector("[data-slot-tag]");
      if (body) body.textContent = "";
      if (tag) tag.textContent = "";

      if (placed) {
        btn.disabled = true;
        btn.classList.add("is-filled");
        btn.classList.remove("is-open");
        if (body) {
          if (placed.image) {
            const img = document.createElement("img");
            img.src = placed.image;
            img.alt = "";
            img.width = 26;
            img.height = 26;
            img.className = "item-img";
            body.append(img);
          } else {
            const mono = document.createElement("span");
            mono.className = "mono-badge";
            mono.setAttribute("aria-hidden", "true");
            mono.textContent = (placed.name.trim().charAt(0) || "?").toUpperCase();
            body.append(mono);
          }
          const label = document.createElement("span");
          label.className = "blind-slot-name";
          label.textContent = placed.name;
          body.append(label);
        }
        if (tag && finished) {
          if (placed.tier) {
            tag.textContent = `Consensus ${placed.tier}`;
            tag.className = `blind-slot-tag tier-pill t-${placed.tier.toLowerCase()}`;
          } else {
            tag.textContent = `Roster #${placed.order + 1}`;
            tag.className = "blind-slot-tag badge";
          }
        } else if (tag) {
          tag.className = "blind-slot-tag";
        }
      } else {
        btn.disabled = finished;
        btn.classList.remove("is-filled");
        btn.classList.toggle("is-open", !finished);
        if (body) {
          const ph = document.createElement("span");
          ph.className = "blind-slot-placeholder";
          ph.textContent = finished ? "Empty" : `Tap to lock #${idx + 1}`;
          body.append(ph);
        }
        if (tag) tag.className = "blind-slot-tag";
      }
    });
  }

  function computeSummary() {
    const placedEntries = slots
      .map((item, idx) => (item ? { item, slot: idx + 1 } : null))
      .filter(Boolean);
    const rankedItems = placedEntries.filter((entry) => entry.item.tier && TIERS.includes(entry.item.tier));
    const useConsensus = rankedItems.length >= 3;

    if (useConsensus) {
      // Sort drawn items by consensus tier (S=0..F=5), unranked items at the end.
      const sorted = [...placedEntries].sort((a, b) => {
        const ai = a.item.tier ? TIERS.indexOf(a.item.tier) : 6;
        const bi = b.item.tier ? TIERS.indexOf(b.item.tier) : 6;
        return ai - bi || a.item.order - b.item.order;
      });
      const spans = new Map();
      sorted.forEach((entry, index) => {
        const key = entry.item.tier || "U";
        const rank = index + 1;
        if (!spans.has(key)) spans.set(key, { min: rank, max: rank });
        else spans.get(key).max = rank;
      });
      let scoreSum = 0;
      let wildest = null;
      for (const entry of placedEntries) {
        const span = spans.get(entry.item.tier || "U");
        const dist = entry.slot < span.min ? span.min - entry.slot : entry.slot > span.max ? entry.slot - span.max : 0;
        scoreSum += Math.max(0, 1 - dist / 4.5);
        if (!wildest || dist > wildest.dist) {
          wildest = { name: entry.item.name, slot: entry.slot, tier: entry.item.tier || "Unranked", dist };
        }
      }
      const accuracy = Math.round((scoreSum / placedEntries.length) * 100);
      return { accuracy, useConsensus: true, wildest };
    }

    // Fallback for unranked rosters: compare against source roster order among the 10 draws.
    const sorted = [...placedEntries].sort((a, b) => a.item.order - b.item.order);
    const expected = new Map();
    sorted.forEach((entry, index) => expected.set(entry.item.name, index + 1));
    let scoreSum = 0;
    let wildest = null;
    for (const entry of placedEntries) {
      const target = expected.get(entry.item.name);
      const dist = Math.abs(entry.slot - target);
      scoreSum += Math.max(0, 1 - dist / 5);
      if (!wildest || dist > wildest.dist) {
        wildest = { name: entry.item.name, slot: entry.slot, target, dist };
      }
    }
    const accuracy = Math.round((scoreSum / placedEntries.length) * 100);
    return { accuracy, useConsensus: false, wildest };
  }

  function finishRound() {
    finished = true;
    summary = computeSummary();
    renderAll();
    if (scoreLabelEl) {
      scoreLabelEl.textContent = summary.useConsensus
        ? "Blind Rank Accuracy Score"
        : "Blind Rank Complete · Roster Order Match";
    }
    if (accuracyEl) accuracyEl.textContent = `${summary.accuracy}%`;
    if (wildestEl) {
      if (summary.useConsensus && summary.wildest && summary.wildest.dist > 0) {
        wildestEl.textContent = `Wildest Blind Pick: #${summary.wildest.slot} ${summary.wildest.name} (Consensus ${summary.wildest.tier}-tier)`;
      } else if (summary.useConsensus) {
        wildestEl.textContent = "Spot-on blind run — every pick landed inside its consensus tier band.";
      } else {
        wildestEl.textContent = `Unranked roster — your #1 pick was ${slots[0]?.name || "locked in"} and #10 was ${slots[9]?.name || "locked in"}.`;
      }
    }
    if (resultEl) resultEl.hidden = false;
    setStatus(`All 10 picks locked! Accuracy score: ${summary.accuracy}%.`);
    track("blind_rank_complete", { slug: config.slug, count: summary.accuracy });
  }

  function placeInSlot(slotIdx) {
    if (finished || cursor >= deck.length) return;
    if (slotIdx < 0 || slotIdx >= TOTAL || slots[slotIdx]) return;
    if (!started) {
      started = true;
      track("blind_rank_start", { slug: config.slug });
    }
    const picked = deck[cursor];
    slots[slotIdx] = picked;
    cursor += 1;
    if (cursor >= deck.length) {
      finishRound();
    } else {
      renderAll();
      setStatus(`Locked ${picked.name} at #${slotIdx + 1}. Next up: ${deck[cursor].name}.`);
    }
  }

  async function copyShareText() {
    if (!finished || !summary) return;
    const lines = [
      `Blind Rank 1–10: ${config.name} (${summary.accuracy}% ${summary.useConsensus ? "Accuracy" : "Order Match"})`,
      ...slots.map((item, idx) => `${idx + 1}. ${item?.name || "—"}${item?.tier ? ` [${item.tier}]` : ""}`),
      `Play yours: ${location.origin}/blind-rank?topic=${encodeURIComponent(config.slug)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setStatus("Blind Rank 1–10 text copied to clipboard.");
      if (copyBtn) {
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        setTimeout(() => { copyBtn.textContent = prev; }, 1800);
      }
    } catch {
      setStatus("Could not access clipboard in this browser.");
    }
    track("blind_rank_copy", { slug: config.slug, count: summary.accuracy });
  }

  async function exportPng() {
    if (!finished || !summary) return;
    const width = 1080;
    const height = 1320;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const css = getComputedStyle(document.documentElement);
    const token = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    const colors = {
      s: token("--s", "#ff5a5f"),
      a: token("--a", "#ff9f43"),
      b: token("--b", "#ffd93d"),
      c: token("--c", "#4cd97b"),
      d: token("--d", "#4aa8ff"),
      f: token("--f", "#8b93a7"),
    };
    const bg = token("--bg", "#0a0b0f");
    const surface = token("--surface", "#12141c");
    const surface2 = token("--surface-2", "#171a23");
    const border = token("--border", "#262a36");
    const fg = token("--fg", "#f3f5f9");
    const muted = token("--muted", "#9aa3b4");
    const accent = token("--accent", "#c8f751");
    const ink = token("--ink", "#0a0b0f");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const pad = 48;
    ctx.fillStyle = accent;
    ctx.font = "700 20px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    ctx.fillText("BLIND RANK 1–10 CHALLENGE", pad, 70);

    ctx.fillStyle = fg;
    ctx.font = "800 48px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    ctx.fillText(clip(ctx, config.name, width - pad * 2 - 240), pad, 132);

    // Score pill
    const pillW = 220;
    const pillH = 74;
    const pillX = width - pad - pillW;
    const pillY = 66;
    ctx.fillStyle = accent;
    roundRect(ctx, pillX, pillY, pillW, pillH, 16);
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.font = "900 36px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    ctx.fillText(`${summary.accuracy}%`, pillX + pillW / 2, pillY + 42);
    ctx.font = "700 13px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    ctx.fillText(summary.useConsensus ? "ACCURACY SCORE" : "ORDER MATCH", pillX + pillW / 2, pillY + 62);
    ctx.textAlign = "left";

    // Draw 10 rows
    const rowStart = 176;
    const rowH = 88;
    const rowGap = 12;
    const badgeW = 92;

    slots.forEach((item, idx) => {
      const y = rowStart + idx * (rowH + rowGap);
      const tierColor = colors[SLOT_TIERS[idx]] || colors.f;

      ctx.fillStyle = surface;
      roundRect(ctx, pad, y, width - pad * 2, rowH, 14);
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = tierColor;
      roundRect(ctx, pad, y, badgeW, rowH, 14);

      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.font = "900 32px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
      ctx.fillText(`#${idx + 1}`, pad + badgeW / 2, y + 56);
      ctx.textAlign = "left";

      ctx.fillStyle = fg;
      ctx.font = "700 28px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
      ctx.fillText(clip(ctx, item?.name || "—", width - pad * 2 - badgeW - 210), pad + badgeW + 24, y + 54);

      if (item?.tier) {
        const tagW = 148;
        const tagX = width - pad - tagW - 18;
        const tagY = y + 22;
        ctx.fillStyle = surface2;
        roundRect(ctx, tagX, tagY, tagW, 44, 10);
        ctx.fillStyle = colors[item.tier.toLowerCase()] || muted;
        ctx.textAlign = "center";
        ctx.font = "800 18px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
        ctx.fillText(`Consensus ${item.tier}`, tagX + tagW / 2, tagY + 28);
        ctx.textAlign = "left";
      }
    });

    // Footer bar
    const footY = rowStart + TOTAL * (rowH + rowGap) + 22;
    ctx.fillStyle = surface2;
    roundRect(ctx, pad, footY, width - pad * 2, 74, 14);
    ctx.fillStyle = muted;
    ctx.font = "600 20px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    const footText = summary.useConsensus && summary.wildest && summary.wildest.dist > 0
      ? `Wildest pick: #${summary.wildest.slot} ${summary.wildest.name} (Consensus ${summary.wildest.tier})`
      : `Play Blind Rank 1–10 free at ${location.host}/blind-rank`;
    ctx.fillText(clip(ctx, footText, width - pad * 2 - 40), pad + 20, footY + 34);
    ctx.fillStyle = accent;
    ctx.font = "700 18px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial";
    ctx.fillText(`${location.host}/blind-rank?topic=${config.slug}`, pad + 20, footY + 60);

    canvas.toBlob((blob) => {
      if (!blob) {
        setStatus("PNG export failed in this browser.");
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${config.slug}-blind-rank-1-10.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      setStatus("Blind Rank PNG downloaded (1080×1320).");
      track("blind_rank_export", { slug: config.slug, count: summary.accuracy });
    }, "image/png");
  }

  function clip(ctx, text, maxWidth) {
    const str = String(text || "");
    if (ctx.measureText(str).width <= maxWidth) return str;
    let value = str;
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

  function track(name, props) {
    window.TierAnalytics?.track(name, props);
  }

  slotButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => placeInSlot(idx));
  });

  topicSelect?.addEventListener("change", () => {
    const next = topicSelect.value;
    if (next) window.location.assign(`/blind-rank?topic=${encodeURIComponent(next)}`);
  });

  restartBtn?.addEventListener("click", startRound);
  againBtn?.addEventListener("click", startRound);
  copyBtn?.addEventListener("click", copyShareText);
  pngBtn?.addEventListener("click", exportPng);

  document.addEventListener("keydown", (event) => {
    if (finished || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target?.closest?.("input, textarea, select, [contenteditable]")) return;
    if (/^[1-9]$/.test(event.key)) {
      event.preventDefault();
      placeInSlot(Number(event.key) - 1);
    } else if (event.key === "0") {
      event.preventDefault();
      placeInSlot(9);
    }
  });

  root.dataset.blindReady = "true";
  startRound();
})();
