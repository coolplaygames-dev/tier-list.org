(() => {
  const root = document.querySelector("[data-datapack-studio]");
  if (!root) return;

  const PRESETS = {
    one_player_sleep: {
      namespace: "one_player_sleep",
      desc: "Sets playersSleepingPercentage to 0 so one player can skip the night.",
      load: [
        "# Runs once when /reload or world loads",
        "gamerule playersSleepingPercentage 0",
        'tellraw @a {"text":"[Datapack] One-Player Sleep enabled!","color":"green"}',
      ].join("\n"),
      tick: "# No per-tick loop needed for gamerule-based one-player sleep",
      recipeEnabled: false,
      recipeName: "custom_bed",
      recipeResult: "minecraft:red_bed",
      recipeCount: 1,
      slots: ["", "", "", "minecraft:white_wool", "minecraft:white_wool", "minecraft:white_wool", "minecraft:oak_planks", "minecraft:oak_planks", "minecraft:oak_planks"],
      advEnabled: true,
      advTitle: "Sweet Dreams",
      advIcon: "minecraft:red_bed",
      advDesc: "One-player sleep datapack is active in this world.",
    },
    starter_kit: {
      namespace: "starter_kit",
      desc: "Gives every new player a stone tool kit, torches, and cooked beef once.",
      load: [
        'tellraw @a {"text":"[Starter Kit] Loaded! New players receive survival gear automatically.","color":"gold"}',
      ].join("\n"),
      tick: [
        "# Give starter gear once to players without the starter_kit_given tag",
        "give @a[tag=!starter_kit_given] minecraft:stone_pickaxe 1",
        "give @a[tag=!starter_kit_given] minecraft:stone_axe 1",
        "give @a[tag=!starter_kit_given] minecraft:torch 16",
        "give @a[tag=!starter_kit_given] minecraft:cooked_beef 12",
        "tag @a[tag=!starter_kit_given] add starter_kit_given",
      ].join("\n"),
      recipeEnabled: false,
      recipeName: "bundle_recipe",
      recipeResult: "minecraft:bundle",
      recipeCount: 1,
      slots: ["minecraft:string", "minecraft:leather", "minecraft:string", "minecraft:leather", "", "minecraft:leather", "minecraft:leather", "minecraft:leather", "minecraft:leather"],
      advEnabled: true,
      advTitle: "Ready to Survive",
      advIcon: "minecraft:stone_pickaxe",
      advDesc: "Claimed the automatic survival starter kit.",
    },
    op_recipe: {
      namespace: "custom_recipes",
      desc: "Restores the classic Notch Apple crafting recipe using 8 gold blocks + 1 apple.",
      load: 'tellraw @a {"text":"[Custom Recipes] Classic Enchanted Golden Apple recipe unlocked!","color":"aqua"}',
      tick: "# Pure recipe pack (zero tick overhead)",
      recipeEnabled: true,
      recipeName: "enchanted_golden_apple",
      recipeResult: "minecraft:enchanted_golden_apple",
      recipeCount: 1,
      slots: [
        "minecraft:gold_block", "minecraft:gold_block", "minecraft:gold_block",
        "minecraft:gold_block", "minecraft:apple", "minecraft:gold_block",
        "minecraft:gold_block", "minecraft:gold_block", "minecraft:gold_block",
      ],
      advEnabled: true,
      advTitle: "Golden Era",
      advIcon: "minecraft:enchanted_golden_apple",
      advDesc: "Custom crafting recipes datapack installed.",
    },
    welcome_buffs: {
      namespace: "welcome_hub",
      desc: "Shows a custom welcome title and grants Night Vision + Haste on /reload.",
      load: [
        'title @a title {"text":"Welcome Back!","color":"gold","bold":true}',
        'title @a subtitle {"text":"Custom Datapack Active","color":"gray"}',
        "effect give @a minecraft:haste 120 0 true",
      ].join("\n"),
      tick: "# Add optional repeating commands here",
      recipeEnabled: false,
      recipeName: "torch_batch",
      recipeResult: "minecraft:torch",
      recipeCount: 8,
      slots: ["", "minecraft:coal", "", "", "minecraft:stick", "", "", "", ""],
      advEnabled: true,
      advTitle: "World Upgraded",
      advIcon: "minecraft:beacon",
      advDesc: "Welcome hub datapack loaded cleanly.",
    },
    blank: {
      namespace: "my_datapack",
      desc: "Custom Minecraft Java Edition datapack",
      load: 'say Datapack loaded!',
      tick: "# Runs every game tick (20 times/sec)",
      recipeEnabled: false,
      recipeName: "my_recipe",
      recipeResult: "minecraft:diamond",
      recipeCount: 1,
      slots: ["", "", "", "", "", "", "", "", ""],
      advEnabled: false,
      advTitle: "Hello World",
      advIcon: "minecraft:grass_block",
      advDesc: "Installed a custom datapack.",
    },
  };

  const els = {
    namespace: root.querySelector("[data-dp-namespace]"),
    version: root.querySelector("[data-dp-version]"),
    desc: root.querySelector("[data-dp-desc]"),
    load: root.querySelector("[data-dp-load]"),
    tick: root.querySelector("[data-dp-tick]"),
    recipeEnabled: root.querySelector("[data-dp-recipe-enabled]"),
    recipePanel: root.querySelector("[data-dp-recipe-panel]"),
    recipeName: root.querySelector("[data-dp-recipe-name]"),
    recipeResult: root.querySelector("[data-dp-recipe-result]"),
    recipeCount: root.querySelector("[data-dp-recipe-count]"),
    slots: Array.from(root.querySelectorAll("[data-dp-slot]")),
    advEnabled: root.querySelector("[data-dp-adv-enabled]"),
    advTitle: root.querySelector("[data-dp-adv-title]"),
    advIcon: root.querySelector("[data-dp-adv-icon]"),
    advDesc: root.querySelector("[data-dp-adv-desc]"),
    tree: root.querySelector("[data-dp-tree]"),
    fileCount: root.querySelector("[data-dp-file-count]"),
    activePath: root.querySelector("[data-dp-active-path]"),
    previewCode: root.querySelector("[data-dp-preview-code]"),
    downloadBtn: root.querySelector("[data-dp-download]"),
    copyBtn: root.querySelector("[data-dp-copy-file]"),
  };

  let activeFilePath = "pack.mcmeta";
  let currentFiles = new Map();

  function cleanId(raw, fallback) {
    const s = String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, "_")
      .replace(/^_+|_+$/g, "");
    return s || fallback;
  }

  function cleanItemId(raw, fallback) {
    const s = String(raw || "").trim().toLowerCase();
    if (!s) return fallback;
    return s.includes(":") ? s : `minecraft:${s}`;
  }

  function buildFiles() {
    const packFormat = Number(els.version.value) || 61;
    const is121Plus = packFormat >= 48;
    const fnDir = is121Plus ? "function" : "functions";
    const recipeDir = is121Plus ? "recipe" : "recipes";
    const advDir = is121Plus ? "advancement" : "advancements";
    const tagFnDir = is121Plus ? "tags/function" : "tags/functions";

    const ns = cleanId(els.namespace.value, "my_pack");
    const desc = (els.desc.value || "Custom Minecraft Datapack").trim();
    const files = new Map();

    // 1. pack.mcmeta
    files.set(
      "pack.mcmeta",
      JSON.stringify(
        {
          pack: {
            pack_format: packFormat,
            description: desc,
          },
        },
        null,
        2,
      ) + "\n",
    );

    // 2. minecraft load & tick tags
    files.set(
      `data/minecraft/${tagFnDir}/load.json`,
      JSON.stringify({ values: [`${ns}:load`] }, null, 2) + "\n",
    );
    files.set(
      `data/minecraft/${tagFnDir}/tick.json`,
      JSON.stringify({ values: [`${ns}:tick`] }, null, 2) + "\n",
    );

    // 3. load & tick mcfunctions
    files.set(`data/${ns}/${fnDir}/load.mcfunction`, `${(els.load.value || "# load").trim()}\n`);
    files.set(`data/${ns}/${fnDir}/tick.mcfunction`, `${(els.tick.value || "# tick").trim()}\n`);

    // 4. Optional shaped crafting recipe
    if (els.recipeEnabled.checked) {
      const rName = cleanId(els.recipeName.value, "custom_recipe");
      const outItem = cleanItemId(els.recipeResult.value, "minecraft:diamond");
      const outCount = Math.max(1, Math.min(64, Number(els.recipeCount.value) || 1));
      const keyMap = {};
      const itemToSym = new Map();
      const syms = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
      let nextSym = 0;
      const rows = ["", "", ""];
      for (let i = 0; i < 9; i++) {
        const val = (els.slots[i]?.value || "").trim().toLowerCase();
        const r = Math.floor(i / 3);
        if (!val) {
          rows[r] += " ";
        } else {
          const full = cleanItemId(val, "minecraft:stone");
          if (!itemToSym.has(full)) {
            const sym = syms[nextSym++];
            itemToSym.set(full, sym);
            keyMap[sym] = is121Plus && packFormat >= 61 ? full : { item: full };
          }
          rows[r] += itemToSym.get(full);
        }
      }
      // Ensure non-empty pattern
      if (Object.keys(keyMap).length === 0) {
        keyMap.A = is121Plus && packFormat >= 61 ? "minecraft:diamond" : { item: "minecraft:diamond" };
        rows[0] = " A ";
        rows[1] = " A ";
        rows[2] = "   ";
      }
      const recipeObj = {
        type: "minecraft:crafting_shaped",
        pattern: rows,
        key: keyMap,
        result: is121Plus
          ? { id: outItem, count: outCount }
          : { item: outItem, count: outCount },
      };
      files.set(`data/${ns}/${recipeDir}/${rName}.json`, JSON.stringify(recipeObj, null, 2) + "\n");
    }

    // 5. Optional root advancement
    if (els.advEnabled.checked) {
      const iconId = cleanItemId(els.advIcon.value, "minecraft:grass_block");
      const advObj = {
        display: {
          icon: is121Plus ? { id: iconId } : { item: iconId },
          title: (els.advTitle.value || "Datapack Installed!").trim(),
          description: (els.advDesc.value || "Custom datapack active.").trim(),
          frame: "task",
          show_toast: true,
          announce_to_chat: false,
          background: "minecraft:textures/gui/advancements/backgrounds/stone.png",
        },
        criteria: {
          installed: {
            trigger: "minecraft:tick",
          },
        },
      };
      files.set(`data/${ns}/${advDir}/root.json`, JSON.stringify(advObj, null, 2) + "\n");
    }

    return files;
  }

  function renderPreview() {
    currentFiles = buildFiles();
    const paths = Array.from(currentFiles.keys());
    if (!currentFiles.has(activeFilePath)) activeFilePath = paths[0] || "pack.mcmeta";

    if (els.recipePanel) els.recipePanel.style.opacity = els.recipeEnabled.checked ? "1" : "0.45";
    if (els.fileCount) els.fileCount.textContent = `${paths.length} files`;

    els.tree.innerHTML = "";
    paths.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dp-tree-item" + (p === activeFilePath ? " is-active" : "");
      btn.textContent = p;
      btn.addEventListener("click", () => {
        activeFilePath = p;
        renderPreview();
      });
      els.tree.appendChild(btn);
    });

    els.activePath.textContent = activeFilePath;
    els.previewCode.textContent = currentFiles.get(activeFilePath) || "";
  }

  function applyPreset(key) {
    const p = PRESETS[key] || PRESETS.one_player_sleep;
    els.namespace.value = p.namespace;
    els.desc.value = p.desc;
    els.load.value = p.load;
    els.tick.value = p.tick;
    els.recipeEnabled.checked = p.recipeEnabled;
    els.recipeName.value = p.recipeName;
    els.recipeResult.value = p.recipeResult;
    els.recipeCount.value = String(p.recipeCount);
    els.slots.forEach((inp, i) => {
      inp.value = p.slots[i] || "";
    });
    els.advEnabled.checked = p.advEnabled;
    els.advTitle.value = p.advTitle;
    els.advIcon.value = p.advIcon;
    els.advDesc.value = p.advDesc;
    root.querySelectorAll("[data-dp-preset]").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-dp-preset") === key);
    });
    renderPreview();
  }

  // Pure-JS standard ZIP archive builder (STORE method, IEEE CRC-32) — zero external dependencies
  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createZipBlob(fileMap) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const [name, content] of fileMap.entries()) {
      const nameBytes = enc.encode(name);
      const dataBytes = enc.encode(content);
      const crc = crc32(dataBytes);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // STORE
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5921, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, dataBytes);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5921, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);

      offset += lh.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, fileMap.size, true);
    ev.setUint16(10, fileMap.size, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
  }

  root.querySelectorAll("[data-dp-preset]").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.getAttribute("data-dp-preset")));
  });

  root.querySelectorAll("input, select, textarea").forEach((el) => {
    el.addEventListener("input", renderPreview);
    el.addEventListener("change", renderPreview);
  });

  if (els.downloadBtn) {
    els.downloadBtn.addEventListener("click", () => {
      const files = buildFiles();
      const ns = cleanId(els.namespace.value, "my_pack");
      const blob = createZipBlob(files);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${ns}_datapack.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    });
  }

  if (els.copyBtn) {
    els.copyBtn.addEventListener("click", async () => {
      const content = currentFiles.get(activeFilePath) || "";
      try {
        await navigator.clipboard.writeText(content);
        const orig = els.copyBtn.textContent;
        els.copyBtn.textContent = "Copied!";
        setTimeout(() => { els.copyBtn.textContent = orig; }, 1200);
      } catch {
        // Fallback ignore
      }
    });
  }

  applyPreset("one_player_sleep");
})();
