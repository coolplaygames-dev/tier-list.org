/* The pricing page's two verbs: buy the instant unlock, or book work that a
   person has to scope first.

   Everything here is an enhancement on top of a page that already states the
   price and already accepts a brief by form post, which is why the script can
   fail to load without costing anybody a sale they could not start. The
   payment sheet is loaded on first press rather than on page load: most
   visitors read the page and leave, and none of them should download a
   checkout bundle for a decision they have not made yet. */
(() => {
  "use strict";

  const WIDGET_SRC = "https://pay.yito.ai/sdk/v1/pay-widget.js";
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  let widgetPromise = null;

  function loadWidget() {
    if (window.YitoPay) return Promise.resolve(window.YitoPay);
    if (widgetPromise) return widgetPromise;
    widgetPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = WIDGET_SRC;
      script.async = true;
      script.onload = () => {
        if (window.YitoPay) resolve(window.YitoPay);
        else reject(new Error("The payment sheet did not start."));
      };
      script.onerror = () => {
        widgetPromise = null;
        script.remove();
        reject(new Error("The payment sheet could not be loaded."));
      };
      document.head.append(script);
    });
    return widgetPromise;
  }

  async function post(url, body) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }

  function message(node, text, kind = "error") {
    if (!node) return;
    node.textContent = text || "";
    node.dataset.kind = kind;
  }

  function bindBuy(button) {
    const card = button.closest(".plan") || document;
    const emailInput = card.querySelector("[data-buy-email]");
    const errorNode = card.querySelector("[data-buy-error]");
    const label = button.textContent;

    button.addEventListener("click", async () => {
      if (button.disabled) return;
      const email = String(emailInput?.value || "").trim();
      message(errorNode, "");
      if (!EMAIL.test(email)) {
        message(errorNode, "Enter an email so the receipt can reach you.");
        emailInput?.focus();
        return;
      }

      button.disabled = true;
      button.textContent = "Opening checkout…";
      try {
        const session = await post("/api/checkout", { sku: button.dataset.buy, email });
        const widget = await loadWidget();
        const opened = widget.open({
          provider: "stripe",
          publishableKey: session.publishable_key,
          clientSecret: session.client_secret,
          statusUrl: session.status_url,
          locale: document.documentElement.lang || "en",
          onConfirmed: () => {
            location.assign(`/order/success?order_id=${encodeURIComponent(session.order_id)}`);
          },
          onPending: () => {
            button.textContent = "Payment is being confirmed…";
          },
          onClose: () => {
            button.disabled = false;
            button.textContent = label;
          },
          onError: (error) => {
            message(errorNode, String(error?.message || error || "Checkout did not complete."));
          },
        });
        if (opened && typeof opened.then === "function") {
          opened.catch((error) => {
            message(errorNode, String(error?.message || error || "Checkout did not open."));
            button.disabled = false;
            button.textContent = label;
          });
        }
      } catch (error) {
        message(errorNode, error.message || "Checkout could not start. Please try again.");
        button.disabled = false;
        button.textContent = label;
      }
    });
  }

  function bindQuotePicker(button) {
    button.addEventListener("click", () => {
      const form = document.querySelector("[data-quote-form]");
      const select = form?.querySelector("select[name=plan]");
      if (select) select.value = button.dataset.quotePlan || "";
      form?.scrollIntoView({ behavior: "smooth", block: "start" });
      form?.querySelector("input[name=email]")?.focus({ preventScroll: true });
    });
  }

  function bindQuoteForm(form) {
    const errorNode = form.querySelector("[data-quote-error]");
    const successNode = form.querySelector("[data-quote-success]");
    const button = form.querySelector("button[type=submit]");
    const label = button?.textContent || "Send";

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!button || button.disabled) return;
      message(errorNode, "");
      message(successNode, "");

      const data = new FormData(form);
      const body = {
        plan: data.get("plan"),
        name: data.get("name"),
        email: data.get("email"),
        brand: data.get("brand"),
        brief: data.get("brief"),
      };
      if (!EMAIL.test(String(body.email || "").trim())) {
        message(errorNode, "Enter an email the reply can reach.");
        return;
      }

      button.disabled = true;
      button.textContent = "Sending…";
      try {
        const result = await post("/api/quote", body);
        form.reset();
        message(successNode, `Received (reference ${result.request_id}). A reply follows within one business day.`, "success");
      } catch (error) {
        message(errorNode, error.message || "The brief could not be sent. Please try again.");
      } finally {
        button.disabled = false;
        button.textContent = label;
      }
    });
  }

  const buys = document.querySelectorAll("[data-buy]");
  buys.forEach(bindBuy);
  document.querySelectorAll("[data-quote-plan]").forEach(bindQuotePicker);
  document.querySelectorAll("[data-quote-form]").forEach(bindQuoteForm);

  // Warm the sheet as soon as somebody shows intent — a mouse leaving the page
  // toward the email field is the cheapest hint that a press is coming.
  if (buys.length) {
    const warm = () => loadWidget().catch(() => {});
    document.addEventListener(
      "pointerenter",
      (event) => {
        if (event.target.closest?.("[data-buy-email]")) warm();
      },
      { capture: true, once: true },
    );
  }
})();
