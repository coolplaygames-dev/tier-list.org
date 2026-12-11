(() => {
  const article = document.querySelector("[data-reading-article]");
  const progress = document.querySelector("[data-reading-progress]");
  if (!article || !progress) return;
  let queued = false;
  function update() {
    const box = article.getBoundingClientRect();
    const distance = Math.max(1, box.height - innerHeight);
    progress.value = Math.round(Math.min(100, Math.max(0, -box.top / distance * 100)));
    queued = false;
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  update();
})();
