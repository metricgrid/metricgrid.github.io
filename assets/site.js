(function () {
  // Catalog filter + search
  const rows = Array.from(document.querySelectorAll('[data-actor-row]'));
  const filterBtns = Array.from(document.querySelectorAll('.fbtn[data-filter]'));
  const searchInput = document.getElementById('actor-search');
  let activeFilter = 'all';

  function applyFilter() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    rows.forEach((row) => {
      const status = row.getAttribute('data-status') || '';
      const cat = row.getAttribute('data-category') || '';
      const text = (row.textContent || '').toLowerCase();
      const matchFilter =
        activeFilter === 'all' ||
        (activeFilter === 'live' && status === 'live') ||
        (activeFilter === 'soon' && status !== 'live') ||
        cat === activeFilter;
      const matchQuery = !q || text.includes(q);
      row.classList.toggle('hidden', !(matchFilter && matchQuery));
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      applyFilter();
    });
  });

  if (searchInput) searchInput.addEventListener('input', applyFilter);

  // Interactive tabs (specimen JSON & integration snippets)
  document.querySelectorAll('[data-tab-group]').forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[data-tab]'));
    const panels = Array.from(group.querySelectorAll('[data-panel]'));
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-tab');
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        panels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-panel') === key));
      });
    });
  });

  // Copy buttons
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-target');
      const el = document.getElementById(id);
      if (!el) return;
      try {
        await navigator.clipboard.writeText(el.innerText);
        const orig = btn.textContent;
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('copied');
        }, 1400);
      } catch (_) {}
    });
  });
})();
