/* Tier List With Friends — 6-gear collaborative ranking engine.
 * Supports:
 *   - Phase 2 live persistent rooms via Cloudflare Worker + Durable Object (/api/wf/rooms)
 *     with short Room Codes (R-XXXXXXXX), ?r=<roomId> URLs, and server-side Dec 25 / Jan 1 time-locks
 *   - Backward-compatible offline URL-encoded Board Codes (WF1-...) as seamless fallback
 * Invariants:
 *   - No innerHTML with user-provided text (textContent / createTextNode only)
 *   - No inline style attributes (CSP style-src 'self' 'nonce-...')
 */
(function (root) {
  "use strict";

  const TIERS = ["S", "A", "B", "C", "D", "F"];
  const TIER_COLORS = {
    S: "#ff7f7f",
    A: "#ffbf7f",
    B: "#ffdf7f",
    C: "#bfff7f",
    D: "#7fbfff",
    F: "#bf7fff",
  };
  const MAX_ITEMS = 12;
  const MAX_PICKS_PER_FRIEND = 3;
  const STORAGE_KEY = "tl_wf_boards_v1";
  const NAME_KEY = "tl_wf_player_name_v1";
  const VISITOR_KEY = "tl_wf_visitor_id_v1";
  const INAPP_RE = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\//i;
  const LINK_RE = /https?:\/\/|www\.|\.[a-z]{2,}\//i;
  const ROOM_CODE_RE = /^R-([A-Z0-9]{6,12})$/i;

  const PRESETS = {
    holiday_2026: {
      title: "Holiday & Christmas 2026",
      subtitle: "Rank holiday classics, snacks, movies & traditions with your group chat.",
      items: [
        "Hot Cocoa",
        "Home Alone",
        "Gingerbread House",
        "Secret Santa",
        "Peppermint Mocha",
        "Ugly Sweaters",
        "Elf Movie Night",
        "Cinnamon Rolls",
        "Ice Skating",
        "Christmas Eve Pajamas",
        "Eggnog",
        "Fruitcake",
      ],
    },
    wrapped_2026: {
      title: "2026 Year Wrapped",
      subtitle: "Let friends rank your group's best 2026 moments, obsessions & chaos.",
      items: [
        "Late-Night Drive",
        "Best Concert 2026",
        "Group Chat Memes",
        "Weekend Road Trip",
        "Favorite New Game",
        "Comfort Show Binge",
        "Best Coffee Spot",
        "Spontaneous Dinner",
        "Gym Era",
        "3 AM Overthinking",
        "Missed Alarm",
        "Ghosting Plans",
      ],
    },
    new_year_2027: {
      title: "2027 New Year Picks",
      subtitle: "Friends rank 2027 resolutions, midnight plans & bold predictions.",
      items: [
        "Midnight Countdown",
        "Travel More in 2027",
        "Save Money Era",
        "Actually Sleep 8h",
        "Learn a New Skill",
        "More Game Nights",
        "Less Doomscrolling",
        "Cook at Home",
        "New Side Project",
        "Early Morning Runs",
        "Cold Plunge",
        "Zero Caffeine",
      ],
    },
    friend_group: {
      title: "Our Friend Group Tier List",
      subtitle: "Add inside jokes, hangout spots, or games and make everyone defend their tier.",
      items: [
        "Friday Game Night",
        "Taco Tuesday",
        "Karaoke Night",
        "Board Game Chaos",
        "Movie Marathon",
        "Midnight Ramen",
        "Road Trip Playlist",
        "Trivia Night",
        "Bowling Rematch",
        "Brunch Club",
        "Escape Room",
        "Last-Minute Cancel",
      ],
    },
  };

  function cleanText(raw, maxLen) {
    return String(raw || "")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLen);
  }

  function validTier(tier) {
    const t = String(tier || "").toUpperCase();
    return TIERS.includes(t) ? t : "S";
  }

  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(b64) {
    const norm = String(b64 || "").replace(/-/g, "+").replace(/_/g, "/");
    const pad = norm.length % 4 ? "=".repeat(4 - (norm.length % 4)) : "";
    const bin = atob(norm + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encodeBoard(board) {
    if (board && board.roomId) {
      return `R-${String(board.roomId).toUpperCase()}`;
    }
    const compact = {
      v: 1,
      p: PRESETS[board.preset] ? board.preset : "holiday_2026",
      h: cleanText(board.host || "Host", 20),
      g: Math.max(0, Math.min(50, Number(board.gen) || 0)),
      e: (board.entries || []).slice(0, MAX_ITEMS).map((entry) => [
        validTier(entry.tier),
        cleanText(entry.item, 36),
        cleanText(entry.by, 20),
        cleanText(entry.note || "", 120),
      ]),
    };
    return "WF1-" + toBase64Url(JSON.stringify(compact));
  }

  function decodeBoard(rawCode) {
    const trimmed = String(rawCode || "").trim();
    if (!trimmed.startsWith("WF1-")) return null;
    try {
      const parsed = JSON.parse(fromBase64Url(trimmed.slice(4)));
      if (!parsed || typeof parsed !== "object") return null;
      const preset = PRESETS[parsed.p] ? parsed.p : "holiday_2026";
      const entries = Array.isArray(parsed.e)
        ? parsed.e
            .slice(0, MAX_ITEMS)
            .map((row) => ({
              tier: validTier(row[0]),
              item: cleanText(row[1], 36),
              by: cleanText(row[2] || "Friend", 20),
              note: cleanText(row[3] || "", 120),
            }))
            .filter((entry) => entry.item.length > 0)
        : [];
      return {
        preset,
        host: cleanText(parsed.h || "Host", 20) || "Host",
        gen: Math.max(0, Math.min(50, Number(parsed.g) || 0)),
        entries,
      };
    } catch {
      return null;
    }
  }

  function parseRoomCode(rawCode) {
    const trimmed = String(rawCode || "").trim();
    const m = trimmed.match(ROOM_CODE_RE);
    return m ? m[1].toLowerCase() : "";
  }

  function buildShareUrl(board, origin) {
    const base = origin || (typeof location !== "undefined" && location.origin ? location.origin : "https://tier-list.org");
    if (board && board.roomId) {
      return `${base}/with-friends?r=${encodeURIComponent(board.roomId)}&utm_source=wf_share&utm_medium=social`;
    }
    const code = encodeBoard(board);
    return `${base}/with-friends?b=${encodeURIComponent(code)}&utm_source=wf_share&utm_medium=social`;
  }

  function buildShareMessage(board, opts) {
    const o = opts || {};
    const preset = PRESETS[board.preset] || PRESETS.holiday_2026;
    const url = buildShareUrl(board, o.origin);
    const code = encodeBoard(board);
    const count = (board.entries || []).length;
    if (o.replyTo) {
      return `I added my picks to your ${preset.title} tier list, ${cleanText(o.replyTo, 20)}! Now rank 1–3 items on mine (Code: ${code}): ${url}`;
    }
    const sealText = board.locked && board.unlockMode === "dec25"
      ? " (notes unlock Dec 25!)"
      : board.locked && board.unlockMode === "jan1"
        ? " (notes unlock Jan 1, 2027!)"
        : "";
    return `Rank 1–3 items on ${cleanText(board.host || "my", 20)}'s ${preset.title} tier list (${count}/${MAX_ITEMS} filled)${sealText} — no sign-up: ${url}`;
  }

  function getVisitorId() {
    try {
      let id = localStorage.getItem(VISITOR_KEY);
      if (!id) {
        id = `v_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
        localStorage.setItem(VISITOR_KEY, id);
      }
      return id;
    } catch {
      return `v_${Date.now().toString(36)}`;
    }
  }

  function track(eventName, props) {
    try {
      if (typeof root.pvuv === "function") {
        root.pvuv("event", eventName, props || {});
      }
    } catch {
      // telemetry must never break UX
    }
    try {
      if (typeof root.plausible === "function") {
        root.plausible(eventName, { props: props || {} });
      }
    } catch {
      // noop
    }
  }

  function loadCircle() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
    } catch {
      return [];
    }
  }

  function saveCircle(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify((list || []).slice(0, 6)));
    } catch {
      // noop
    }
  }

  function rememberBoard(board) {
    const code = encodeBoard(board);
    const host = cleanText(board.host || "Host", 20);
    const list = loadCircle().filter((item) => item && item.code !== code && item.host !== host);
    list.unshift({
      host,
      preset: board.preset,
      count: (board.entries || []).length,
      code,
      roomId: board.roomId || "",
    });
    saveCircle(list.slice(0, 6));
  }

  function unlockLabel(board) {
    if (!board || !board.locked) return "";
    if (board.unlockMode === "dec25") return "Sealed until Dec 25, 2026";
    if (board.unlockMode === "jan1") return "Sealed until Jan 1, 2027 (00:00 UTC)";
    return "Sealed until unlock date";
  }

  function drawStoryCanvas(canvas, board) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const preset = PRESETS[board.preset] || PRESETS.holiday_2026;
    const code = encodeBoard(board);
    const shortPreview = code.length > 26 ? `${code.slice(0, 22)}...` : code;

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#10131d");
    bg.addColorStop(1, "#090b10");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#f4c95d";
    ctx.font = "800 34px system-ui, -apple-system, sans-serif";
    ctx.fillText("TIER LIST WITH FRIENDS", W / 2, 180);

    ctx.fillStyle = "#f7f6f2";
    ctx.font = "800 58px Georgia, serif";
    ctx.fillText(`${cleanText(board.host || "Our", 20)}'s ${preset.title}`.slice(0, 34), W / 2, 260);

    ctx.fillStyle = "#c9cedb";
    ctx.font = "600 32px system-ui, sans-serif";
    const sub = board.locked
      ? `${(board.entries || []).length} / ${MAX_ITEMS} ranked · ${unlockLabel(board)}`
      : `${(board.entries || []).length} / ${MAX_ITEMS} ranked — fill 1–3 tiers for me!`;
    ctx.fillText(sub, W / 2, 322);

    const startY = 390;
    const rowH = 165;
    const padX = 72;
    const boxW = W - padX * 2;

    TIERS.forEach((tier, idx) => {
      const y = startY + idx * (rowH + 14);
      ctx.fillStyle = "#171b27";
      ctx.fillRect(padX, y, boxW, rowH);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2;
      ctx.strokeRect(padX, y, boxW, rowH);

      ctx.fillStyle = TIER_COLORS[tier];
      ctx.fillRect(padX, y, 118, rowH);
      ctx.fillStyle = "#0a0b0f";
      ctx.font = "900 56px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(tier, padX + 59, y + 102);

      const items = (board.entries || []).filter((e) => e.tier === tier);
      ctx.textAlign = "left";
      ctx.fillStyle = items.length ? "#f7f6f2" : "#778099";
      ctx.font = "700 30px system-ui, sans-serif";
      const label = items.length
        ? items.map((e) => `${e.item} (${e.by})`).join("  ·  ").slice(0, 48)
        : "Open slot — tap link to rank";
      ctx.fillText(label, padX + 146, y + 94);
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "#f4c95d";
    ctx.fillRect(110, 1520, W - 220, 88);
    ctx.fillStyle = "#0a0b0f";
    ctx.font = "900 32px system-ui, sans-serif";
    ctx.fillText("RANK MY BOARD AT TIER-LIST.ORG/WITH-FRIENDS", W / 2, 1575);

    ctx.fillStyle = "#d9deea";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText(`NO LINK? SEARCH "TIER-LIST.ORG" · CODE: ${shortPreview}`, W / 2, 1660);
  }

  async function apiCreateRoom(payload) {
    const res = await fetch("/api/wf/rooms", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function apiGetRoom(roomId) {
    const res = await fetch(`/api/wf/rooms/${encodeURIComponent(roomId)}`, { method: "GET" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function apiAddPick(roomId, payload) {
    const res = await fetch(`/api/wf/rooms/${encodeURIComponent(roomId)}/picks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function init() {
    if (typeof document === "undefined") return;
    const app = document.querySelector("[data-wf-app]");
    if (!app) return;

    const params = new URLSearchParams(window.location.search || "");
    const incomingRoomId = (params.get("r") || "").trim().toLowerCase();
    const incomingOffline = decodeBoard(params.get("b") || "");
    const savedName = (() => {
      try {
        return cleanText(localStorage.getItem(NAME_KEY) || "", 20);
      } catch {
        return "";
      }
    })();

    const state = {
      board: incomingOffline || {
        roomId: "",
        preset: "holiday_2026",
        host: savedName || "Your",
        unlockMode: "now",
        locked: false,
        gen: 0,
        entries: [],
        circle: [],
      },
      invitedBy: incomingOffline ? incomingOffline.host : "",
      myPicksCount: 0,
      autoCreatedOwn: null,
      busy: false,
    };

    if (incomingOffline) {
      rememberBoard(incomingOffline);
      track("wf_invite_land", { preset: incomingOffline.preset, gen: incomingOffline.gen, filled: incomingOffline.entries.length });
    }

    const hostBanner = app.querySelector("[data-wf-host-banner]");
    const boardHeading = app.querySelector("[data-wf-board-heading]");
    const boardSub = app.querySelector("[data-wf-board-sub]");
    const progressEl = app.querySelector("[data-wf-progress]");
    const notesWrap = app.querySelector("[data-wf-notes-wrap]");
    const notesList = app.querySelector("[data-wf-notes-list]");
    const playerInput = app.querySelector("[data-wf-player-name]");
    const tierSelect = app.querySelector("[data-wf-tier-select]");
    const unlockSelect = app.querySelector("[data-wf-unlock-select]");
    const unlockWrap = app.querySelector("[data-wf-unlock-wrap]");
    const itemSelect = app.querySelector("[data-wf-item-select]");
    const customItemInput = app.querySelector("[data-wf-custom-item]");
    const noteInput = app.querySelector("[data-wf-note]");
    const makeMineChk = app.querySelector("[data-wf-make-mine]");
    const makeMineLabel = app.querySelector("[data-wf-make-mine-label]");
    const addPickBtn = app.querySelector("[data-wf-add-pick]");
    const newBoardBtn = app.querySelector("[data-wf-new-board]");
    const statusEl = app.querySelector("[data-wf-status]");
    const sendBackBtn = app.querySelector("[data-wf-send-back]");
    const boardCodeEl = app.querySelector("[data-wf-board-code]");
    const shareNativeBtn = app.querySelector("[data-wf-share-native]");
    const copyLinkBtn = app.querySelector("[data-wf-copy-link]");
    const downloadStoryBtn = app.querySelector("[data-wf-download-story]");
    const inAppHint = app.querySelector("[data-wf-inapp-hint]");
    const codeInput = app.querySelector("[data-wf-code-input]");
    const loadCodeBtn = app.querySelector("[data-wf-load-code]");
    const codeMsg = app.querySelector("[data-wf-code-msg]");
    const circleEl = app.querySelector("[data-wf-circle]");
    const circleList = app.querySelector("[data-wf-circle-list]");

    if (playerInput && savedName) playerInput.value = savedName;
    if (inAppHint && INAPP_RE.test(navigator.userAgent || "")) inAppHint.hidden = false;

    function setStatus(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function activeShareBoard() {
      return state.autoCreatedOwn || state.board;
    }

    function syncUrlToRoom(roomId) {
      if (!roomId || typeof history === "undefined" || !history.replaceState) return;
      try {
        history.replaceState(null, "", `/with-friends?r=${encodeURIComponent(roomId)}`);
      } catch {
        // noop
      }
    }

    function renderPresetButtons() {
      app.querySelectorAll("[data-wf-preset]").forEach((btn) => {
        const active = btn.getAttribute("data-wf-preset") === state.board.preset;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    function renderItemOptions() {
      if (!itemSelect) return;
      const preset = PRESETS[state.board.preset] || PRESETS.holiday_2026;
      const taken = new Set(state.board.entries.map((e) => e.item.toLowerCase()));
      const remaining = preset.items.filter((item) => !taken.has(item.toLowerCase()));
      itemSelect.textContent = "";
      const list = remaining.length ? remaining : preset.items;
      list.forEach((item) => {
        const opt = document.createElement("option");
        opt.value = item;
        opt.textContent = item;
        itemSelect.appendChild(opt);
      });
    }

    function renderBoard() {
      const preset = PRESETS[state.board.preset] || PRESETS.holiday_2026;
      if (boardHeading) {
        const h = cleanText(state.board.host, 20);
        boardHeading.textContent = h && h !== "Your" ? `${h}'s ${preset.title}` : preset.title;
      }
      if (boardSub) {
        boardSub.textContent = state.board.locked
          ? `${preset.subtitle} (${unlockLabel(state.board)} — notes stay hidden server-side until reveal day.)`
          : preset.subtitle;
      }
      if (progressEl) {
        const liveTag = state.board.roomId ? " · Live room" : "";
        progressEl.textContent = `${state.board.entries.length} / ${MAX_ITEMS} ranked${liveTag}`;
      }
      if (unlockWrap) {
        unlockWrap.hidden = Boolean(state.board.roomId);
      }

      TIERS.forEach((tier) => {
        const slot = app.querySelector(`[data-wf-tier-list="${tier}"]`);
        if (!slot) return;
        slot.textContent = "";
        const items = state.board.entries.filter((e) => e.tier === tier);
        if (!items.length) {
          const empty = document.createElement("span");
          empty.className = "wf-empty-slot";
          empty.textContent = "Waiting for a friend's pick";
          slot.appendChild(empty);
          return;
        }
        items.forEach((entry) => {
          const chip = document.createElement("span");
          chip.className = "wf-chip";
          const titleSpan = document.createElement("strong");
          titleSpan.textContent = entry.item;
          const bySpan = document.createElement("small");
          bySpan.textContent = entry.noteLocked ? ` · ${entry.by} (sealed note)` : ` · ${entry.by}`;
          chip.appendChild(titleSpan);
          chip.appendChild(bySpan);
          slot.appendChild(chip);
        });
      });

      if (notesWrap && notesList) {
        const noted = state.board.entries.filter((e) => e.note || e.noteLocked);
        notesList.textContent = "";
        notesWrap.hidden = noted.length === 0;
        noted.forEach((entry) => {
          const li = document.createElement("li");
          const who = document.createElement("strong");
          who.textContent = `${entry.by} (${entry.tier} · ${entry.item}): `;
          const text = document.createTextNode(
            entry.noteLocked ? `[${unlockLabel(state.board)}]` : entry.note,
          );
          li.appendChild(who);
          li.appendChild(text);
          notesList.appendChild(li);
        });
      }

      if (hostBanner) {
        hostBanner.textContent = "";
        if (state.invitedBy) {
          hostBanner.hidden = false;
          const strong = document.createElement("strong");
          strong.textContent = `${state.invitedBy} invited you to rank 1–3 picks on their ${preset.title} board.`;
          hostBanner.appendChild(strong);
          if (makeMineLabel) {
            makeMineLabel.textContent = `Also start my own Friends Tier List so ${state.invitedBy} can rank mine back`;
          }
        } else {
          hostBanner.hidden = true;
          if (makeMineLabel) {
            makeMineLabel.textContent = "Also start my own Friends Tier List link so friends can rank mine back";
          }
        }
      }

      if (sendBackBtn) {
        const showBack = Boolean(state.invitedBy && state.myPicksCount > 0);
        sendBackBtn.hidden = !showBack;
        if (showBack) {
          sendBackBtn.textContent = `Send your board back to ${state.invitedBy}`;
        }
      }

      if (boardCodeEl) {
        boardCodeEl.textContent = encodeBoard(activeShareBoard());
      }

      renderPresetButtons();
      renderItemOptions();
      renderCircle();
    }

    function renderCircle() {
      if (!circleEl || !circleList) return;
      const currentCode = encodeBoard(state.board);
      const serverPeers = (state.board.circle || []).map((c) => ({
        host: c.host,
        preset: c.preset || state.board.preset,
        code: `R-${String(c.roomId).toUpperCase()}`,
        roomId: c.roomId,
      }));
      const merged = [];
      const seen = new Set([currentCode]);
      serverPeers.concat(loadCircle()).forEach((peer) => {
        if (!peer || !peer.code || seen.has(peer.code)) return;
        seen.add(peer.code);
        merged.push(peer);
      });
      const peers = merged.slice(0, 4);

      circleList.textContent = "";
      circleEl.hidden = peers.length === 0;
      peers.forEach((peer) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wf-circle-btn";
        const name = document.createElement("span");
        name.textContent = `${peer.host}'s ${(PRESETS[peer.preset] || PRESETS.holiday_2026).title}`;
        const go = document.createElement("strong");
        go.textContent = "Rank →";
        btn.appendChild(name);
        btn.appendChild(go);
        btn.addEventListener("click", () => {
          if (peer.roomId) {
            openLiveRoom(peer.roomId, true);
            return;
          }
          const decoded = decodeBoard(peer.code);
          if (!decoded) return;
          state.board = decoded;
          state.invitedBy = decoded.host;
          state.myPicksCount = 0;
          state.autoCreatedOwn = null;
          track("wf_circle_open", { preset: decoded.preset });
          renderBoard();
          setStatus(`Opened ${decoded.host}'s board — drop 1–3 picks!`);
        });
        circleList.appendChild(btn);
      });
    }

    async function openLiveRoom(roomId, asInvite) {
      setStatus("Loading live room...");
      try {
        const data = await apiGetRoom(roomId);
        if (!data?.room) throw new Error("Room not found");
        state.board = data.room;
        state.invitedBy = asInvite ? data.room.host : "";
        state.myPicksCount = 0;
        state.autoCreatedOwn = null;
        rememberBoard(data.room);
        syncUrlToRoom(data.room.roomId);
        track("wf_room_loaded", { preset: data.room.preset, locked: data.room.locked ? 1 : 0, gen: data.room.gen });
        renderBoard();
        setStatus(`Loaded ${data.room.host}'s live room (${data.room.entries.length}/${MAX_ITEMS} ranked).`);
      } catch (err) {
        setStatus(err?.message || "Could not load that room code.");
      }
    }

    if (incomingRoomId) {
      openLiveRoom(incomingRoomId, true);
    }

    app.querySelectorAll("[data-wf-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const presetKey = btn.getAttribute("data-wf-preset");
        if (!PRESETS[presetKey]) return;
        const player = cleanText(playerInput ? playerInput.value : "", 20);
        state.board = {
          roomId: "",
          preset: presetKey,
          host: player || "Your",
          unlockMode: unlockSelect ? unlockSelect.value : "now",
          locked: false,
          gen: 0,
          entries: [],
          circle: [],
        };
        state.invitedBy = "";
        state.myPicksCount = 0;
        state.autoCreatedOwn = null;
        track("wf_preset_switch", { preset: presetKey });
        renderBoard();
      });
    });

    if (addPickBtn) {
      addPickBtn.addEventListener("click", async () => {
        if (state.busy) return;
        const player = cleanText(playerInput ? playerInput.value : "", 20);
        if (!player) {
          setStatus("Type your name first so your friends know who made the pick.");
          return;
        }
        const customItem = cleanText(customItemInput ? customItemInput.value : "", 36);
        const chosenItem = customItem || cleanText(itemSelect ? itemSelect.value : "", 36);
        if (!chosenItem) {
          setStatus("Pick an item or type your own.");
          return;
        }
        const note = cleanText(noteInput ? noteInput.value : "", 120);
        if (LINK_RE.test(note) || LINK_RE.test(chosenItem) || LINK_RE.test(player)) {
          setStatus("Links are not allowed in names, items, or notes.");
          return;
        }
        if (state.board.entries.length >= MAX_ITEMS) {
          setStatus("This board already has 12 picks! Start your own fresh board to keep ranking.");
          return;
        }
        if (state.invitedBy && state.myPicksCount >= MAX_PICKS_PER_FRIEND) {
          setStatus(`You already added ${MAX_PICKS_PER_FRIEND} picks on ${state.invitedBy}'s board — now send your own board back!`);
          return;
        }

        const tier = validTier(tierSelect ? tierSelect.value : "S");
        const unlockMode = unlockSelect ? unlockSelect.value : "now";
        const visitorId = getVisitorId();
        try {
          localStorage.setItem(NAME_KEY, player);
        } catch {
          // noop
        }

        state.busy = true;
        setStatus("Saving your pick...");

        try {
          if (state.board.roomId) {
            // Existing live Durable Object room
            const wantOwn = Boolean(state.invitedBy && makeMineChk && makeMineChk.checked && !state.autoCreatedOwn);
            const res = await apiAddPick(state.board.roomId, {
              authorName: player,
              item: chosenItem,
              tier,
              note,
              preset: state.board.preset,
              unlockMode: state.board.unlockMode || "now",
              parentGen: state.board.gen || 0,
              makeMine: wantOwn,
              visitorId,
            });
            state.board = res.room;
            state.myPicksCount += 1;
            if (res.ownRoom?.room) {
              state.autoCreatedOwn = res.ownRoom.room;
              rememberBoard(res.ownRoom.room);
            }
            rememberBoard(state.board);
          } else if (!state.invitedBy) {
            // Brand new board -> create persistent Durable Object room!
            const res = await apiCreateRoom({
              preset: state.board.preset,
              hostName: player,
              unlockMode,
              starterPick: { tier, item: chosenItem, note },
              visitorId,
            });
            state.board = res.room;
            state.myPicksCount += 1;
            rememberBoard(res.room);
            syncUrlToRoom(res.room.roomId);
          } else {
            // Offline WF1 invited board fallback
            state.board.entries.push({ tier, item: chosenItem, by: player, note });
            state.myPicksCount += 1;
            if (makeMineChk && makeMineChk.checked && !state.autoCreatedOwn) {
              state.autoCreatedOwn = {
                preset: state.board.preset,
                host: player,
                gen: Math.min(50, (state.board.gen || 0) + 1),
                entries: [{ tier, item: chosenItem, by: player, note }],
              };
              rememberBoard(state.autoCreatedOwn);
            }
            rememberBoard(state.board);
          }

          if (customItemInput) customItemInput.value = "";
          if (noteInput) noteInput.value = "";
          track("wf_pick_added", {
            preset: state.board.preset,
            tier,
            live_do: state.board.roomId ? 1 : 0,
            gen: state.board.gen,
            auto_own: state.autoCreatedOwn ? 1 : 0,
          });
          renderBoard();
          if (state.invitedBy && state.autoCreatedOwn) {
            setStatus(`Locked ${chosenItem} into ${tier}-tier! Your own live room (${encodeBoard(state.autoCreatedOwn)}) is ready — tap "Send your board back to ${state.invitedBy}".`);
          } else {
            setStatus(`Locked ${chosenItem} into ${tier}-tier (${state.board.entries.length}/${MAX_ITEMS}). Share your link or code ${encodeBoard(state.board)}!`);
          }
        } catch (err) {
          // If server rejects a business rule (duplicate slot / max picks), surface cleanly;
          // only fall back to offline mode when live rooms API is unavailable (503/network).
          const msg = String(err?.message || "");
          if (/already ranked|Max 3 picks|already has 12|not allowed/i.test(msg)) {
            setStatus(msg);
          } else {
            if (!state.invitedBy && state.board.host === "Your") state.board.host = player;
            state.board.entries.push({ tier, item: chosenItem, by: player, note });
            state.myPicksCount += 1;
            rememberBoard(state.board);
            if (customItemInput) customItemInput.value = "";
            if (noteInput) noteInput.value = "";
            renderBoard();
            setStatus(`Saved ${chosenItem} into ${tier}-tier offline — copy your Board Code to share!`);
          }
        } finally {
          state.busy = false;
        }
      });
    }

    if (newBoardBtn) {
      newBoardBtn.addEventListener("click", () => {
        const player = cleanText(playerInput ? playerInput.value : "", 20);
        state.board = {
          roomId: "",
          preset: state.board.preset,
          host: player || "Your",
          unlockMode: unlockSelect ? unlockSelect.value : "now",
          locked: false,
          gen: 0,
          entries: [],
          circle: [],
        };
        state.invitedBy = "";
        state.myPicksCount = 0;
        state.autoCreatedOwn = null;
        if (typeof history !== "undefined" && history.replaceState) {
          try {
            history.replaceState(null, "", "/with-friends");
          } catch {
            // noop
          }
        }
        renderBoard();
        setStatus("Fresh board ready — add 1 starter pick to open a live room link!");
      });
    }

    function copyText(text, okMsg) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(text).then(
          () => setStatus(okMsg),
          () => setStatus("Copy the Board Code above and paste it into your chat."),
        );
      } else {
        setStatus("Copy the Board Code above and paste it into your chat.");
      }
    }

    function shareBoard(replyMode) {
      const target = replyMode && state.autoCreatedOwn ? state.autoCreatedOwn : activeShareBoard();
      const msg = buildShareMessage(target, { replyTo: replyMode ? state.invitedBy : "" });
      const url = buildShareUrl(target);
      track("wf_share", { preset: target.preset, mode: replyMode ? "send_back" : "share", gen: target.gen });
      if (navigator.share) {
        navigator.share({ title: "Tier List With Friends", text: msg, url }).catch(() => {
          copyText(msg, "Copied board link + message! Paste it into your group chat.");
        });
      } else {
        copyText(msg, "Copied board link + message! Paste it into your group chat.");
      }
    }

    if (shareNativeBtn) shareNativeBtn.addEventListener("click", () => shareBoard(false));
    if (sendBackBtn) sendBackBtn.addEventListener("click", () => shareBoard(true));
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener("click", () => {
        const target = activeShareBoard();
        const code = encodeBoard(target);
        const msg = `${buildShareMessage(target)}\nBoard Code: ${code}`;
        track("wf_copy_link", { preset: target.preset, gen: target.gen });
        copyText(msg, "Copied link + Board Code! Paste into Snapchat, TikTok, or Messages.");
      });
    }

    if (downloadStoryBtn) {
      downloadStoryBtn.addEventListener("click", () => {
        const canvas = document.createElement("canvas");
        canvas.width = 1080;
        canvas.height = 1920;
        drawStoryCanvas(canvas, activeShareBoard());
        track("wf_story_png", { preset: activeShareBoard().preset });
        if (canvas.toBlob) {
          canvas.toBlob((blob) => {
            if (!blob) return;
            const a = document.createElement("a");
            const objUrl = URL.createObjectURL(blob);
            a.href = objUrl;
            a.download = `tier-list-with-friends-${activeShareBoard().preset}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
            setStatus("Saved 9:16 Story PNG stamped with your Board Code!");
          }, "image/png");
        }
      });
    }

    if (loadCodeBtn && codeInput) {
      loadCodeBtn.addEventListener("click", () => {
        const raw = codeInput.value;
        const roomId = parseRoomCode(raw);
        if (roomId) {
          if (codeMsg) codeMsg.textContent = "Opening live room...";
          openLiveRoom(roomId, true).then(() => {
            if (codeMsg) codeMsg.textContent = `Opened live room R-${roomId.toUpperCase()}!`;
          });
          return;
        }
        const decoded = decodeBoard(raw);
        if (!decoded) {
          if (codeMsg) codeMsg.textContent = "Enter a Room Code like R-A8K3M2P9 or an offline WF1-... code.";
          return;
        }
        state.board = decoded;
        state.invitedBy = decoded.host;
        state.myPicksCount = 0;
        state.autoCreatedOwn = null;
        rememberBoard(decoded);
        if (codeMsg) codeMsg.textContent = `Loaded ${decoded.host}'s board (${decoded.entries.length}/${MAX_ITEMS} ranked)!`;
        track("wf_code_open", { preset: decoded.preset, gen: decoded.gen });
        renderBoard();
      });
    }

    renderBoard();
  }

  root.TierListWithFriends = {
    PRESETS,
    TIERS,
    encodeBoard,
    decodeBoard,
    parseRoomCode,
    buildShareUrl,
    buildShareMessage,
    drawStoryCanvas,
    init,
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
