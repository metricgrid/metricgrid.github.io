(function () {
  // 1. Catalog search & category/status filter
  const cards = Array.from(document.querySelectorAll('[data-actor-card]'));
  const filterBtns = Array.from(document.querySelectorAll('.fbtn[data-filter]'));
  const searchInput = document.getElementById('actor-search');
  let activeFilter = 'all';

  function applyFilter() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    cards.forEach((card) => {
      const status = card.getAttribute('data-status') || '';
      const cat = card.getAttribute('data-category') || '';
      const text = (card.textContent || '').toLowerCase();
      const matchFilter =
        activeFilter === 'all' ||
        (activeFilter === 'live' && status === 'live') ||
        (activeFilter === 'soon' && status === 'launching_jan_22') ||
        cat === activeFilter;
      const matchQuery = !q || text.includes(q);
      card.classList.toggle('hidden', !(matchFilter && matchQuery));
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

  // 2. Segmented tabs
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

  // 3. Copy buttons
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

  // 4. Interactive Pay-Per-Event Cost Calculator
  document.querySelectorAll('[data-cost-calc]').forEach((box) => {
    const actorSel = box.querySelector('[data-calc-actor]');
    const volInput = box.querySelector('[data-calc-volume]');
    const tierSel = box.querySelector('[data-calc-tier]');
    const presetBtns = Array.from(box.querySelectorAll('[data-calc-preset]'));
    const outTotal = box.querySelector('[data-out-total]');
    const outPer1k = box.querySelector('[data-out-per1k]');
    const outFree = box.querySelector('[data-out-free]');
    const fixedRate = parseFloat(box.getAttribute('data-fixed-rate') || '0');

    function update() {
      const baseRate = actorSel ? parseFloat(actorSel.value || '0') : fixedRate;
      const vol = Math.max(0, parseInt(volInput ? volInput.value : '1000', 10) || 0);
      const mult = parseFloat(tierSel ? tierSel.value : '1') || 1;
      const effRate = baseRate * mult;
      const total = effRate * vol;
      const freeRows = effRate > 0 ? Math.floor(5 / effRate) : 0;

      if (outTotal) outTotal.textContent = '$' + total.toFixed(total < 1 ? 4 : 2);
      if (outPer1k) outPer1k.textContent = '$' + (effRate * 1000).toFixed(2);
      if (outFree) outFree.textContent = '~' + freeRows.toLocaleString('en-US') + ' rows';

      presetBtns.forEach((b) => {
        b.classList.toggle('active', parseInt(b.getAttribute('data-calc-preset') || '0', 10) === vol);
      });
    }

    if (actorSel) actorSel.addEventListener('change', update);
    if (volInput) volInput.addEventListener('input', update);
    if (tierSel) tierSel.addEventListener('change', update);
    presetBtns.forEach((b) => {
      b.addEventListener('click', () => {
        if (volInput) volInput.value = b.getAttribute('data-calc-preset') || '1000';
        update();
      });
    });
    update();
  });

  // 5. Live Request Playground & Multi-Language Code Generator
  document.querySelectorAll('[data-playground]').forEach((pg) => {
    const slug = pg.getAttribute('data-slug') || '';
    const mcpTool = pg.getAttribute('data-mcp-tool') || 'run_metricgrid_actor';
    const editor = pg.querySelector('[data-pg-input]');
    const statusEl = pg.querySelector('[data-pg-status]');
    const resetBtn = pg.querySelector('[data-pg-reset]');
    const defaultVal = editor ? editor.value : '{}';

    const elCurl = document.getElementById('snip-curl');
    const elNode = document.getElementById('snip-node');
    const elPy = document.getElementById('snip-py');
    const elMcp = document.getElementById('snip-mcp');
    const elClay = document.getElementById('snip-clay');

    function render(obj) {
      const compact = JSON.stringify(obj);
      const pretty = JSON.stringify(obj, null, 2);
      const url = 'https://api.apify.com/v2/acts/metricgrid~' + slug + '/run-sync-get-dataset-items?token=$APIFY_TOKEN';

      if (elCurl) {
        elCurl.textContent =
          'curl -X POST "' + url + '" \\\n' +
          '  -H "Content-Type: application/json" \\\n' +
          "  -d '" + compact.replace(/'/g, "'\\''") + "'";
      }
      if (elNode) {
        elNode.textContent =
          'const res = await fetch(\n' +
          '  `https://api.apify.com/v2/acts/metricgrid~' + slug + '/run-sync-get-dataset-items?token=${process.env.APIFY_TOKEN}`,\n' +
          '  {\n' +
          "    method: 'POST',\n" +
          "    headers: { 'Content-Type': 'application/json' },\n" +
          '    body: JSON.stringify(' + pretty.replace(/\n/g, '\n    ') + '),\n' +
          '  }\n' +
          ');\n' +
          'const rows = await res.json();\n' +
          'console.log(rows);';
      }
      if (elPy) {
        elPy.textContent =
          'import os, requests\n\n' +
          'url = f"https://api.apify.com/v2/acts/metricgrid~' + slug + '/run-sync-get-dataset-items?token={os.environ[\'APIFY_TOKEN\']}"\n' +
          'payload = ' + pretty.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None') + '\n' +
          'rows = requests.post(url, json=payload, timeout=120).json()\n' +
          'print(rows)';
      }
      if (elMcp) {
        elMcp.textContent =
          '// Run via @metricgrid/mcp-server in Claude Desktop or Cursor\n' +
          '{\n' +
          '  "tool": "' + mcpTool + '",\n' +
          '  "arguments": ' + pretty.replace(/\n/g, '\n  ') + '\n' +
          '}';
      }
      if (elClay) {
        elClay.textContent =
          '// Clay HTTP API Enrichment / n8n HTTP Request Node\n' +
          'Method: POST\n' +
          'URL:    https://api.apify.com/v2/acts/metricgrid~' + slug + '/run-sync-get-dataset-items?token={{APIFY_TOKEN}}\n' +
          'Header: Content-Type: application/json\n' +
          'Body:   ' + compact;
      }
    }

    function onInput() {
      if (!editor) return;
      try {
        const parsed = JSON.parse(editor.value);
        if (statusEl) {
          statusEl.textContent = 'Valid JSON · snippets synced';
          statusEl.classList.remove('err');
        }
        render(parsed);
      } catch (e) {
        if (statusEl) {
          statusEl.textContent = 'Invalid JSON';
          statusEl.classList.add('err');
        }
      }
    }

    if (editor) editor.addEventListener('input', onInput);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (editor) {
          editor.value = defaultVal;
          onInput();
        }
      });
    }
  });
})();
