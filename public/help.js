(() => {
  "use strict";

  // Back-to-Top widget: client-only, zero cookies, zero storage.
  const backToTop = document.querySelector("[data-back-to-top]");
  if (backToTop) {
    let scheduled = false;
    const syncVisibility = () => {
      scheduled = false;
      backToTop.hidden = (window.scrollY || 0) < 420;
    };
    const onScroll = () => {
      if (scheduled) return;
      scheduled = true;
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(syncVisibility);
      } else {
        syncVisibility();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    backToTop.addEventListener("click", () => {
      const reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      window.TierAnalytics?.track("back_to_top");
    });
    syncVisibility();
  }

  const dialog = document.querySelector("[data-help-dialog]");
  if (!dialog) return;
  const search = dialog.querySelector("[data-help-search]");
  let answers = [...dialog.querySelectorAll("[data-help-topic]")];
  const filterButtons = [...dialog.querySelectorAll("[data-help-filter]")];
  const emptyEl = dialog.querySelector("[data-help-empty]");
  let mode = "presale";

  const bindToggle = (answer) => {
    answer.addEventListener("toggle", () => {
      if (answer.open) window.TierAnalytics?.track("help_answer", { topic: answer.dataset.helpTopic });
    });
  };

  const hydrateAnswers = () => {
    if (answers.length > 0) return;
    const container = dialog.querySelector("[data-help-answers]");
    const dataEl = dialog.querySelector("[data-help-data]");
    if (!container || !dataEl || typeof document.createElement !== "function") return;
    let items = [];
    try {
      items = JSON.parse(dataEl.textContent || "[]");
    } catch {
      return;
    }
    for (const entry of items) {
      if (!entry || !entry.id) continue;
      const details = document.createElement("details");
      details.dataset.helpTopic = String(entry.id);
      if (entry.presale) details.dataset.helpPresale = "1";
      else details.hidden = true;

      const summary = document.createElement("summary");
      summary.textContent = String(entry.question || "");
      details.appendChild(summary);

      const para = document.createElement("p");
      para.textContent = String(entry.answer || "");
      details.appendChild(para);

      if (entry.href && String(entry.href).startsWith("/")) {
        const link = document.createElement("a");
        link.href = String(entry.href);
        if (link.href.includes("/login")) link.rel = "nofollow";
        link.textContent = "Open this feature →";
        details.appendChild(link);
      }

      bindToggle(details);
      container.appendChild(details);
      answers.push(details);
    }
  };

  const applyFilter = () => {
    hydrateAnswers();
    const words = (search?.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const searchAll = words.length > 0 || mode === "all";
    let visible = 0;
    for (const answer of answers) {
      const inGroup = searchAll || answer.dataset.helpPresale === "1";
      const matchesWords = words.every((word) => answer.textContent.toLowerCase().includes(word));
      answer.hidden = !(inGroup && matchesWords);
      if (!answer.hidden) visible += 1;
    }
    if (emptyEl) emptyEl.hidden = visible > 0;
  };

  for (const button of filterButtons) {
    button.addEventListener("click", () => {
      mode = button.dataset.helpFilter === "all" ? "all" : "presale";
      for (const peer of filterButtons) {
        peer.setAttribute("aria-pressed", peer === button ? "true" : "false");
      }
      applyFilter();
    });
  }

  document.querySelector("[data-help-open]")?.addEventListener("click", () => {
    applyFilter();
    dialog.showModal();
    search?.focus();
    window.TierAnalytics?.track("help_open");
  });
  dialog.querySelector("[data-help-close]")?.addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-help-feedback]")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  search?.addEventListener("input", applyFilter);
  for (const answer of answers) bindToggle(answer);
})();
