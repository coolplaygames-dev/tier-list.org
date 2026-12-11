/* Alignment chart editor. Server-rendered cells are the no-JS state; this
   file adds add/remove, presets, the PNG export and the save request. It
   never builds markup from user text: chips use textContent. */
(() => {
  "use strict";

  const root = document.querySelector("[data-alignment]");
  if (!root) return;
  const dataNode = document.getElementById("alignment-data");
  if (!dataNode) return;

  let state;
  try {
    state = JSON.parse(dataNode.textContent);
  } catch {
    return;
  }
  if (!state || !Array.isArray(state.cells) || state.cells.length !== 9) return;

  const presetsNode = document.getElementById("alignment-presets");
  let presets = {};
  try {
    presets = presetsNode ? JSON.parse(presetsNode.textContent) : {};
  } catch {
    presets = {};
  }

  const grid = root.querySelector("[data-alignment-grid]");
  const titleInput = root.querySelector("[data-alignment-title]");
  const yInput = root.querySelector("[data-alignment-y]");
  const xInput = root.querySelector("[data-alignment-x]");
  const yLabel = root.querySelector("[data-alignment-y-label]");
  const xLabel = root.querySelector("[data-alignment-x-label]");
  const statusEl = root.querySelector("[data-alignment-status]");
  let busy = false;

  for (let index = 0; index < 9; index += 1) {
    const cell = grid.querySelector(`[data-cell="${index}"]`);
    if (!cell) return;
    cell.dataset.cell = String(index);
  }

  titleInput?.addEventListener("input", () => {
    state.title = titleInput.value.slice(0, 90);
  });
  yInput?.addEventListener("input", () => {
    state.yAxis = yInput.value.slice(0, 40);
    if (yLabel) yLabel.textContent = state.yAxis || "Better ↑";
  });
  xInput?.addEventListener("input", () => {
    state.xAxis = xInput.value.slice(0, 40);
    if (xLabel) xLabel.textContent = state.xAxis || "More →";
  });

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    const cell = button.closest("[data-cell]");
    if (!cell) return;
    const name = button.dataset.remove;
    state.cells[Number(cell.dataset.cell)] = state.cells[Number(cell.dataset.cell)].filter(
      (item) => item !== name,
    );
    renderCell(Number(cell.dataset.cell));
    setStatus("");
  });

  grid.addEventListener("keydown", (event) => {
    const input = event.target.closest("[data-add]");
    if (!input) return;
    const cell = input.closest("[data-cell]");
    if (!cell) return;
    const index = Number(cell.dataset.cell);
    if (event.key === "Enter") {
      event.preventDefault();
      addItem(index, input.value);
      input.value = "";
    } else if (event.key === "Backspace" && input.value === "") {
      const items = state.cells[index];
      if (!items.length) return;
      event.preventDefault();
      items.pop();
      renderCell(index);
    }
  });

  root.querySelectorAll("[data-alignment-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.alignmentPreset;
      const preset = presets[name];
      if (!preset) return;
      state = clone(preset);
      if (titleInput) titleInput.value = state.title;
      if (yInput) yInput.value = state.yAxis;
      if (xInput) xInput.value = state.xAxis;
      if (yLabel) yLabel.textContent = state.yAxis;
      if (xLabel) xLabel.textContent = state.xAxis;
      for (let index = 0; index < 9; index += 1) renderCell(index);
      setStatus(`Loaded “${state.title}”.`);
    });
  });

  root.querySelector("[data-alignment-reset]")?.addEventListener("click", () => {
    state = { title: "My alignment chart", yAxis: "Better ↑", xAxis: "More →", cells: blank() };
    if (titleInput) titleInput.value = state.title;
    if (yInput) yInput.value = state.yAxis;
    if (xInput) xInput.value = state.xAxis;
    if (yLabel) yLabel.textContent = state.yAxis;
    if (xLabel) xLabel.textContent = state.xAxis;
    for (let index = 0; index < 9; index += 1) renderCell(index);
    setStatus("Blank chart. Click a cell and add an item.");
  });

  root.querySelector("[data-alignment-download]")?.addEventListener("click", () => {
    const blobPromise = new Promise((resolve) => drawChart(resolve));
    blobPromise.then((blob) => {
      if (!blob) {
        setStatus("The PNG could not be created in this browser.", true);
        return;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${slug(state.title)}.png`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("PNG downloaded.");
    });
  });

  root.querySelector("[data-alignment-save]")?.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    setStatus("Saving…");
    try {
      const response = await fetch("/api/alignments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(state),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Save failed (${response.status})`);
      window.location.href = data.url;
    } catch (error) {
      setStatus(error.message, true);
      busy = false;
    }
  });

  function addItem(index, raw) {
    const name = String(raw || "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (!name) return;
    const cell = state.cells[index];
    if (cell.length >= 6) {
      setStatus("A cell holds six items. Remove one first.", true);
      return;
    }
    const duplicate = state.cells.some((items) =>
      items.some((item) => item.toLowerCase() === name.toLowerCase()),
    );
    if (duplicate) {
      setStatus(`“${name}” is already on the chart.`, true);
      return;
    }
    const total = state.cells.reduce((sum, items) => sum + items.length, 0);
    if (total >= 40) {
      setStatus("The chart is limited to 40 items.", true);
      return;
    }
    cell.push(name);
    renderCell(index);
    setStatus("");
  }

  function renderCell(index) {
    const cell = grid.querySelector(`[data-cell="${index}"]`);
    if (!cell) return;
    const list = cell.querySelector("[data-items]");
    if (!list) return;
    list.replaceChildren();
    for (const name of state.cells[index]) {
      const chip = document.createElement("li");
      chip.className = "alignment-chip";
      const label = document.createElement("span");
      label.textContent = name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.dataset.remove = name;
      remove.setAttribute("aria-label", `Remove ${name}`);
      remove.textContent = "×";
      chip.append(label, remove);
      list.append(chip);
    }
  }

  function setStatus(message, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset.kind = isError ? "error" : "";
  }

  function drawChart(done) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1200;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      done(null);
      return;
    }
    const css = getComputedStyle(document.documentElement);
    const color = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    const bg = color("--bg", "#0a0b0f");
    const surface = color("--surface", "#12141c");
    const border = color("--border", "#262a36");
    const fg = color("--fg", "#f3f5f9");
    const muted = color("--muted", "#9aa3b4");
    const accent = color("--accent", "#c8f751");
    const font = "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 1200);

    ctx.fillStyle = accent;
    ctx.font = `700 18px ${font}`;
    ctx.fillText("ALIGNMENT CHART", 80, 70);

    ctx.fillStyle = fg;
    ctx.font = `800 42px ${font}`;
    const titleLines = wrap(ctx, state.title || "Alignment chart", 1040).slice(0, 2);
    titleLines.forEach((line, index) => ctx.fillText(line, 80, 120 + index * 48));

    const gridX = 110;
    const gridY = 250;
    const gridW = 980;
    const gridH = 770;
    const gap = 14;
    const cellW = (gridW - gap * 2) / 3;
    const cellH = (gridH - gap * 2) / 3;

    ctx.save();
    ctx.translate(52, gridY + gridH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = muted;
    ctx.font = `700 20px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(state.yAxis || "Better ↑", 0, 0);
    ctx.restore();

    ctx.fillStyle = muted;
    ctx.font = `700 20px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(state.xAxis || "More →", gridX + gridW / 2, 1090);
    ctx.textAlign = "left";

    for (let index = 0; index < 9; index += 1) {
      const row = Math.floor(index / 3);
      const col = index % 3;
      const x = gridX + col * (cellW + gap);
      const y = gridY + row * (cellH + gap);
      rounded(ctx, x, y, cellW, cellH, 14);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.font = `600 22px ${font}`;
      const lines = [];
      for (const name of state.cells[index]) {
        for (const line of wrap(ctx, name, cellW - 34)) lines.push(line);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 16, y + 16, cellW - 32, cellH - 32);
      ctx.clip();
      lines.slice(0, 8).forEach((line, lineIndex) => {
        ctx.fillText(line, x + 17, y + 44 + lineIndex * 29);
      });
      ctx.restore();
    }

    canvas.toBlob((blob) => done(blob), "image/png");
  }

  function wrap(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [""];
    const lines = [];
    let line = words.shift();
    for (const word of words) {
      const candidate = `${line} ${word}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
      } else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
    return lines;
  }

  function rounded(ctx, x, y, width, height, radius) {
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      return;
    }
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function blank() {
    return Array.from({ length: 9 }, () => []);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function slug(value) {
    return (
      String(value || "alignment-chart")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "alignment-chart"
    );
  }

  root.dataset.alignmentReady = "true";
})();
