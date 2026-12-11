/* SLG Alliance Contribution & Chest Tracker — 100% pure-browser R4/R5 officer workbench.
 * Supports:
 *   - 4 heavy-spender SLG presets: Kingshot, Total Battle, Last War: Survival, Whiteout Survival
 *   - 3-second paste import (comma / Tab / pipe / semicolon, K/M shorthand, quoted numbers)
 *   - Custom weekly quota thresholds & deterministic S / A / B / C / Kick-Risk grading
 *   - 4 exports: Discord Markdown report, unredacted TSV (copy + download), 1200px HD PNG canvas,
 *     and read-only #clan=<base64url> shareable snapshot links with 1-click Fork to Editable Copy
 * Invariants:
 *   - Zero innerHTML usage anywhere (DOM createElement / textContent / createTextNode only)
 *   - Zero inline style attributes (CSP style-src 'self' 'nonce-...')
 *   - English-only UI
 */
(function (root) {
  "use strict";

  const STORAGE_KEY = "tl_slg_alliance_tracker_v1";
  const MAX_MEMBERS = 100;

  const PRESETS = {
    kingshot: {
      id: "kingshot",
      name: "Kingshot",
      allianceDefault: "[KNG] Crown Vanguard",
      weekDefault: "Week 49 · Bear Hunt & KvK Prep",
      metricsSummary: "Bear Hunt Damage + KvK Prep + Alliance Tech + Weekly Chests",
      powerLabel: "Power (M)",
      chestsLabel: "Weekly Chests",
      eventLabel: "Bear / KvK Pts",
      minChestsLabel: "Min Weekly Chests",
      minEventLabel: "Min Bear / KvK Pts",
      defaults: { minChests: 35, minEventPts: 18000, kickThreshold: 45 },
      demo: [
        { name: "SovereignRex", powerM: 218.4, chests: 74, eventPts: 42500 },
        { name: "ValkyrieNova", powerM: 186.2, chests: 66, eventPts: 35800 },
        { name: "AshbornKng", powerM: 164.0, chests: 58, eventPts: 31200 },
        { name: "IronBanner", powerM: 148.5, chests: 51, eventPts: 26900 },
        { name: "CrimsonLance", powerM: 139.1, chests: 47, eventPts: 24400 },
        { name: "StormWarden", powerM: 127.8, chests: 44, eventPts: 22100 },
        { name: "KestrelR4", powerM: 118.4, chests: 42, eventPts: 20800 },
        { name: "BrambleShield", powerM: 109.0, chests: 39, eventPts: 19600 },
        { name: "CobaltSpear", powerM: 102.6, chests: 36, eventPts: 18400 },
        { name: "DuskArcher", powerM: 96.3, chests: 35, eventPts: 17900 },
        { name: "GrimForge", powerM: 91.5, chests: 28, eventPts: 14200 },
        { name: "MireScout", powerM: 84.2, chests: 24, eventPts: 11800 },
        { name: "LanternAlt", powerM: 76.9, chests: 19, eventPts: 9600 },
        { name: "SilentKeep", powerM: 71.4, chests: 10, eventPts: 5100 },
        { name: "GhostFarm09", powerM: 64.0, chests: 3, eventPts: 1400 },
      ],
    },
    total_battle: {
      id: "total_battle",
      name: "Total Battle",
      allianceDefault: "[VLG] Valhalla Guard",
      weekDefault: "Week 49 · Crypt & Ancients Cycle",
      metricsSummary: "Crypt Chests + Citadel + Ancients + Epic Points",
      powerLabel: "Might (M)",
      chestsLabel: "Crypt Chests",
      eventLabel: "Epic / Ancients Pts",
      minChestsLabel: "Min Crypt Chests",
      minEventLabel: "Min Epic / Ancients Pts",
      defaults: { minChests: 50, minEventPts: 25000, kickThreshold: 45 },
      demo: [
        { name: "JarlsWrath", powerM: 412.0, chests: 108, eventPts: 59000 },
        { name: "Runeblade", powerM: 365.5, chests: 92, eventPts: 49500 },
        { name: "AegisOfOdin", powerM: 320.2, chests: 84, eventPts: 43200 },
        { name: "CryptRaider", powerM: 284.8, chests: 71, eventPts: 36400 },
        { name: "SilverShield", powerM: 251.0, chests: 64, eventPts: 32100 },
        { name: "TorchBearer", powerM: 229.4, chests: 60, eventPts: 29800 },
        { name: "FenrirBite", powerM: 205.6, chests: 56, eventPts: 27400 },
        { name: "StoneCitadel", powerM: 188.1, chests: 53, eventPts: 26200 },
        { name: "HelheimGuard", powerM: 174.3, chests: 51, eventPts: 25100 },
        { name: "AmberSpear", powerM: 162.0, chests: 48, eventPts: 24200 },
        { name: "BarrowKnight", powerM: 144.5, chests: 38, eventPts: 18900 },
        { name: "MossWatch", powerM: 128.9, chests: 31, eventPts: 15600 },
        { name: "OakhavenAlt", powerM: 112.0, chests: 25, eventPts: 12400 },
        { name: "RustyPike", powerM: 98.4, chests: 14, eventPts: 6800 },
        { name: "IdleSquire", powerM: 82.1, chests: 5, eventPts: 2100 },
      ],
    },
    last_war: {
      id: "last_war",
      name: "Last War: Survival",
      allianceDefault: "[WLF] Iron Wolves",
      weekDefault: "Week 49 · VS Duel Mon–Sat",
      metricsSummary: "VS Alliance Duel Mon–Sat + Donations + Desert Storm",
      powerLabel: "Power (M)",
      chestsLabel: "Donations / Chests",
      eventLabel: "VS Duel Pts (K)",
      minChestsLabel: "Min Donations / Chests",
      minEventLabel: "Min VS Duel Pts (K)",
      defaults: { minChests: 40, minEventPts: 30000, kickThreshold: 45 },
      demo: [
        { name: "TankCommander", powerM: 168.5, chests: 84, eventPts: 72000 },
        { name: "ApexKimberly", powerM: 154.2, chests: 75, eventPts: 61500 },
        { name: "DroneStrike", powerM: 141.0, chests: 66, eventPts: 52800 },
        { name: "DesertViper", powerM: 129.4, chests: 58, eventPts: 44600 },
        { name: "RedConvoy", powerM: 119.8, chests: 52, eventPts: 39400 },
        { name: "RadarOpsR4", powerM: 112.1, chests: 48, eventPts: 36800 },
        { name: "SteelBunker", powerM: 104.6, chests: 45, eventPts: 34200 },
        { name: "AmmoRunner", powerM: 98.0, chests: 42, eventPts: 31900 },
        { name: "ScrapMedic", powerM: 93.4, chests: 40, eventPts: 30400 },
        { name: "NightPatrol", powerM: 88.7, chests: 38, eventPts: 29100 },
        { name: "TrenchWalker", powerM: 82.5, chests: 30, eventPts: 22400 },
        { name: "DustyTruck", powerM: 76.2, chests: 25, eventPts: 17900 },
        { name: "OutpostSeven", powerM: 69.8, chests: 20, eventPts: 14500 },
        { name: "LowFuelAlt", powerM: 62.4, chests: 11, eventPts: 7800 },
        { name: "AFKShelter", powerM: 55.0, chests: 2, eventPts: 1900 },
      ],
    },
    whiteout_survival: {
      id: "whiteout_survival",
      name: "Whiteout Survival",
      allianceDefault: "[ICE] Frost Vanguard",
      weekDefault: "Week 49 · SvS Prep & Bear Trap",
      metricsSummary: "Bear Trap + SvS Prep + Foundry + Crazy Joe",
      powerLabel: "Power (M)",
      chestsLabel: "Weekly Chests",
      eventLabel: "SvS / Bear Pts (K)",
      minChestsLabel: "Min Weekly Chests",
      minEventLabel: "Min SvS / Bear Pts (K)",
      defaults: { minChests: 45, minEventPts: 22000, kickThreshold: 45 },
      demo: [
        { name: "GlacierKing", powerM: 295.0, chests: 96, eventPts: 51200 },
        { name: "PolarRally", powerM: 261.4, chests: 84, eventPts: 43800 },
        { name: "FurnaceFC8", powerM: 234.8, chests: 76, eventPts: 38500 },
        { name: "BearTrapPro", powerM: 208.2, chests: 65, eventPts: 32900 },
        { name: "SvSMarshal", powerM: 192.5, chests: 59, eventPts: 29400 },
        { name: "FoundryLead", powerM: 178.1, chests: 54, eventPts: 27100 },
        { name: "CrazyJoeAce", powerM: 164.0, chests: 50, eventPts: 24800 },
        { name: "TundraShield", powerM: 151.6, chests: 47, eventPts: 23200 },
        { name: "FrostBiteR4", powerM: 142.3, chests: 45, eventPts: 22400 },
        { name: "SnowLancer", powerM: 133.9, chests: 43, eventPts: 21200 },
        { name: "ColdEmber", powerM: 121.0, chests: 34, eventPts: 16800 },
        { name: "SleetRunner", powerM: 110.4, chests: 28, eventPts: 13500 },
        { name: "IceHutFarm", powerM: 98.2, chests: 22, eventPts: 10900 },
        { name: "FrozenTent", powerM: 86.5, chests: 12, eventPts: 5600 },
        { name: "ZeroCoalAlt", powerM: 72.1, chests: 4, eventPts: 1200 },
      ],
    },
  };

  const TIER_META = {
    S: { code: "S", label: "S-Tier Whale", shortLabel: "S · Whale", pillClass: "slg-tier-s", color: "#ff5a5f", ink: "#0a0b0f" },
    A: { code: "A", label: "A-Tier Core", shortLabel: "A · Core", pillClass: "slg-tier-a", color: "#ff9f43", ink: "#0a0b0f" },
    B: { code: "B", label: "B-Tier Safe", shortLabel: "B · Safe", pillClass: "slg-tier-b", color: "#4cd97b", ink: "#0a0b0f" },
    C: { code: "C", label: "C-Tier Warning", shortLabel: "C · Warning", pillClass: "slg-tier-c", color: "#ffd93d", ink: "#0a0b0f" },
    KICK: { code: "KICK", label: "Kick-Risk", shortLabel: "Kick-Risk", pillClass: "slg-tier-kick", color: "#c81e2b", ink: "#ffffff" },
  };

  function cleanText(raw, maxLen) {
    return String(raw || "")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLen);
  }

  function parseNumber(raw, { isPowerM = false } = {}) {
    if (typeof raw === "number") return Number.isFinite(raw) && raw >= 0 ? raw : 0;
    const cleaned = String(raw || "")
      .trim()
      .replace(/,/g, "")
      .replace(/\s+/g, "");
    if (!cleaned) return 0;
    const match = cleaned.match(/^(-?\d+(?:\.\d+)?)([kmb])?$/i);
    if (!match) {
      const fallback = Number(cleaned.replace(/[^0-9.-]/g, ""));
      return Number.isFinite(fallback) && fallback >= 0 ? fallback : 0;
    }
    const base = Number(match[1]);
    if (!Number.isFinite(base) || base < 0) return 0;
    const suffix = (match[2] || "").toLowerCase();
    if (isPowerM) {
      if (suffix === "b") return Math.round(base * 1000 * 10) / 10;
      if (suffix === "k") return Math.round((base / 1000) * 10) / 10;
      return Math.round(base * 10) / 10;
    }
    if (suffix === "b") return Math.round(base * 1000000000);
    if (suffix === "m") return Math.round(base * 1000000);
    if (suffix === "k") return Math.round(base * 1000);
    return Math.round(base);
  }

  function splitPasteLine(line) {
    if (line.includes("\t")) return line.split("\t").map((cell) => cell.trim());
    if (line.includes("|")) return line.split("|").map((cell) => cell.trim());
    if (line.includes(";")) return line.split(";").map((cell) => cell.trim());
    // CSV-aware comma split so quoted numbers like "24,500" stay intact
    const cells = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  }

  function isHeaderRow(cells) {
    if (!cells.length) return true;
    const first = String(cells[0] || "").toLowerCase();
    const joined = cells.join(" ").toLowerCase();
    if (/^(name|player|member|lord|commander|chief|rank|#)$/.test(first)) return true;
    if (/(power|might).*(chest|donat)/.test(joined) && !/\d/.test(joined)) return true;
    return false;
  }

  function parseRosterText(rawText) {
    const lines = String(rawText || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const parsed = [];
    for (const line of lines) {
      if (parsed.length >= MAX_MEMBERS) break;
      const cells = splitPasteLine(line).map((cell) => cell.replace(/^"|"$/g, "").trim());
      if (cells.length < 2 || isHeaderRow(cells)) continue;
      // Support optional leading rank number column like "1 | Valkyrie | 184M | 68 | 36400"
      let offset = 0;
      if (cells.length >= 5 && /^#?\d+$/.test(cells[0])) {
        offset = 1;
      }
      const name = cleanText(cells[offset], 28);
      if (!name) continue;
      const powerM = cells.length >= offset + 4 ? parseNumber(cells[offset + 1], { isPowerM: true }) : 0;
      const chests = cells.length >= offset + 4
        ? parseNumber(cells[offset + 2])
        : parseNumber(cells[offset + 1]);
      const eventPts = cells.length >= offset + 4
        ? parseNumber(cells[offset + 3])
        : cells.length >= offset + 3
          ? parseNumber(cells[offset + 2])
          : 0;
      parsed.push({ name, powerM, chests, eventPts });
    }
    return parsed;
  }

  function sanitizeThresholds(thresholds, presetId) {
    const preset = PRESETS[presetId] || PRESETS.kingshot;
    const minChests = Math.max(1, Math.min(100000, Math.round(Number(thresholds?.minChests) || preset.defaults.minChests)));
    const minEventPts = Math.max(1, Math.min(100000000, Math.round(Number(thresholds?.minEventPts) || preset.defaults.minEventPts)));
    const kickThreshold = Math.max(10, Math.min(95, Math.round(Number(thresholds?.kickThreshold) || preset.defaults.kickThreshold)));
    return { minChests, minEventPts, kickThreshold };
  }

  function evaluateMember(member, thresholds) {
    const minChests = Math.max(1, Number(thresholds.minChests) || 1);
    const minEventPts = Math.max(1, Number(thresholds.minEventPts) || 1);
    const kickThreshold = Math.max(10, Math.min(95, Number(thresholds.kickThreshold) || 45));

    const chests = Math.max(0, Number(member.chests) || 0);
    const eventPts = Math.max(0, Number(member.eventPts) || 0);
    const powerM = Math.max(0, Number(member.powerM) || 0);

    const chestRatio = chests / minChests;
    const eventRatio = eventPts / minEventPts;
    const score = Math.round(((chestRatio + eventRatio) / 2) * 100);
    const quotaMet = chests >= minChests && eventPts >= minEventPts;

    let tier = "C";
    if (score >= 145 && quotaMet) {
      tier = "S";
    } else if (score >= 115 && quotaMet) {
      tier = "A";
    } else if (quotaMet || (score >= 95 && chests >= minChests * 0.85 && eventPts >= minEventPts * 0.85)) {
      tier = "B";
    } else if (score < kickThreshold || (chests === 0 && eventPts === 0)) {
      tier = "KICK";
    } else {
      tier = "C";
    }

    const tierInfo = TIER_META[tier];
    return {
      name: cleanText(member.name || "Member", 28) || "Member",
      powerM: Math.round(powerM * 10) / 10,
      chests: Math.round(chests),
      eventPts: Math.round(eventPts),
      score,
      quotaMet,
      passing: tier === "S" || tier === "A" || tier === "B",
      tier,
      statusLabel: tierInfo.label,
      shortLabel: tierInfo.shortLabel,
      chestDeficit: Math.max(0, minChests - Math.round(chests)),
      eventDeficit: Math.max(0, minEventPts - Math.round(eventPts)),
    };
  }

  function evaluateRoster(members, thresholds, presetId) {
    const safeThresholds = sanitizeThresholds(thresholds, presetId);
    const ranked = (Array.isArray(members) ? members : [])
      .slice(0, MAX_MEMBERS)
      .map((member, index) => ({
        ...evaluateMember(member, safeThresholds),
        sourceIndex: index,
      }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.eventPts !== a.eventPts) return b.eventPts - a.eventPts;
        if (b.chests !== a.chests) return b.chests - a.chests;
        if (b.powerM !== a.powerM) return b.powerM - a.powerM;
        return a.name.localeCompare(b.name);
      })
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    const counts = { S: 0, A: 0, B: 0, C: 0, KICK: 0 };
    let totalChests = 0;
    let totalEventPts = 0;
    let passingCount = 0;

    for (const row of ranked) {
      counts[row.tier] += 1;
      totalChests += row.chests;
      totalEventPts += row.eventPts;
      if (row.passing) passingCount += 1;
    }

    const memberCount = ranked.length;
    const compliancePct = memberCount ? Math.round((passingCount / memberCount) * 100) : 0;
    const warningCount = counts.C + counts.KICK;

    return {
      thresholds: safeThresholds,
      ranked,
      summary: {
        memberCount,
        totalChests,
        totalEventPts,
        passingCount,
        compliancePct,
        warningCount,
        kickRiskCount: counts.KICK,
        counts,
      },
    };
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

  function encodeClanSnapshot(state) {
    const presetId = PRESETS[state?.preset] ? state.preset : "kingshot";
    const preset = PRESETS[presetId];
    const thresholds = sanitizeThresholds(state?.thresholds, presetId);
    const members = (Array.isArray(state?.members) ? state.members : [])
      .slice(0, MAX_MEMBERS)
      .map((m) => [
        cleanText(m.name, 28),
        Math.round((Math.max(0, Number(m.powerM) || 0)) * 10) / 10,
        Math.round(Math.max(0, Number(m.chests) || 0)),
        Math.round(Math.max(0, Number(m.eventPts) || 0)),
      ])
      .filter((row) => row[0].length > 0);
    const payload = {
      v: 1,
      p: presetId,
      a: cleanText(state?.allianceName || preset.allianceDefault, 40) || preset.allianceDefault,
      w: cleanText(state?.weekLabel || preset.weekDefault, 32) || preset.weekDefault,
      t: [thresholds.minChests, thresholds.minEventPts, thresholds.kickThreshold],
      m: members,
    };
    return toBase64Url(JSON.stringify(payload));
  }

  function decodeClanSnapshot(rawHashOrToken) {
    const raw = String(rawHashOrToken || "").trim();
    const token = raw.startsWith("#clan=")
      ? raw.slice(6)
      : raw.startsWith("clan=")
        ? raw.slice(5)
        : raw;
    if (!token || token.length > 24000) return null;
    try {
      const parsed = JSON.parse(fromBase64Url(token));
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.m)) return null;
      const presetId = PRESETS[parsed.p] ? parsed.p : "kingshot";
      const preset = PRESETS[presetId];
      const t = Array.isArray(parsed.t) ? parsed.t : [];
      const thresholds = sanitizeThresholds(
        { minChests: t[0], minEventPts: t[1], kickThreshold: t[2] },
        presetId,
      );
      const members = parsed.m
        .slice(0, MAX_MEMBERS)
        .map((row) => {
          if (!Array.isArray(row)) return null;
          const name = cleanText(row[0], 28);
          if (!name) return null;
          return {
            name,
            powerM: Math.round(Math.max(0, Number(row[1]) || 0) * 10) / 10,
            chests: Math.round(Math.max(0, Number(row[2]) || 0)),
            eventPts: Math.round(Math.max(0, Number(row[3]) || 0)),
          };
        })
        .filter(Boolean);
      return {
        preset: presetId,
        allianceName: cleanText(parsed.a || preset.allianceDefault, 40) || preset.allianceDefault,
        weekLabel: cleanText(parsed.w || preset.weekDefault, 32) || preset.weekDefault,
        thresholds,
        members,
      };
    } catch {
      return null;
    }
  }

  function buildShareUrl(state, origin) {
    const base = origin || (typeof location !== "undefined" && location.origin ? location.origin : "https://tier-list.org");
    return `${base}/slg-alliance-contribution-tracker#clan=${encodeClanSnapshot(state)}`;
  }

  function fmtInt(n) {
    return Math.round(Number(n) || 0).toLocaleString("en-US");
  }

  function buildDiscordReport(state, evaluation) {
    const preset = PRESETS[state.preset] || PRESETS.kingshot;
    const { ranked, summary, thresholds } = evaluation;
    const top5 = ranked.slice(0, 5);
    const flagged = ranked.filter((row) => row.tier === "C" || row.tier === "KICK");

    const lines = [
      `**${state.allianceName} — ${preset.name} Weekly Contribution Report**`,
      `Cycle: ${state.weekLabel} | Quota: ${fmtInt(thresholds.minChests)} ${preset.chestsLabel} & ${fmtInt(thresholds.minEventPts)} ${preset.eventLabel}`,
      `Summary: **${summary.memberCount} Members** · **${fmtInt(summary.totalChests)} Total Chests** · **${summary.compliancePct}% Compliant** · **${summary.warningCount} Below Quota** (${summary.kickRiskCount} Kick-Risk)`,
      "",
      "**Top 5 Weekly MVPs**",
    ];

    if (!top5.length) {
      lines.push("- No roster entries yet.");
    } else {
      top5.forEach((row) => {
        lines.push(
          `#${row.rank} **${row.name}** [${row.shortLabel}] — ${fmtInt(row.chests)} chests | ${fmtInt(row.eventPts)} pts | ${row.score}%`,
        );
      });
    }

    lines.push("");
    lines.push(`**Officer Reminder & Kick-Risk List (${flagged.length})**`);
    if (!flagged.length) {
      lines.push("- Full alliance cleared weekly minimums. Great work!");
    } else {
      flagged.forEach((row) => {
        const tag = row.tier === "KICK" ? "[KICK-RISK]" : "[WARNING]";
        lines.push(
          `- ${tag} **${row.name}** — ${fmtInt(row.chests)}/${fmtInt(thresholds.minChests)} chests, ${fmtInt(row.eventPts)}/${fmtInt(thresholds.minEventPts)} pts (${row.score}%)`,
        );
      });
    }

    lines.push("");
    lines.push("Tracked with https://tier-list.org/slg-alliance-contribution-tracker");
    return lines.join("\n");
  }

  function buildTsv(state, evaluation) {
    const preset = PRESETS[state.preset] || PRESETS.kingshot;
    const header = [
      "Rank",
      "Player",
      "Tier",
      "Status",
      preset.powerLabel,
      preset.chestsLabel,
      preset.eventLabel,
      "ScorePct",
      "QuotaMet",
    ].join("\t");
    const rows = evaluation.ranked.map((row) =>
      [
        row.rank,
        row.name.replace(/\t/g, " "),
        row.tier,
        row.statusLabel,
        row.powerM.toFixed(1),
        row.chests,
        row.eventPts,
        `${row.score}%`,
        row.quotaMet ? "YES" : "NO",
      ].join("\t"),
    );
    return [header, ...rows].join("\n");
  }

  function drawLeaderboardCanvas(canvas, state, evaluation) {
    const preset = PRESETS[state.preset] || PRESETS.kingshot;
    const rows = evaluation.ranked.slice(0, 15);
    const W = 1200;
    const headerH = 216;
    const tableHeadH = 44;
    const rowH = 48;
    const footerH = 74;
    const H = headerH + tableHeadH + Math.max(rows.length, 1) * rowH + footerH;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0e1118");
    bg.addColorStop(1, "#090b10");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Accent top bar
    ctx.fillStyle = "#c8f751";
    ctx.fillRect(0, 0, W, 6);

    ctx.textAlign = "left";
    ctx.fillStyle = "#c8f751";
    ctx.font = "800 16px system-ui, -apple-system, sans-serif";
    ctx.fillText(`${preset.name.toUpperCase()} · WEEKLY ALLIANCE CONTRIBUTION REPORT`, 44, 48);

    ctx.fillStyle = "#f3f5f9";
    ctx.font = "800 36px system-ui, -apple-system, sans-serif";
    ctx.fillText(cleanText(state.allianceName, 36), 44, 92);

    ctx.fillStyle = "#9aa3b4";
    ctx.font = "600 17px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `${cleanText(state.weekLabel, 34)}   |   Quota: ${fmtInt(evaluation.thresholds.minChests)} ${preset.chestsLabel} · ${fmtInt(evaluation.thresholds.minEventPts)} ${preset.eventLabel}`,
      44,
      122,
    );

    // KPI boxes
    const kpis = [
      ["MEMBERS", String(evaluation.summary.memberCount), "#f3f5f9"],
      ["TOTAL CHESTS", fmtInt(evaluation.summary.totalChests), "#c8f751"],
      ["COMPLIANCE", `${evaluation.summary.compliancePct}%`, "#4cd97b"],
      ["WARNING / KICK", `${evaluation.summary.warningCount} (${evaluation.summary.kickRiskCount} Red)`, "#ff5a5f"],
    ];
    const kpiW = 266;
    const kpiGap = 16;
    kpis.forEach(([label, val, valColor], idx) => {
      const x = 44 + idx * (kpiW + kpiGap);
      ctx.fillStyle = "#151924";
      ctx.fillRect(x, 140, kpiW, 60);
      ctx.strokeStyle = "#293042";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, 140, kpiW, 60);
      ctx.fillStyle = "#8e98ab";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.fillText(label, x + 14, 160);
      ctx.fillStyle = valColor;
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.fillText(val, x + 14, 188);
    });

    // Table header
    const tableX = 44;
    const tableW = W - 88;
    const cols = { rank: 60, name: 112, tier: 410, power: 625, chests: 765, event: 910, score: 1065 };
    ctx.fillStyle = "#1a1f2d";
    ctx.fillRect(tableX, headerH, tableW, tableHeadH);
    ctx.fillStyle = "#9aa3b4";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText("#", cols.rank, headerH + 27);
    ctx.fillText("PLAYER", cols.name, headerH + 27);
    ctx.fillText("TIER", cols.tier, headerH + 27);
    ctx.fillText(preset.powerLabel.toUpperCase(), cols.power, headerH + 27);
    ctx.fillText(preset.chestsLabel.toUpperCase(), cols.chests, headerH + 27);
    ctx.fillText(preset.eventLabel.toUpperCase(), cols.event, headerH + 27);
    ctx.fillText("SCORE", cols.score, headerH + 27);

    if (!rows.length) {
      ctx.fillStyle = "#9aa3b4";
      ctx.font = "600 18px system-ui, sans-serif";
      ctx.fillText("No members in roster.", cols.name, headerH + tableHeadH + 30);
    } else {
      rows.forEach((row, idx) => {
        const y = headerH + tableHeadH + idx * rowH;
        ctx.fillStyle = row.tier === "KICK"
          ? "#261319"
          : idx % 2 === 0
            ? "#121620"
            : "#151a26";
        ctx.fillRect(tableX, y, tableW, rowH);
        ctx.strokeStyle = "#222838";
        ctx.beginPath();
        ctx.moveTo(tableX, y + rowH);
        ctx.lineTo(tableX + tableW, y + rowH);
        ctx.stroke();

        ctx.fillStyle = "#9aa3b4";
        ctx.font = "700 15px monospace";
        ctx.fillText(String(row.rank), cols.rank, y + 30);

        ctx.fillStyle = "#f3f5f9";
        ctx.font = "700 16px system-ui, sans-serif";
        ctx.fillText(row.name.slice(0, 22), cols.name, y + 30);

        const meta = TIER_META[row.tier] || TIER_META.C;
        ctx.fillStyle = meta.color;
        ctx.fillRect(cols.tier, y + 11, 146, 26);
        ctx.fillStyle = meta.ink;
        ctx.font = "800 13px system-ui, sans-serif";
        ctx.fillText(meta.label, cols.tier + 10, y + 29);

        ctx.fillStyle = "#d5dbe6";
        ctx.font = "600 15px monospace";
        ctx.fillText(`${row.powerM.toFixed(1)}M`, cols.power, y + 30);
        ctx.fillText(fmtInt(row.chests), cols.chests, y + 30);
        ctx.fillText(fmtInt(row.eventPts), cols.event, y + 30);

        ctx.fillStyle = row.tier === "KICK" ? "#ff8a8e" : row.passing ? "#c8f751" : "#ffd93d";
        ctx.font = "800 15px monospace";
        ctx.fillText(`${row.score}%`, cols.score, y + 30);
      });
    }

    // Footer
    const footY = H - 28;
    ctx.fillStyle = "#8e98ab";
    ctx.font = "600 14px system-ui, sans-serif";
    ctx.fillText("tier-list.org/slg-alliance-contribution-tracker · Free 1200px Export (4K watermark-free packs at /pricing)", 44, footY);
    if (evaluation.ranked.length > 15) {
      ctx.textAlign = "right";
      ctx.fillText(`Showing Top 15 of ${evaluation.ranked.length} members`, W - 44, footY);
      ctx.textAlign = "left";
    }
  }

  function track(eventName, props) {
    try {
      if (typeof root.pvuv === "function") root.pvuv("event", eventName, props || {});
    } catch {
      // noop
    }
    try {
      if (typeof root.plausible === "function") root.plausible(eventName, { props: props || {} });
    } catch {
      // noop
    }
  }

  function defaultStateForPreset(presetId) {
    const preset = PRESETS[presetId] || PRESETS.kingshot;
    return {
      preset: preset.id,
      allianceName: preset.allianceDefault,
      weekLabel: preset.weekDefault,
      thresholds: { ...preset.defaults },
      members: preset.demo.map((m) => ({ ...m })),
    };
  }

  function loadStoredState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !PRESETS[parsed.preset] || !Array.isArray(parsed.members)) return null;
      return {
        preset: parsed.preset,
        allianceName: cleanText(parsed.allianceName || PRESETS[parsed.preset].allianceDefault, 40),
        weekLabel: cleanText(parsed.weekLabel || PRESETS[parsed.preset].weekDefault, 32),
        thresholds: sanitizeThresholds(parsed.thresholds, parsed.preset),
        members: parsed.members.slice(0, MAX_MEMBERS).map((m) => ({
          name: cleanText(m.name, 28),
          powerM: Math.max(0, Number(m.powerM) || 0),
          chests: Math.max(0, Number(m.chests) || 0),
          eventPts: Math.max(0, Number(m.eventPts) || 0),
        })).filter((m) => m.name),
      };
    } catch {
      return null;
    }
  }

  function saveStoredState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // noop
    }
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.className = "sr-only";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  function init() {
    if (typeof document === "undefined") return;
    const app = document.querySelector("[data-slg-app]");
    if (!app) return;

    const hashSnapshot = typeof location !== "undefined" && location.hash && location.hash.startsWith("#clan=")
      ? decodeClanSnapshot(location.hash)
      : null;

    let readOnly = Boolean(hashSnapshot);
    let state = hashSnapshot || loadStoredState() || defaultStateForPreset("kingshot");

    const readonlyBanner = app.querySelector("[data-slg-readonly-banner]");
    const readonlyTitle = app.querySelector("[data-slg-readonly-title]");
    const forkBtn = app.querySelector("[data-slg-fork-copy]");
    const presetNameEl = app.querySelector("[data-slg-preset-name]");
    const presetMetricsEl = app.querySelector("[data-slg-preset-metrics]");
    const boardTitleEl = app.querySelector("[data-slg-board-title]");
    const tierSummaryEl = app.querySelector("[data-slg-tier-summary]");
    const statusEl = app.querySelector("[data-slg-status]");

    const kpiMembers = app.querySelector("[data-slg-kpi-members]");
    const kpiChestsLabel = app.querySelector("[data-slg-kpi-chests-label]");
    const kpiChests = app.querySelector("[data-slg-kpi-chests]");
    const kpiCompliance = app.querySelector("[data-slg-kpi-compliance]");
    const kpiFlagged = app.querySelector("[data-slg-kpi-flagged]");

    const colPower = app.querySelector("[data-slg-col-power]");
    const colChests = app.querySelector("[data-slg-col-chests]");
    const colEvent = app.querySelector("[data-slg-col-event]");
    const colAction = app.querySelector("[data-slg-col-action]");
    const tbody = app.querySelector("[data-slg-tbody]");
    const discordPreview = app.querySelector("[data-slg-discord-preview]");

    const editorPanel = app.querySelector("[data-slg-editor-panel]");
    const allianceInput = app.querySelector("[data-slg-alliance-name]");
    const weekInput = app.querySelector("[data-slg-week-label]");
    const minChestsLabel = app.querySelector("[data-slg-min-chests-label]");
    const minChestsInput = app.querySelector("[data-slg-min-chests]");
    const minEventLabel = app.querySelector("[data-slg-min-event-label]");
    const minEventInput = app.querySelector("[data-slg-min-event]");
    const kickInput = app.querySelector("[data-slg-kick-threshold]");

    const pasteBox = app.querySelector("[data-slg-paste-box]");
    const pasteReplaceBtn = app.querySelector("[data-slg-paste-replace]");
    const pasteAppendBtn = app.querySelector("[data-slg-paste-append]");
    const clearBtn = app.querySelector("[data-slg-clear]");
    const loadDemoBtn = app.querySelector("[data-slg-load-demo]");

    const addForm = app.querySelector("[data-slg-add-form]");
    const addNameInput = app.querySelector("[data-slg-add-name]");
    const addPowerLabel = app.querySelector("[data-slg-add-power-label]");
    const addPowerInput = app.querySelector("[data-slg-add-power]");
    const addChestsLabel = app.querySelector("[data-slg-add-chests-label]");
    const addChestsInput = app.querySelector("[data-slg-add-chests]");
    const addEventLabel = app.querySelector("[data-slg-add-event-label]");
    const addEventInput = app.querySelector("[data-slg-add-event]");

    const copyDiscordBtn = app.querySelector("[data-slg-copy-discord]");
    const copyTsvBtn = app.querySelector("[data-slg-copy-tsv]");
    const downloadTsvBtn = app.querySelector("[data-slg-download-tsv]");
    const exportPngBtn = app.querySelector("[data-slg-export-png]");
    const copyShareBtn = app.querySelector("[data-slg-copy-share]");

    function setStatus(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function syncInputsFromState() {
      if (allianceInput) allianceInput.value = state.allianceName;
      if (weekInput) weekInput.value = state.weekLabel;
      if (minChestsInput) minChestsInput.value = String(state.thresholds.minChests);
      if (minEventInput) minEventInput.value = String(state.thresholds.minEventPts);
      if (kickInput) kickInput.value = String(state.thresholds.kickThreshold);
    }

    function render() {
      const preset = PRESETS[state.preset] || PRESETS.kingshot;
      const evaluation = evaluateRoster(state.members, state.thresholds, state.preset);
      const { summary, ranked } = evaluation;

      if (readonlyBanner) readonlyBanner.hidden = !readOnly;
      if (readonlyTitle && readOnly) {
        readonlyTitle.textContent = `Read-only shared snapshot: ${state.allianceName} (${preset.name} · ${state.weekLabel})`;
      }
      if (editorPanel) editorPanel.hidden = readOnly;
      if (colAction) colAction.hidden = readOnly;

      app.querySelectorAll("[data-slg-preset]").forEach((btn) => {
        const active = btn.getAttribute("data-slg-preset") === state.preset;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
        btn.disabled = readOnly;
      });

      if (presetNameEl) presetNameEl.textContent = preset.name;
      if (presetMetricsEl) presetMetricsEl.textContent = preset.metricsSummary;
      if (boardTitleEl) boardTitleEl.textContent = `${state.allianceName} — ${state.weekLabel}`;
      if (tierSummaryEl) {
        const c = summary.counts;
        tierSummaryEl.textContent = `S: ${c.S} · A: ${c.A} · B: ${c.B} · C: ${c.C} · Kick: ${c.KICK}`;
      }

      if (kpiMembers) kpiMembers.textContent = fmtInt(summary.memberCount);
      if (kpiChestsLabel) kpiChestsLabel.textContent = `Total ${preset.chestsLabel}`;
      if (kpiChests) kpiChests.textContent = fmtInt(summary.totalChests);
      if (kpiCompliance) kpiCompliance.textContent = `${summary.compliancePct}%`;
      if (kpiFlagged) kpiFlagged.textContent = `${summary.warningCount} (${summary.kickRiskCount} Red)`;

      if (colPower) colPower.textContent = preset.powerLabel;
      if (colChests) colChests.textContent = preset.chestsLabel;
      if (colEvent) colEvent.textContent = preset.eventLabel;
      if (minChestsLabel) minChestsLabel.textContent = preset.minChestsLabel;
      if (minEventLabel) minEventLabel.textContent = preset.minEventLabel;
      if (addPowerLabel) addPowerLabel.textContent = preset.powerLabel;
      if (addChestsLabel) addChestsLabel.textContent = preset.chestsLabel;
      if (addEventLabel) addEventLabel.textContent = preset.eventLabel;

      if (tbody) {
        tbody.textContent = "";
        if (!ranked.length) {
          const tr = document.createElement("tr");
          const td = document.createElement("td");
          td.colSpan = readOnly ? 7 : 8;
          td.className = "muted";
          td.textContent = "No alliance members yet. Paste your roster on the right or click Load 15-Member Demo Roster.";
          tr.appendChild(td);
          tbody.appendChild(tr);
        } else {
          ranked.forEach((row) => {
            const tr = document.createElement("tr");
            if (row.tier === "KICK") tr.className = "slg-row-kick";
            else if (row.tier === "C") tr.className = "slg-row-warn";

            const tdRank = document.createElement("td");
            tdRank.className = "num";
            tdRank.textContent = String(row.rank);
            tr.appendChild(tdRank);

            const tdName = document.createElement("th");
            tdName.setAttribute("scope", "row");
            tdName.textContent = row.name;
            tr.appendChild(tdName);

            const tdTier = document.createElement("td");
            const pill = document.createElement("span");
            const meta = TIER_META[row.tier] || TIER_META.C;
            pill.className = `slg-tier-pill ${meta.pillClass}`;
            pill.textContent = meta.label;
            tdTier.appendChild(pill);
            tr.appendChild(tdTier);

            const tdPower = document.createElement("td");
            tdPower.className = "num";
            tdPower.textContent = `${row.powerM.toFixed(1)}M`;
            tr.appendChild(tdPower);

            const tdChests = document.createElement("td");
            tdChests.className = "num";
            tdChests.textContent = fmtInt(row.chests);
            tr.appendChild(tdChests);

            const tdEvent = document.createElement("td");
            tdEvent.className = "num";
            tdEvent.textContent = fmtInt(row.eventPts);
            tr.appendChild(tdEvent);

            const tdScore = document.createElement("td");
            tdScore.className = "num";
            const strong = document.createElement("strong");
            strong.textContent = `${row.score}%`;
            tdScore.appendChild(strong);
            tr.appendChild(tdScore);

            if (!readOnly) {
              const tdAct = document.createElement("td");
              const delBtn = document.createElement("button");
              delBtn.type = "button";
              delBtn.className = "btn btn-sm slg-del-btn";
              delBtn.setAttribute("aria-label", `Remove ${row.name}`);
              delBtn.textContent = "Remove";
              delBtn.addEventListener("click", () => {
                state.members.splice(row.sourceIndex, 1);
                saveStoredState(state);
                setStatus(`Removed ${row.name} from roster.`);
                render();
              });
              tdAct.appendChild(delBtn);
              tr.appendChild(tdAct);
            }

            tbody.appendChild(tr);
          });
        }
      }

      if (discordPreview) {
        discordPreview.textContent = buildDiscordReport(state, evaluation);
      }

      return evaluation;
    }

    syncInputsFromState();
    render();

    if (forkBtn) {
      forkBtn.addEventListener("click", () => {
        readOnly = false;
        saveStoredState(state);
        try {
          if (typeof history !== "undefined" && history.replaceState) {
            history.replaceState(null, "", "/slg-alliance-contribution-tracker");
          }
        } catch {
          // noop
        }
        syncInputsFromState();
        render();
        setStatus("Switched to editable copy and saved locally in your browser.");
        track("slg_fork_copy", { preset: state.preset });
      });
    }

    app.querySelectorAll("[data-slg-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (readOnly) return;
        const presetId = btn.getAttribute("data-slg-preset");
        if (!PRESETS[presetId]) return;
        state = defaultStateForPreset(presetId);
        saveStoredState(state);
        syncInputsFromState();
        render();
        setStatus(`Loaded ${PRESETS[presetId].name} preset with 15-member sample roster.`);
        track("slg_preset_switch", { preset: presetId });
      });
    });

    function onMetaOrThresholdChange() {
      if (readOnly) return;
      const preset = PRESETS[state.preset] || PRESETS.kingshot;
      state.allianceName = cleanText(allianceInput ? allianceInput.value : "", 40) || preset.allianceDefault;
      state.weekLabel = cleanText(weekInput ? weekInput.value : "", 32) || preset.weekDefault;
      state.thresholds = sanitizeThresholds(
        {
          minChests: minChestsInput ? minChestsInput.value : state.thresholds.minChests,
          minEventPts: minEventInput ? minEventInput.value : state.thresholds.minEventPts,
          kickThreshold: kickInput ? kickInput.value : state.thresholds.kickThreshold,
        },
        state.preset,
      );
      saveStoredState(state);
      render();
    }

    [allianceInput, weekInput, minChestsInput, minEventInput, kickInput].forEach((el) => {
      if (el) el.addEventListener("input", onMetaOrThresholdChange);
    });

    if (loadDemoBtn) {
      loadDemoBtn.addEventListener("click", () => {
        if (readOnly) return;
        const preset = PRESETS[state.preset] || PRESETS.kingshot;
        state.members = preset.demo.map((m) => ({ ...m }));
        state.thresholds = { ...preset.defaults };
        saveStoredState(state);
        syncInputsFromState();
        render();
        setStatus(`Loaded 15-member ${preset.name} demo roster.`);
        track("slg_load_demo", { preset: state.preset });
      });
    }

    function importPasted(mode) {
      if (readOnly || !pasteBox) return;
      const parsed = parseRosterText(pasteBox.value);
      if (!parsed.length) {
        setStatus("No valid rows detected. Use format: Name, PowerM, Chests, EventPts (one member per line).");
        return;
      }
      if (mode === "replace") {
        state.members = parsed.slice(0, MAX_MEMBERS);
      } else {
        state.members = state.members.concat(parsed).slice(0, MAX_MEMBERS);
      }
      saveStoredState(state);
      pasteBox.value = "";
      render();
      setStatus(`${mode === "replace" ? "Imported" : "Appended"} ${parsed.length} members (${state.members.length} total).`);
      track("slg_paste_import", { preset: state.preset, mode, count: parsed.length });
    }

    if (pasteReplaceBtn) pasteReplaceBtn.addEventListener("click", () => importPasted("replace"));
    if (pasteAppendBtn) pasteAppendBtn.addEventListener("click", () => importPasted("append"));

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (readOnly) return;
        state.members = [];
        saveStoredState(state);
        render();
        setStatus("Cleared roster. Paste new rows or click Load 15-Member Demo Roster.");
      });
    }

    if (addForm) {
      addForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (readOnly) return;
        const name = cleanText(addNameInput ? addNameInput.value : "", 28);
        if (!name) {
          setStatus("Enter a player name first.");
          return;
        }
        if (state.members.length >= MAX_MEMBERS) {
          setStatus(`Maximum ${MAX_MEMBERS} members reached per alliance board.`);
          return;
        }
        const member = {
          name,
          powerM: parseNumber(addPowerInput ? addPowerInput.value : 0, { isPowerM: true }),
          chests: parseNumber(addChestsInput ? addChestsInput.value : 0),
          eventPts: parseNumber(addEventInput ? addEventInput.value : 0),
        };
        state.members.push(member);
        saveStoredState(state);
        if (addNameInput) addNameInput.value = "";
        render();
        setStatus(`Added ${name} to ${state.allianceName}.`);
      });
    }

    if (copyDiscordBtn) {
      copyDiscordBtn.addEventListener("click", async () => {
        const evaluation = evaluateRoster(state.members, state.thresholds, state.preset);
        const report = buildDiscordReport(state, evaluation);
        try {
          await copyToClipboard(report);
          setStatus("Copied Discord / alliance mail report to clipboard.");
          track("slg_copy_discord", { preset: state.preset, members: evaluation.summary.memberCount });
        } catch {
          setStatus("Clipboard blocked by browser — copy directly from the Discord preview box below.");
        }
      });
    }

    if (copyTsvBtn) {
      copyTsvBtn.addEventListener("click", async () => {
        const evaluation = evaluateRoster(state.members, state.thresholds, state.preset);
        const tsv = buildTsv(state, evaluation);
        try {
          await copyToClipboard(tsv);
          setStatus("Copied unredacted TSV table — paste directly into Google Sheets or Excel.");
          track("slg_copy_tsv", { preset: state.preset, members: evaluation.summary.memberCount });
        } catch {
          setStatus("Clipboard blocked — click Download .tsv instead.");
        }
      });
    }

    if (downloadTsvBtn) {
      downloadTsvBtn.addEventListener("click", () => {
        const evaluation = evaluateRoster(state.members, state.thresholds, state.preset);
        const tsv = buildTsv(state, evaluation);
        const blob = new Blob([tsv], { type: "text/tab-separated-values;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `slg-alliance-${state.preset}-report.tsv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus("Downloaded .tsv spreadsheet file.");
        track("slg_download_tsv", { preset: state.preset });
      });
    }

    if (exportPngBtn) {
      exportPngBtn.addEventListener("click", () => {
        const evaluation = evaluateRoster(state.members, state.thresholds, state.preset);
        const canvas = document.createElement("canvas");
        drawLeaderboardCanvas(canvas, state, evaluation);
        const link = document.createElement("a");
        link.download = `slg-alliance-${state.preset}-leaderboard-1200px.png`;
        link.href = canvas.toDataURL("image/png");
        document.body.appendChild(link);
        link.click();
        link.remove();
        setStatus("Exported 1200 px HD PNG weekly leaderboard for Discord.");
        track("slg_export_png", { preset: state.preset, members: evaluation.summary.memberCount });
      });
    }

    if (copyShareBtn) {
      copyShareBtn.addEventListener("click", async () => {
        const shareUrl = buildShareUrl(state);
        try {
          await copyToClipboard(shareUrl);
          setStatus("Copied read-only #clan= leaderboard link! Members can view without editing your roster.");
          track("slg_copy_share", { preset: state.preset, members: state.members.length });
        } catch {
          setStatus(`Share link ready: ${shareUrl.slice(0, 90)}...`);
        }
      });
    }
  }

  root.SlgAllianceTracker = {
    PRESETS,
    TIER_META,
    parseNumber,
    parseRosterText,
    evaluateMember,
    evaluateRoster,
    encodeClanSnapshot,
    decodeClanSnapshot,
    buildShareUrl,
    buildDiscordReport,
    buildTsv,
    drawLeaderboardCanvas,
    defaultStateForPreset,
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
