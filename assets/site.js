(function () {
  // Theme toggle (dark default, light optional)
  const root = document.documentElement;
  const saved = localStorage.getItem("mg-theme");
  if (saved === "light") root.setAttribute("data-theme", "light");
  const themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    const syncIcon = () => {
      const isLight = root.getAttribute("data-theme") === "light";
      themeBtn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
      themeBtn.innerHTML = isLight
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
    };
    syncIcon();
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      if (next === "light") root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      localStorage.setItem("mg-theme", next);
      syncIcon();
    });
  }

  // Catalog filter + search
  const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
  const searchInput = document.querySelector("#actor-search");
  const cards = document.querySelectorAll(".actor-card[data-status]");
  let activeFilter = "all";

  function applyCatalogFilter() {
    const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    cards.forEach((card) => {
      const st = card.getAttribute("data-status") || "";
      const cat = card.getAttribute("data-category") || "";
      const hay = (card.getAttribute("data-search") || card.textContent || "").toLowerCase();
      const matchFilter = activeFilter === "all" || activeFilter === st || activeFilter === cat;
      const matchQuery = !q || hay.includes(q);
      card.classList.toggle("hidden", !(matchFilter && matchQuery));
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter") || "all";
      applyCatalogFilter();
    });
  });
  if (searchInput) searchInput.addEventListener("input", applyCatalogFilter);

  // Generic tab switcher (hero payload window & integration tabs)
  document.querySelectorAll("[data-tab-group]").forEach((group) => {
    const tabs = group.querySelectorAll("[data-tab-target]");
    const panels = group.querySelectorAll("[data-tab-panel]");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-tab-target");
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        panels.forEach((p) => {
          const match = p.getAttribute("data-tab-panel") === target;
          p.classList.toggle("active", match);
          p.classList.toggle("hidden", !match);
        });
      });
    });
  });

  // Copy-to-clipboard buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wrap = btn.closest(".code-wrap");
      const pre = wrap && wrap.querySelector("pre");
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
