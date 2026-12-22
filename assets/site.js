(function () {
  // Catalog filter buttons on index.html
  const buttons = document.querySelectorAll(".filter-btn[data-filter]");
  const cards = document.querySelectorAll(".actor-card[data-status]");
  if (buttons.length && cards.length) {
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const f = btn.getAttribute("data-filter");
        cards.forEach((card) => {
          const st = card.getAttribute("data-status");
          const cat = card.getAttribute("data-category");
          const show = f === "all" || f === st || f === cat;
          card.classList.toggle("hidden", !show);
        });
      });
    });
  }

  // Copy-to-clipboard buttons on code blocks
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pre = btn.parentElement && btn.parentElement.querySelector("pre");
      if (!pre) return;
      const text = pre.innerText || pre.textContent || "";
      navigator.clipboard?.writeText(text).then(() => {
        const orig = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = orig; }, 1400);
      });
    });
  });
})();
