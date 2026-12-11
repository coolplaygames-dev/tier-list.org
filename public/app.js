/* Small, dependency-free helpers: OTP forms, votes, admin actions, copy
   buttons, the item filter and toasts. Every enhancement is optional; the
   server-rendered page still reads without this file. */
(() => {
  "use strict";

  const region = document.querySelector("[data-toast-region]");

  function toast(message, { kind = "success", title = "" } = {}) {
    if (!region) return;
    while (region.children.length >= 3) region.firstElementChild.remove();
    const node = document.createElement("div");
    node.className = "toast";
    node.dataset.kind = kind;
    node.setAttribute("role", kind === "error" ? "alert" : "status");
    if (title) {
      const strong = document.createElement("strong");
      strong.textContent = title;
      node.append(strong);
    }
    const text = document.createElement("span");
    text.textContent = message;
    node.append(text);
    if (kind === "error") {
      const dismiss = document.createElement("button");
      dismiss.type = "button";
      dismiss.className = "btn btn-sm";
      dismiss.textContent = "Dismiss";
      dismiss.addEventListener("click", () => node.remove());
      node.append(dismiss);
    }
    region.append(node);
    if (kind !== "error") setTimeout(() => node.remove(), 4200);
  }

  async function deleteJson(url) {
    const response = await fetch(url, { method: "DELETE" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }

  async function postJson(url, body, headers = {}) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }

  // ── OTP ────────────────────────────────────────────────────────────────────
  const requestForm = document.querySelector("[data-auth-request]");
  const verifyForm = document.querySelector("[data-auth-verify]");
  if (requestForm) {
    const errorEl = requestForm.querySelector("[data-auth-error]");
    const button = requestForm.querySelector("button[type=submit]");
    requestForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (button) button.disabled = true;
      if (errorEl) errorEl.textContent = "";
      const form = new FormData(requestForm);
      try {
        await postJson("/api/auth/request-code", { email: form.get("email"), website: form.get("website") });
        const email = String(form.get("email") || "").trim();
        if (verifyForm) {
          verifyForm.hidden = false;
          const hidden = verifyForm.querySelector("[name=email]");
          if (hidden) hidden.value = email;
          verifyForm.querySelector("[name=code]")?.focus();
          requestForm.hidden = true;
          toast("Code sent. It expires in 5 minutes.", { title: "Check your inbox" });
          startResend(verifyForm);
        }
      } catch (error) {
        if (errorEl) errorEl.textContent = error.message;
        toast(error.message, { kind: "error", title: "Could not send the code" });
      } finally {
        if (button) button.disabled = false;
      }
    });
  }

  if (verifyForm) {
    const errorEl = verifyForm.querySelector("[data-auth-error]");
    const button = verifyForm.querySelector("button[type=submit]");
    verifyForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (button) button.disabled = true;
      if (errorEl) errorEl.textContent = "";
      const form = new FormData(verifyForm);
      try {
        const result = await postJson("/api/auth/verify", {
          email: form.get("email"),
          code: form.get("code"),
        });
        try { sessionStorage.setItem("tl:auth-event", result.isNewUser ? "sign_up" : "login"); }
        catch { /* Signing in does not depend on browser storage. */ }
        location.href = verifyForm.dataset.next || "/";
      } catch (error) {
        if (errorEl) errorEl.textContent = error.message;
        toast(error.message, { kind: "error", title: "Sign-in failed" });
      } finally {
        if (button) button.disabled = false;
      }
    });
  }

  document.querySelectorAll("[data-auth-resend]").forEach((button) => {
    button.addEventListener("click", async () => {
      if (button.disabled) return;
      const email = verifyForm?.querySelector("[name=email]")?.value;
      if (!email) return;
      try {
        await postJson("/api/auth/request-code", { email });
        toast("A new code is on its way.");
        startResend(verifyForm);
      } catch (error) {
        toast(error.message, { kind: "error", title: "Could not resend" });
      }
    });
  });

  function startResend(form) {
    const button = form.querySelector("[data-auth-resend]");
    if (!button) return;
    let left = 60;
    button.disabled = true;
    button.textContent = `Resend in ${left}s`;
    const timer = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(timer);
        button.disabled = false;
        button.textContent = "Resend code";
      } else {
        button.textContent = `Resend in ${left}s`;
      }
    }, 1000);
  }

  // ── session actions ───────────────────────────────────────────────────────
  document.querySelectorAll("[data-logout]").forEach((button) => {
    button.addEventListener("click", async () => {
      await postJson("/api/auth/logout", {}).catch(() => {});
      location.href = "/";
    });
  });

  document.querySelectorAll("[data-delete-account]").forEach((button) => {
    button.addEventListener("click", async () => {
      const ok = window.confirm(
        "Delete this account? Your saved lists become unowned and your session ends. Votes are kept without your email. This cannot be undone.",
      );
      if (!ok) return;
      try {
        await postJson("/api/account/delete", { confirm: "DELETE" });
        location.href = "/";
      } catch (error) {
        toast(error.message, { kind: "error", title: "Could not delete the account" });
      }
    });
  });

  document.querySelectorAll("[data-list-delete]").forEach((button) => {
    button.addEventListener("click", async () => {
      const id = button.dataset.id;
      if (!id) return;
      if (!window.confirm("Delete this saved list? The public link will stop working. This cannot be undone.")) return;
      button.disabled = true;
      try {
        await deleteJson(`/api/lists/${encodeURIComponent(id)}`);
        button.closest("tr")?.remove();
        toast("Saved list deleted.");
      } catch (error) {
        button.disabled = false;
        toast(error.message, { kind: "error", title: "Could not delete the list" });
      }
    });
  });

  // ── votes ─────────────────────────────────────────────────────────────────
  // The vote controls are built here, not in the HTML. A 706-item board has
  // 4,236 buttons, which cost about a megabyte of markup for controls that
  // cannot do anything without this script. The row still carries the item
  // name and the page still carries the slug, so nothing is lost either way.
  const voteRoot = document.querySelector("[data-live-votes]");
  if (voteRoot) {
    const slug = voteRoot.dataset.slug || "";
    for (const group of voteRoot.querySelectorAll("[data-vote-group]")) {
      const name = group.closest("[data-item-row]")?.dataset.name || "";
      if (!slug || !name) continue;
      for (const tier of ["s", "a", "b", "c", "d", "f"]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `vote-btn t-${tier}`;
        button.dataset.vote = "";
        button.dataset.slug = slug;
        button.dataset.item = name;
        button.dataset.tier = tier.toUpperCase();
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-label", `Vote ${name} into ${tier.toUpperCase()} tier`);
        button.textContent = tier.toUpperCase();
        group.append(button);
      }
    }
  }

  document.querySelectorAll("[data-vote]").forEach((button) => {
    button.addEventListener("click", async () => {
      const { slug, item, tier } = button.dataset;
      const group = button.closest(".vote-buttons");
      const row = button.closest("[data-item-row]");
      if (!slug || !item || !tier) return;
      button.disabled = true;
      try {
        const result = await postJson("/api/votes", { slug, item, tier });
        group?.querySelectorAll("[data-vote]").forEach((peer) => {
          peer.setAttribute("aria-pressed", peer === button ? "true" : "false");
        });
        const count = row?.querySelector("[data-vote-count]");
        if (count) count.textContent = String(result.total);
        const community = row?.querySelector("[data-community]");
        if (community) {
          const next = result.communityTier;
          community.textContent = next || "—";
          community.className = `tier-pill ${next ? `t-${next.toLowerCase()}` : "t-none"}`;
        }
        toast("Vote counted. It replaces your previous vote for this item.");
      } catch (error) {
        toast(error.message, { kind: "error", title: "Could not count the vote" });
      } finally {
        button.disabled = false;
      }
    });
  });

  // ── admin ─────────────────────────────────────────────────────────────────
  document.querySelectorAll("[data-admin-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const url = button.dataset.adminAction;
      const confirmText = button.dataset.confirm;
      if (confirmText && !window.confirm(confirmText)) return;
      button.disabled = true;
      try {
        await postJson(url, {});
        toast(button.dataset.done || "Done.");
        setTimeout(() => location.reload(), 500);
      } catch (error) {
        toast(error.message, { kind: "error", title: "Action failed" });
        button.disabled = false;
      }
    });
  });

  document.querySelectorAll("form[data-admin-items]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = form.querySelector("button[type=submit]");
      if (button) button.disabled = true;
      const data = new FormData(form);
      const items = String(data.get("items") || "")
        .split(/[\n,]/)
        .map((value) => value.trim())
        .filter(Boolean);
      try {
        await postJson(form.dataset.adminItems, {
          displayName: data.get("displayName"),
          category: data.get("category"),
          items,
          note: data.get("note"),
        });
        toast("Keyword saved.");
      } catch (error) {
        toast(error.message, { kind: "error", title: "Could not save" });
      } finally {
        if (button) button.disabled = false;
      }
    });
  });

  document.querySelectorAll("[data-admin-digest]").forEach((button) => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        const result = await postJson(button.dataset.adminDigest, {});
        toast(result.ok ? "Digest sent to Feishu." : "Digest not sent; see logs.", {
          kind: result.ok ? "success" : "error",
          title: result.ok ? "Sent" : "Failed",
        });
      } catch (error) {
        toast(error.message, { kind: "error", title: "Digest failed" });
      } finally {
        button.disabled = false;
      }
    });
  });

  // ── feedback ─────────────────────────────────────────────────────────────
  const feedbackModal = document.querySelector("[data-feedback-modal]");
  const feedbackForm = document.querySelector("[data-feedback-form]");
  const feedbackOpen = document.querySelector("[data-feedback-open]");
  if (feedbackModal && feedbackForm && feedbackOpen) {
    const messageEl = feedbackForm.querySelector("[name=message]");
    const errorEl = feedbackForm.querySelector("[data-feedback-error]");
    const open = () => {
      document.querySelector("[data-help-dialog]")?.close();
      feedbackModal.hidden = false;
      messageEl?.focus();
    };
    const close = () => {
      feedbackModal.hidden = true;
      document.querySelector("[data-help-open]")?.focus();
    };
    feedbackOpen.addEventListener("click", open);
    feedbackModal.querySelectorAll("[data-feedback-close]").forEach((button) => {
      button.addEventListener("click", close);
    });
    document.addEventListener("keydown", (event) => {
      if (feedbackModal.hidden) return;
      if (event.key === "Escape") close();
      if (event.key === "Tab") {
        const controls = [...feedbackModal.querySelectorAll('button, input, textarea, a[href]')]
          .filter((element) => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length);
        const first = controls[0];
        const last = controls.at(-1);
        if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
    });
    feedbackForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = feedbackForm.querySelector("button[type=submit]");
      if (button) button.disabled = true;
      if (errorEl) errorEl.textContent = "";
      const data = new FormData(feedbackForm);
      try {
        const result = await postJson("/api/feedback", {
          message: data.get("message"),
          email: data.get("email"),
          page: location.pathname,
          website: data.get("website"),
        });
        feedbackForm.reset();
        close();
        if (result.emailed) {
          toast("Feedback sent to the owner.", { title: "Thanks" });
        } else {
          toast("Feedback saved, but the email notification failed. It is still in the admin queue.", {
            kind: "error",
            title: "Saved without email",
          });
        }
      } catch (error) {
        if (errorEl) errorEl.textContent = error.message;
      } finally {
        if (button) button.disabled = false;
      }
    });
  }

  // ── install prompt ────────────────────────────────────────────────────────
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    document.querySelectorAll("[data-install-app]").forEach((button) => { button.hidden = false; });
  });
  document.querySelectorAll("[data-install-app]").forEach((button) => {
    button.addEventListener("click", async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      button.hidden = true;
    });
  });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

  // ── live vote counts ──────────────────────────────────────────────────────
  const liveVote = document.querySelector("[data-live-votes]");
  if (liveVote) {
    const slug = liveVote.dataset.slug;
    const refresh = async () => {
      if (!slug || document.hidden) return;
      try {
        const response = await fetch(`/api/votes?slug=${encodeURIComponent(slug)}`, { headers: { accept: "application/json" } });
        if (!response.ok) return;
        const payload = await response.json();
        for (const [key, entry] of Object.entries(payload.counts || {})) {
          const row = [...liveVote.querySelectorAll("[data-item-row]")].find((node) => node.dataset.itemKey === key);
          if (!row) continue;
          const count = row.querySelector("[data-vote-count]");
          const community = row.querySelector("[data-community]");
          if (count) count.textContent = String(entry.total || 0);
          if (community) {
            const tier = entry.communityTier || null;
            community.textContent = tier || "—";
            community.className = `tier-pill ${tier ? `t-${tier.toLowerCase()}` : "t-none"}`;
          }
        }
      } catch {
        /* live refresh is non-critical */
      }
    };
    setInterval(refresh, 15000);
  }

  // ── copy + filter + tracking ──────────────────────────────────────────────
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const target = button.dataset.copyTarget
        ? document.querySelector(button.dataset.copyTarget)
        : null;
      const value = button.dataset.copy || target?.value || target?.textContent || "";
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value.trim());
        toast("Copied.");
      } catch {
        if (target?.select) target.select();
        toast("Press Ctrl/Cmd+C to copy.", { kind: "error" });
      }
    });
  });

  const filter = document.querySelector("[data-filter-items]");
  if (filter) {
    const countEl = document.querySelector("[data-filter-count]");
    const rows = [...document.querySelectorAll("[data-item-row]")];
    filter.addEventListener("input", () => {
      const query = filter.value.trim().toLowerCase();
      let visible = 0;
      for (const row of rows) {
        const match = !query || String(row.dataset.name || "").toLowerCase().includes(query);
        row.hidden = !match;
        if (match) visible += 1;
      }
      if (countEl) countEl.textContent = String(visible);
    });
  }

  document.querySelectorAll("[data-track]").forEach((element) => {
    element.addEventListener("click", () => {
      window.TierAnalytics?.track("cta_click", { label: element.dataset.track });
    });
  });

  // ── blog category filter chips ───────────────────────────────────────────
  const blogFilterBar = document.querySelector("[data-blog-filters]");
  if (blogFilterBar) {
    const buttons = [...blogFilterBar.querySelectorAll("[data-blog-filter]")];
    const cards = [...document.querySelectorAll("[data-blog-card]")];
    const sections = [...document.querySelectorAll("[data-blog-section]")];
    blogFilterBar.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-blog-filter]");
      if (!btn) return;
      const wanted = btn.dataset.blogFilter || "all";
      for (const b of buttons) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      }
      for (const card of cards) {
        card.hidden = wanted !== "all" && card.dataset.blogCat !== wanted;
      }
      for (const sec of sections) {
        const hasVisible = [...sec.querySelectorAll("[data-blog-card]")].some((c) => !c.hidden);
        sec.hidden = !hasVisible;
      }
    });
  }
})();
