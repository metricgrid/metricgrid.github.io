import fs from 'node:fs';
import path from 'node:path';

const root = '/workspace/metricgrid-phase2/metricgrid.github.io';
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data/actors-catalog.json'), 'utf8'));
const schemas = JSON.parse(fs.readFileSync(path.join(root, 'data/schemas-snapshot.json'), 'utf8'));

const baseUrl = catalog.siteUrl.replace(/\/$/, '');
const updated = catalog.updatedAt;
const updatedLabel = catalog.updatedLabel;
const apifyProfileUrl = 'https://apify.com/metricgrid';
const githubOrgUrl = 'https://github.com/metricgrid';
const npmMcpUrl = 'https://www.npmjs.com/package/@metricgrid/mcp-server';
const { actors } = catalog;
const liveCount = actors.filter((a) => a.status === 'live').length;
const soonCount = actors.filter((a) => a.status === 'launching_jan_22').length;
const pausedActors = actors.filter((a) => a.status === 'paused');
const pausedCount = pausedActors.length;
const offeredActors = actors.filter((a) => a.status !== 'paused');
const isSoon = (a) => a.status === 'launching_jan_22';

const guides = [
  { href: 'guides/fmcsa-motus-migration-2026.html', title: 'FMCSA US DOT & 2026 MOTUS Insurance API Guide' },
  { href: 'guides/sam-gov-usaspending-incumbents.html', title: 'SAM.gov Federal Contract Awards & Set-Asides Pipeline Guide' },
  { href: 'guides/sec-form-d-startup-filtering.html', title: 'SEC Form D Net-New Startup Funding Extraction Guide' },
  { href: 'guides/eu-uk-tenders-guide.html', title: 'EU TED & UK Find a Tender Public Procurement API Guide' },
  { href: 'guides/uk-companies-house-gazette-kyb.html', title: 'UK Companies House PSC & Officers Enrichment Guide' },
];

const homeFaq = [
  {
    q: 'Do MetricGrid Actors require government or registry API keys?',
    a: 'No. Every MetricGrid Actor queries official public endpoints directly or normalizes open bulk/REST feeds with zero user API keys required.',
  },
  {
    q: 'How does Pay-Per-Event pricing work?',
    a: 'Every Actor has a $0.00 start fee and charges only per extracted or verified record. Apify automatically applies Bronze (−10%), Silver (−20%), and Gold (−30%) discounts. Unchanged deltaMode rows cost $0.',
  },
  {
    q: 'How can AI agents call MetricGrid Actors?',
    a: 'Install @metricgrid/mcp-server from npm (npx -y @metricgrid/mcp-server) in Claude Desktop, Cursor, or any MCP client, or discover endpoints via llms.txt and llms-full.txt.',
  },
  {
    q: 'Can I use MetricGrid inside Clay, n8n, or Make?',
    a: 'Yes. Every Actor exposes Apify’s synchronous HTTP endpoint (/run-sync-get-dataset-items) and single-record lookup parameters so Clay HTTP enrichments and n8n workflows return clean JSON in one step.',
  },
];

function esc(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function money(n, decimals = 4) {
  return '$' + Number(n).toFixed(decimals);
}

function per1k(n) {
  return '$' + (Number(n) * 1000).toFixed(2);
}

function freeRows(pricePerRecord) {
  const n = Math.floor(5 / Number(pricePerRecord));
  return `~${n.toLocaleString('en-US')} rows`;
}

function highlightJson(obj) {
  const raw = JSON.stringify(obj, null, 2);
  return esc(raw).replace(
    /(&quot;[^&]+?&quot;)(\s*:)?|(\b(?:true|false|null)\b)|(-?\d+(?:\.\d+)?)/g,
    (m, str, colon, bool, num) => {
      if (str && colon) return `<span class="jk">${str}</span>${colon}`;
      if (str) return `<span class="js">${str}</span>`;
      if (bool) return `<span class="jb">${bool}</span>`;
      if (num) return `<span class="jn">${num}</span>`;
      return m;
    }
  );
}

const BRAND_SVG = `<svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#18181B"/><rect x="7" y="7" width="7.5" height="7.5" rx="1.5" fill="#FFFFFF"/><rect x="17.5" y="7" width="7.5" height="7.5" rx="1.5" fill="#A1A1AA"/><rect x="7" y="17.5" width="7.5" height="7.5" rx="1.5" fill="#A1A1AA"/><rect x="17.5" y="17.5" width="7.5" height="7.5" rx="1.5" fill="#FFFFFF"/></svg>`;

const ICO = {
  grid: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
  tag: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  cpu: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9z"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
};

function sidebarHtml({ depth = 0, activeSlug = '' }) {
  const prefix = depth === 0 ? '' : '../../';
  const liveActors = actors.filter((a) => a.status === 'live');
  const soonActors = actors.filter(isSoon);

  return `<div class="mobile-bar">
  <a class="brand" href="${prefix}index.html">${BRAND_SVG}MetricGrid</a>
  <a class="btn btn-primary" style="height:32px;padding:0 12px;font-size:12.5px;" href="${apifyProfileUrl}" target="_blank" rel="noopener">Apify Store ↗</a>
</div>
<aside class="sidebar">
  <a class="brand" href="${prefix}index.html">${BRAND_SVG}MetricGrid</a>

  <div>
    <div class="side-group-label">Overview</div>
    <nav class="side-nav" aria-label="Main">
      <a class="side-link${!activeSlug ? ' active' : ''}" href="${prefix}index.html#catalog"><span class="side-link-left">${ICO.grid}<span>Actors</span></span><span class="side-count">${actors.length}</span></a>
      <a class="side-link" href="${prefix}index.html#pricing"><span class="side-link-left">${ICO.tag}<span>Pricing</span></span></a>
      <a class="side-link" href="${prefix}index.html#mcp"><span class="side-link-left">${ICO.cpu}<span>MCP Server</span></span></a>
      <a class="side-link" href="${prefix}index.html#guides"><span class="side-link-left">${ICO.book}<span>Guides</span></span><span class="side-count">${guides.length}</span></a>
      <a class="side-link" href="${prefix}llms.txt"><span class="side-link-left">${ICO.file}<span>llms.txt</span></span></a>
      <a class="side-link" href="${prefix}catalog.json"><span class="side-link-left">${ICO.file}<span>catalog.json</span></span></a>
      <a class="side-link" href="${prefix}openapi.json"><span class="side-link-left">${ICO.file}<span>openapi.json</span></span></a>
    </nav>
  </div>

  <div>
    <div class="side-group-label">Live Actors (${liveCount})</div>
    <nav class="side-nav" aria-label="Live Actors">
      ${liveActors
        .map(
          (a) =>
            `<a class="side-link${activeSlug === a.slug ? ' active' : ''}" href="${prefix}actors/${a.slug}/"><span class="side-link-left" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(a.shortName)}</span></a>`
        )
        .join('\n      ')}
    </nav>
  </div>

  <div>
    <div class="side-group-label">Launching Jan 22 (${soonCount})</div>
    <nav class="side-nav" aria-label="Upcoming Actors">
      ${soonActors
        .map(
          (a) =>
            `<a class="side-link${activeSlug === a.slug ? ' active' : ''}" href="${prefix}actors/${a.slug}/"><span class="side-link-left" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(a.shortName)}</span></a>`
        )
        .join('\n      ')}
    </nav>
  </div>

  ${pausedActors.length ? `<div>
    <div class="side-group-label">Paused (${pausedCount})</div>
    <nav class="side-nav" aria-label="Paused Actors">
      ${pausedActors
        .map(
          (a) =>
            `<a class="side-link${activeSlug === a.slug ? ' active' : ''}" href="${prefix}actors/${a.slug}/"><span class="side-link-left" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(a.shortName)}</span><span class="side-count">Paused</span></a>`
        )
        .join('\n      ')}
    </nav>
  </div>` : ''}

  <div class="side-footer">
    <a class="side-link" href="${apifyProfileUrl}" target="_blank" rel="noopener"><span>Apify Store</span><span>↗</span></a>
    <a class="side-link" href="${npmMcpUrl}" target="_blank" rel="noopener"><span>npm MCP Package</span><span>↗</span></a>
    <a class="side-link" href="${githubOrgUrl}" target="_blank" rel="noopener"><span>GitHub</span><span>↗</span></a>
  </div>
</aside>`;
}

function headMeta({ title, description, canonical, jsonLd, depth = 0 }) {
  const prefix = depth === 0 ? '' : '../../';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="google-site-verification" content="DJFYXrfbc7ThiS7_vMgHgLEh2xuVJ0eJMCMbw7vAUHc" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="icon" type="image/svg+xml" href="${prefix}assets/favicon.svg" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="MetricGrid" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${baseUrl}/assets/og-card.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${baseUrl}/assets/og-card.png" />
  <link rel="alternate" type="application/json" href="${baseUrl}/catalog.json" title="MetricGrid JSON Catalog" />
  <link rel="alternate" type="application/json" href="${baseUrl}/openapi.json" title="MetricGrid OpenAPI 3.1 Spec" />
  <link rel="alternate" type="text/plain" href="${baseUrl}/llms.txt" title="MetricGrid llms.txt" />
  <link rel="stylesheet" href="${prefix}assets/style.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>`;
}

function scriptsHtml(depth = 0) {
  const prefix = depth === 0 ? '' : '../../';
  return `<script src="${prefix}assets/site.js"></script>\n<script src="${prefix}assets/affiliate.js"></script>`;
}

// ── Build Homepage ──────────────────────────────────────────────────────────
function buildHome() {
  const categories = [...new Set(actors.map((a) => a.category))];
  const siteTitle = 'MetricGrid — Public-Record B2B Data Apify Actors & MCP Server';
  const siteDesc = 'Production Pay-Per-Event Apify Actors and an open-source MCP server returning normalized B2B intelligence from US, UK, and EU government registries with $0 start fee and zero API keys.';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'MetricGrid',
        url: baseUrl,
        sameAs: [apifyProfileUrl, githubOrgUrl, npmMcpUrl],
        description: siteDesc,
      },
      {
        '@type': 'ItemList',
        name: 'MetricGrid Apify Actor Catalog',
        numberOfItems: offeredActors.length,
        itemListElement: offeredActors.map((a, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: a.name,
          url: `${baseUrl}/actors/${a.slug}/`,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: homeFaq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const kybSample = actors.find((a) => a.slug === 'eu-global-kyb-sanctions-verifier').sampleOutput;
  const secSample = actors.find((a) => a.slug === 'sec-form-d-funding-extractor').sampleOutput;
  const sec8kSample = actors.find((a) => a.slug === 'sec-8k-material-events-radar').sampleOutput;

  const actorCards = actors
    .map((a) => {
      const badge = a.status === 'live'
        ? `<span class="status-tag status-live">Live</span>`
        : a.status === 'paused'
          ? `<span class="status-tag status-soon">Paused</span>`
          : `<span class="status-tag status-soon">Jan 22</span>`;
      return `<a class="actor-card" href="actors/${a.slug}/" data-actor-card data-status="${esc(a.status)}" data-category="${esc(a.category)}">
        <div class="actor-card-top">
          <div class="actor-card-title">${esc(a.name)}</div>
          ${badge}
        </div>
        <p class="actor-card-desc">${esc(a.tagline)}</p>
        <div class="actor-card-meta">
          <span class="actor-card-slug">metricgrid/${esc(a.slug)}</span>
        </div>
        <div class="actor-card-foot">
          <div><span class="price-val">${per1k(a.pricePerRecord)}</span> <span class="price-note">/ 1k · $0 start</span></div>
          <span class="card-link-cta">Open →</span>
        </div>
      </a>`;
    })
    .join('\n');

  const pricingRows = offeredActors
    .map((a) => {
      const b = a.pricePerRecord;
      return `<tr>
        <td><a href="actors/${a.slug}/" style="font-weight:500;color:var(--ink);">${esc(a.shortName)}</a></td>
        <td><code>${esc(a.ppeEvent)}</code></td>
        <td class="num">$0.00</td>
        <td class="num">${per1k(b)}</td>
        <td class="num">${per1k(b * 0.9)}</td>
        <td class="num">${per1k(b * 0.8)}</td>
        <td class="num">${per1k(b * 0.7)}</td>
        <td class="num">${freeRows(b)}</td>
      </tr>`;
    })
    .join('\n');

  const guideRows = guides
    .map(
      (g) => `<a class="list-row" href="${esc(g.href)}">${esc(g.title)}<span>Read guide →</span></a>`
    )
    .join('\n');

  const faqRows = homeFaq
    .map(
      (f, i) => `<details class="faq-item"${i === 0 ? ' open' : ''}>
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.a)}</p>
      </details>`
    )
    .join('\n');

  const html = `${headMeta({
    title: siteTitle,
    description: siteDesc,
    canonical: `${baseUrl}/`,
    jsonLd,
    depth: 0,
  })}
<body>
<div class="shell">
  ${sidebarHtml({ depth: 0 })}

  <main class="workspace">
    <div class="utility-bar">
      <div class="search-box">
        ${ICO.search}
        <input id="actor-search" class="search-input" type="search" placeholder="Search Actors, registries, or fields…" aria-label="Search Actors" />
      </div>
      <div class="utility-actions">
        <a class="btn btn-secondary" href="#mcp">Install MCP</a>
        <a class="btn btn-primary" href="${apifyProfileUrl}" target="_blank" rel="noopener">Apify Store ↗</a>
      </div>
    </div>

    <section class="card overview-card">
      <div class="overview-top">
        <div>
          <h1 class="page-title">Public-Record B2B Data Actors</h1>
          <p class="page-desc">Production Apify Actors and an open-source MCP server returning normalized multi-source registry data for compliance, RevOps, Clay, n8n, and AI agents.</p>
        </div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-item">
          <div class="kpi-val">${actors.length}</div>
          <div class="kpi-lbl">Total Data Actors</div>
        </div>
        <div class="kpi-item">
          <div class="kpi-val">${liveCount} Live</div>
          <div class="kpi-lbl">${soonCount} launching Jan 22, 2027${pausedCount ? ` · ${pausedCount} paused` : ''}</div>
        </div>
        <div class="kpi-item">
          <div class="kpi-val">$0.00</div>
          <div class="kpi-lbl">Start fee &amp; unchanged delta rows</div>
        </div>
        <div class="kpi-item">
          <div class="kpi-val">0 Keys</div>
          <div class="kpi-lbl">Government API keys required</div>
        </div>
      </div>
    </section>

    <section id="catalog">
      <div class="section-bar">
        <h2 class="section-heading">Actor Catalog</h2>
        <div class="filter-group" role="tablist" aria-label="Filter Actors">
          <button class="fbtn active" type="button" data-filter="all">All (${actors.length})</button>
          <button class="fbtn" type="button" data-filter="live">Live (${liveCount})</button>
          <button class="fbtn" type="button" data-filter="soon">Jan 22 (${soonCount})</button>
          ${categories.map((c) => `<button class="fbtn" type="button" data-filter="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
      </div>
      <div class="actor-grid">
        ${actorCards}
      </div>
    </section>

    <div class="card-stack">
      <section id="pricing" class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Pay-Per-Event Pricing &amp; Cost Estimator</h2>
            <p class="card-sub">Zero monthly subscription and $0.00 start fee. Apify applies Bronze (−10%), Silver (−20%), and Gold (−30%) discounts automatically.</p>
          </div>
        </div>
        <div class="calc-box" data-cost-calc>
          <div class="calc-controls">
            <div class="calc-field">
              <label for="calc-actor">Actor</label>
              <select id="calc-actor" class="calc-select" data-calc-actor>
                ${offeredActors.map((a) => `<option value="${a.pricePerRecord}">${esc(a.shortName)} (${per1k(a.pricePerRecord)}/1k)</option>`).join("")}
              </select>
            </div>
            <div class="calc-field">
              <label for="calc-vol">Records per Run</label>
              <input id="calc-vol" class="calc-input" type="number" min="1" max="1000000" step="100" value="1000" data-calc-volume />
            </div>
            <div class="calc-field">
              <label for="calc-tier">Apify Plan Tier</label>
              <select id="calc-tier" class="calc-select" data-calc-tier>
                <option value="1">Free / Starter (0%)</option>
                <option value="0.9">Bronze (−10%)</option>
                <option value="0.8">Silver (−20%)</option>
                <option value="0.7">Gold (−30%)</option>
              </select>
            </div>
          </div>
          <div class="calc-presets">
            <button type="button" class="preset-btn" data-calc-preset="500">500 rows</button>
            <button type="button" class="preset-btn active" data-calc-preset="1000">1,000 rows</button>
            <button type="button" class="preset-btn" data-calc-preset="5000">5,000 rows</button>
            <button type="button" class="preset-btn" data-calc-preset="25000">25,000 rows</button>
          </div>
          <div class="calc-results">
            <div><div class="calc-stat-lbl">Estimated Run Cost</div><div class="calc-stat-val" data-out-total>$0.00</div></div>
            <div><div class="calc-stat-lbl">Effective Rate / 1k</div><div class="calc-stat-val" data-out-per1k>$0.00</div></div>
            <div><div class="calc-stat-lbl">$5 Free Credit Covers</div><div class="calc-stat-val" data-out-free>—</div></div>
            <div><div class="calc-stat-lbl">Start Fee &amp; Delta Unchanged</div><div class="calc-stat-val">$0.00</div></div>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Actor</th>
                <th>PPE Event</th>
                <th class="num">Start Fee</th>
                <th class="num">Free / Starter</th>
                <th class="num">Bronze (−10%)</th>
                <th class="num">Silver (−20%)</th>
                <th class="num">Gold (−30%)</th>
                <th class="num">$5 Credit Covers</th>
              </tr>
            </thead>
            <tbody>${pricingRows}</tbody>
          </table>
        </div>
      </section>

      <section id="mcp" class="two-col">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">MCP Server for AI Agents</h2>
              <p class="card-sub">Connect Claude Desktop, Cursor, or any MCP client via <code>${esc(catalog.mcpPackage)}</code> v${esc(catalog.mcpVersion)}.</p>
            </div>
            <a class="btn btn-secondary" style="height:32px;padding:0 11px;font-size:12.5px;" href="${npmMcpUrl}" target="_blank" rel="noopener">npm ↗</a>
          </div>
          <div class="code-box">
            <div class="code-box-head"><span>Terminal</span><button class="copy-btn" type="button" data-copy-target="mcp-cli">Copy</button></div>
            <pre id="mcp-cli">npx -y @metricgrid/mcp-server</pre>
          </div>
          <div class="code-box">
            <div class="code-box-head"><span>claude_desktop_config.json</span><button class="copy-btn" type="button" data-copy-target="mcp-cfg">Copy</button></div>
            <pre id="mcp-cfg">{
  "mcpServers": {
    "metricgrid": {
      "command": "npx",
      "args": ["-y", "@metricgrid/mcp-server"],
      "env": { "APIFY_TOKEN": "apify_api_YOUR_TOKEN" }
    }
  }
}</pre>
          </div>
        </div>

        <div class="card" data-tab-group>
          <div class="card-head">
            <div>
              <h2 class="card-title">Sample Output Payloads</h2>
              <p class="card-sub">Normalized JSON returned to datasets or sync HTTP calls.</p>
            </div>
            <div class="seg-tabs">
              <button class="stab active" type="button" data-tab="kyb">KYB</button>
              <button class="stab" type="button" data-tab="sec">SEC Form D</button>
              <button class="stab" type="button" data-tab="sec8k">SEC 8-K</button>
            </div>
          </div>
          <div class="tab-panel active" data-panel="kyb">
            <div class="code-box">
              <div class="code-box-head"><span>metricgrid/eu-global-kyb-sanctions-verifier</span><span>$0.02 / row</span></div>
              <pre>${highlightJson(kybSample)}</pre>
            </div>
          </div>
          <div class="tab-panel" data-panel="sec">
            <div class="code-box">
              <div class="code-box-head"><span>metricgrid/sec-form-d-funding-extractor</span><span>$0.003 / row</span></div>
              <pre>${highlightJson(secSample)}</pre>
            </div>
          </div>
          <div class="tab-panel" data-panel="sec8k">
            <div class="code-box">
              <div class="code-box-head"><span>metricgrid/sec-8k-material-events-radar</span><span>$0.004 / row</span></div>
              <pre>${highlightJson(sec8kSample)}</pre>
            </div>
          </div>
        </div>
      </section>

      <section id="guides" class="two-col">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Technical Guides</h2>
              <p class="card-sub">Implementation notes for registries, schemas, and automation.</p>
            </div>
          </div>
          <div class="list-rows">${guideRows}</div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Frequently Asked Questions</h2>
              <p class="card-sub">Billing, API keys, MCP, and Clay / n8n usage.</p>
            </div>
          </div>
          <div>${faqRows}</div>
        </div>
      </section>
    </div>
  </main>
</div>
${scriptsHtml(0)}
</body>
</html>`;

  fs.writeFileSync(path.join(root, 'index.html'), html);
}

// ── Build Dedicated Actor Pages (Squire-style Modular Workspace) ────────────
function buildActorPage(a) {
  const actorDir = path.join(root, 'actors', a.slug);
  fs.mkdirSync(actorDir, { recursive: true });
  const schema = (schemas.actors && schemas.actors[a.slug]) || schemas[a.slug];
  const rawProps = schema && (schema.inputProperties || schema.properties);
  const props = Array.isArray(rawProps)
    ? rawProps.map((p) => [p.name || p.key, p])
    : rawProps
      ? Object.entries(rawProps)
      : [];
  const storeUrl = a.apifyUrl || `${apifyProfileUrl}/${a.slug}`;
  const canonical = `${baseUrl}/actors/${a.slug}/`;
  const b = a.pricePerRecord;
  const faqs = a.faqs || [];
  const healthNote = (a.health && (a.health.note || a.health.label)) || 'Verified';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: a.name,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Cloud (Apify Platform)',
        url: canonical,
        description: a.summary,
        publisher: { '@type': 'Organization', name: 'MetricGrid', url: baseUrl },
        offers: {
          '@type': 'Offer',
          price: String(b),
          priceCurrency: 'USD',
          description: `${per1k(b)} per 1,000 ${a.ppeEvent} events ($0.00 start fee)`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'MetricGrid', item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Actors', item: `${baseUrl}/#catalog` },
          { '@type': 'ListItem', position: 3, name: a.shortName, item: canonical },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const schemaRows = props
    .map(([key, prop]) => {
      const def = prop.default !== undefined ? `<code>${esc(JSON.stringify(prop.default))}</code>` : '—';
      return `<tr>
        <td><code>${esc(key)}</code></td>
        <td>${esc(prop.type || 'string')}</td>
        <td>${def}</td>
        <td>${esc(prop.description || prop.title || '')}</td>
      </tr>`;
    })
    .join('\n');

  const curlSnippet = `curl -X POST "https://api.apify.com/v2/acts/metricgrid~${a.slug}/run-sync-get-dataset-items?token=$APIFY_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(a.sampleInput)}'`;

  const mcpSnippet = `// Run via @metricgrid/mcp-server in Claude Desktop or Cursor
{
  "tool": "${a.mcpTool || 'run_metricgrid_actor'}",
  "arguments": ${JSON.stringify(a.sampleInput, null, 4).replace(/\n/g, '\n  ')}
}`;

  const nodeSnippet = `const res = await fetch(
  \`https://api.apify.com/v2/acts/metricgrid~${a.slug}/run-sync-get-dataset-items?token=${"$"}{process.env.APIFY_TOKEN}\`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(${JSON.stringify(a.sampleInput, null, 2).replace(/\n/g, "\n    ")}),
  }
);
const rows = await res.json();
console.log(rows);`;

  const pySnippet = `import os, requests

url = f"https://api.apify.com/v2/acts/metricgrid~${a.slug}/run-sync-get-dataset-items?token={os.environ['APIFY_TOKEN']}"
payload = ${JSON.stringify(a.sampleInput, null, 2).replace(/\btrue\b/g, "True").replace(/\bfalse\b/g, "False").replace(/\bnull\b/g, "None")}
rows = requests.post(url, json=payload, timeout=120).json()
print(rows)`;

  const claySnippet = `// Clay HTTP API Enrichment / n8n HTTP Request Node
Method: POST
URL:    https://api.apify.com/v2/acts/metricgrid~${a.slug}/run-sync-get-dataset-items?token={{APIFY_TOKEN}}
Header: Content-Type: application/json
Body:   ${JSON.stringify(a.sampleInput)}`;

  const faqHtml = faqs
    .map(
      (f, i) => `<details class="faq-item"${i === 0 ? ' open' : ''}>
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.a)}</p>
      </details>`
    )
    .join('\n');

  const html = `${headMeta({
    title: `${a.name} — Apify Actor & API | MetricGrid`,
    description: a.summary,
    canonical,
    jsonLd,
    depth: 2,
  })}
<body>
<div class="shell">
  ${sidebarHtml({ depth: 2, activeSlug: a.slug })}

  <main class="workspace">
    <div class="back-row">
      <a class="back-link" href="../../index.html">← All Actors</a>
      ${a.status === 'live' ? `<span class="status-tag status-live">Live · Verified Dec 22</span>` : `<span class="status-tag status-soon">${esc(a.launchLabel || 'Launches Jan 22, 2027')}</span>`}
    </div>

    ${a.status === 'paused' ? `<div class="card" role="note" style="margin-bottom:16px;border-left:4px solid var(--amber);"><strong>Paused — being rebuilt.</strong> This Actor is not available on the Apify Store right now and its MCP tool <code>${esc(a.mcpTool || '')}</code> is paused. Please use the live Actors in the sidebar.</div>` : ''}
    <div class="detail-grid">
      <!-- Left Summary Card (Squire Order-card style) -->
      <aside class="card">
        <div class="summary-label">Base Rate (Pay-Per-Event)</div>
        <div class="summary-price">${per1k(b)} <span style="font-size:14px;font-weight:500;color:var(--muted);">/ 1k</span></div>

        <div class="kv-list">
          <div class="kv-row"><span>Actor Slug</span><strong><code>${esc(a.slug)}</code></strong></div>
          <div class="kv-row"><span>Category</span><strong>${esc(a.category)}</strong></div>
          <div class="kv-row"><span>Start Fee</span><strong>$0.00</strong></div>
          <div class="kv-row"><span>Per Record</span><strong>${money(b, 4)}</strong></div>
          <div class="kv-row"><span>$5 Free Credit</span><strong>${freeRows(b)}</strong></div>
          <div class="kv-row"><span>PPE Event</span><strong><code>${esc(a.ppeEvent)}</code></strong></div>
          <div class="kv-row"><span>Single-Row Key</span><strong><code>${esc(a.singleRowKey)}</code></strong></div>
          <div class="kv-row"><span>API Keys</span><strong>${esc(a.apiKeyRequired)}</strong></div>
        </div>

        <div class="btn-stack">
          ${
            a.status === 'live'
              ? `<a class="btn btn-primary btn-full" href="${esc(storeUrl)}" target="_blank" rel="noopener">Run on Apify Store ↗</a>`
              : a.status === 'paused'
                ? `<a class="btn btn-secondary btn-full" href="../../index.html#catalog">Paused — being rebuilt</a>`
                : `<a class="btn btn-primary btn-full" href="#integrate">Launching Jan 22 — Preview API</a>`
          }
          <a class="btn btn-secondary btn-full" href="#integrate">Copy REST / MCP Snippet</a>
        </div>
      </aside>

      <!-- Right Modular Cards Column -->
      <div class="card-stack">
        <section class="card">
          <h1 class="page-title" style="font-size:22px;">${esc(a.name)}</h1>
          <p class="page-desc" style="margin-bottom:14px;">${esc(a.tagline)}</p>
          <p style="margin:0 0 14px;color:var(--ink);font-size:14px;line-height:1.6;">${esc(a.summary)}</p>
          <div class="summary-label">Official Sources</div>
          <div class="source-chips">
            ${a.sources.map((s) => `<span class="source-chip">${esc(s)}</span>`).join('')}
          </div>
          <p style="margin:14px 0 0;font-size:12.5px;color:var(--muted);"><strong>Verification:</strong> ${esc(healthNote)}</p>
        </section>

        <section id="pricing" class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Pay-Per-Event Pricing &amp; Estimator</h2>
              <p class="card-sub">$0.00 start fee · $0 on unchanged deltaMode rows · automatic Apify volume discounts.</p>
            </div>
          </div>
          <div class="calc-box" data-cost-calc data-fixed-rate="${b}">
            <div class="calc-controls calc-2col">
              <div class="calc-field">
                <label for="actor-calc-vol">Records per Run</label>
                <input id="actor-calc-vol" class="calc-input" type="number" min="1" max="1000000" step="100" value="1000" data-calc-volume />
              </div>
              <div class="calc-field">
                <label for="actor-calc-tier">Apify Plan Tier</label>
                <select id="actor-calc-tier" class="calc-select" data-calc-tier>
                  <option value="1">Free / Starter (0%)</option>
                  <option value="0.9">Bronze (−10%)</option>
                  <option value="0.8">Silver (−20%)</option>
                  <option value="0.7">Gold (−30%)</option>
                </select>
              </div>
            </div>
            <div class="calc-presets">
              <button type="button" class="preset-btn" data-calc-preset="250">250 rows</button>
              <button type="button" class="preset-btn active" data-calc-preset="1000">1,000 rows</button>
              <button type="button" class="preset-btn" data-calc-preset="5000">5,000 rows</button>
              <button type="button" class="preset-btn" data-calc-preset="25000">25,000 rows</button>
            </div>
            <div class="calc-results">
              <div><div class="calc-stat-lbl">Estimated Run Cost</div><div class="calc-stat-val" data-out-total>${per1k(b)}</div></div>
              <div><div class="calc-stat-lbl">Effective Rate / 1k</div><div class="calc-stat-val" data-out-per1k>${per1k(b)}</div></div>
              <div><div class="calc-stat-lbl">$5 Free Credit Covers</div><div class="calc-stat-val" data-out-free>${freeRows(b)}</div></div>
              <div><div class="calc-stat-lbl">Start Fee</div><div class="calc-stat-val">$0.00</div></div>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>PPE Event</th>
                  <th class="num">Free / Starter</th>
                  <th class="num">Bronze (−10%)</th>
                  <th class="num">Silver (−20%)</th>
                  <th class="num">Gold (−30%)</th>
                  <th class="num">Start Fee</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>${esc(a.ppeEvent)}</code></td>
                  <td class="num"><div>${per1k(b)} / 1k</div><div style="font-size:11.5px;color:var(--muted);">${money(b, 4)}/row</div></td>
                  <td class="num"><div>${per1k(b * 0.9)} / 1k</div><div style="font-size:11.5px;color:var(--muted);">${money(b * 0.9, 4)}/row</div></td>
                  <td class="num"><div>${per1k(b * 0.8)} / 1k</div><div style="font-size:11.5px;color:var(--muted);">${money(b * 0.8, 4)}/row</div></td>
                  <td class="num"><div>${per1k(b * 0.7)} / 1k</div><div style="font-size:11.5px;color:var(--muted);">${money(b * 0.7, 4)}/row</div></td>
                  <td class="num">$0.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="examples" class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Sample Input &amp; Output JSON</h2>
              <p class="card-sub">Single-call request and structured record returned to your dataset.</p>
            </div>
          </div>
          <div class="two-col">
            <div class="code-box" style="margin-top:0;">
              <div class="code-box-head"><span>Input JSON</span><button class="copy-btn" type="button" data-copy-target="in-json">Copy</button></div>
              <pre id="in-json">${highlightJson(a.sampleInput)}</pre>
            </div>
            <div class="code-box" style="margin-top:0;">
              <div class="code-box-head"><span>Output JSON</span><button class="copy-btn" type="button" data-copy-target="out-json">Copy</button></div>
              <pre id="out-json">${highlightJson(a.sampleOutput)}</pre>
            </div>
          </div>
        </section>

        <section id="integrate" class="card" data-tab-group data-playground data-slug="${esc(a.slug)}" data-mcp-tool="${esc(a.mcpTool || "run_metricgrid_actor")}">
          <div class="card-head">
            <div>
              <h2 class="card-title">Interactive Request Builder (REST, Node, Python, MCP, Clay)</h2>
              <p class="card-sub">Edit the JSON payload below and every code snippet updates in real time.</p>
            </div>
            <div class="seg-tabs">
              <button class="stab active" type="button" data-tab="curl">cURL</button>
              <button class="stab" type="button" data-tab="node">Node.js</button>
              <button class="stab" type="button" data-tab="py">Python</button>
              <button class="stab" type="button" data-tab="mcp">MCP</button>
              <button class="stab" type="button" data-tab="clay">Clay &amp; n8n</button>
            </div>
          </div>
          <div class="playground-bar">
            <div class="playground-head">
              <span class="playground-label">Live Input JSON Payload</span>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="playground-status" data-pg-status>Valid JSON · snippets synced</span>
                <button class="copy-btn" type="button" data-pg-reset>Reset</button>
              </div>
            </div>
            <textarea class="json-editor" data-pg-input spellcheck="false" aria-label="Edit Actor input JSON">${esc(JSON.stringify(a.sampleInput, null, 2))}</textarea>
          </div>
          <div class="tab-panel active" data-panel="curl">
            <div class="code-box" style="margin-top:0;">
              <div class="code-box-head"><span>Apify Sync Run Endpoint (cURL)</span><button class="copy-btn" type="button" data-copy-target="snip-curl">Copy</button></div>
              <pre id="snip-curl">${esc(curlSnippet)}</pre>
            </div>
          </div>
          <div class="tab-panel" data-panel="node">
            <div class="code-box" style="margin-top:0;">
              <div class="code-box-head"><span>Node.js 18+ (fetch)</span><button class="copy-btn" type="button" data-copy-target="snip-node">Copy</button></div>
              <pre id="snip-node">${esc(nodeSnippet)}</pre>
            </div>
          </div>
          <div class="tab-panel" data-panel="py">
            <div class="code-box" style="margin-top:0;">
              <div class="code-box-head"><span>Python (requests)</span><button class="copy-btn" type="button" data-copy-target="snip-py">Copy</button></div>
              <pre id="snip-py">${esc(pySnippet)}</pre>
            </div>
          </div>
          <div class="tab-panel" data-panel="mcp">
            <div class="code-box" style="margin-top:0;">
              <div class="code-box-head"><span>@metricgrid/mcp-server Tool Call</span><button class="copy-btn" type="button" data-copy-target="snip-mcp">Copy</button></div>
              <pre id="snip-mcp">${esc(mcpSnippet)}</pre>
            </div>
          </div>
          <div class="tab-panel" data-panel="clay">
            <div class="code-box" style="margin-top:0;">
              <div class="code-box-head"><span>Clay HTTP Enrichment / n8n HTTP Request</span><button class="copy-btn" type="button" data-copy-target="snip-clay">Copy</button></div>
              <pre id="snip-clay">${esc(claySnippet)}</pre>
            </div>
          </div>
        </section>

        <section id="schema" class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Input Schema (${props.length} Fields)</h2>
              <p class="card-sub">Auto-synced from <code>.actor/input_schema.json</code>.</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Type</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>${schemaRows}</tbody>
            </table>
          </div>
        </section>

        <section id="faq" class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Frequently Asked Questions</h2>
            </div>
          </div>
          <div>${faqHtml}</div>
        </section>
      </div>
    </div>
  </main>
</div>
${scriptsHtml(2)}
</body>
</html>`;

  fs.writeFileSync(path.join(actorDir, 'index.html'), html);
}

// ── Build llms.txt, llms-full.txt & sitemap.xml ─────────────────────────────
function buildDiscovery() {
  const llmsTxt = `# MetricGrid — Public-Record B2B Data Apify Actors & MCP Server

> Production Pay-Per-Event Apify Actors and an open-source MCP server (@metricgrid/mcp-server) returning normalized, multi-source B2B intelligence from official US, UK, and EU government registries with $0 start fee and zero user API keys required.

## Core Links
- Catalog & Pricing: ${baseUrl}/
- Full Machine-Readable Reference: ${baseUrl}/llms-full.txt
- Structured JSON Catalog: ${baseUrl}/catalog.json
- OpenAPI 3.1 Spec: ${baseUrl}/openapi.json
- Apify Store Profile: ${apifyProfileUrl}
- MCP Server (npm): ${npmMcpUrl}

## Live v0.2 Actors
${actors.filter((a) => a.status === 'live').map((a) => `- [${a.name}](${baseUrl}/actors/${a.slug}/): ${a.tagline} (${per1k(a.pricePerRecord)}/1k, $0 start fee)`).join('\n')}

## Launching Jan 22, 2027 (Built & Tested)
${actors.filter(isSoon).map((a) => `- [${a.name}](${baseUrl}/actors/${a.slug}/): ${a.tagline} (${per1k(a.pricePerRecord)}/1k, $0 start fee)`).join('\n')}
${pausedActors.length ? `
## Paused (being rebuilt, not available)
${pausedActors.map((a) => `- [${a.name}](${baseUrl}/actors/${a.slug}/): Paused — being rebuilt. Not available on the Apify Store; MCP tool paused.`).join('\n')}
` : ''}
## Technical Guides
${guides.map((g) => `- [${g.title}](${baseUrl}/${g.href})`).join('\n')}
`;

  const llmsFull = `# MetricGrid — Complete Machine-Readable Actor Reference (Updated ${updated})\n\n` +
    actors.map((a) => `## ${a.name} (\`metricgrid/${a.slug}\`)
- URL: ${baseUrl}/actors/${a.slug}/
- Apify Store: ${a.apifyUrl || `${apifyProfileUrl}/${a.slug}`}
- Status: ${a.status === 'paused' ? 'Paused — being rebuilt (not available; MCP tool paused)' : (a.launchLabel || a.status)}
- Category: ${a.category}
- Pricing: ${money(a.pricePerRecord, 4)}/${a.ppeEvent} (${per1k(a.pricePerRecord)}/1k), $0.00 start fee, $0 unchanged deltaMode
- Official Sources: ${a.sources.join(', ')}
- API Keys Needed: ${a.apiKeyRequired}
- Summary: ${a.summary}
- Sample Input: \`${JSON.stringify(a.sampleInput)}\`
- Sample Output: \`${JSON.stringify(a.sampleOutput)}\`
`).join('\n');

  const urls = [
    `${baseUrl}/`,
    ...offeredActors.map((a) => `${baseUrl}/actors/${a.slug}/`),
    ...guides.map((g) => `${baseUrl}/${g.href}`),
  ];
  // Per-page dates that differ from the catalog-wide updatedAt.
  const lastmodOverrides = {
    [`${baseUrl}/guides/eu-uk-tenders-guide.html`]: '2026-12-25',
  };
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc><lastmod>${lastmodOverrides[u] || updated}</lastmod></url>`).join('\n') +
    `\n</urlset>\n`;

  fs.writeFileSync(path.join(root, 'llms.txt'), llmsTxt);
  fs.writeFileSync(path.join(root, 'llms-full.txt'), llmsFull);
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap);
  const machineCatalog = {
    name: "MetricGrid",
    siteUrl: baseUrl,
    updatedAt: updated,
    apifyProfileUrl,
    githubOrgUrl,
    mcpPackage: catalog.mcpPackage,
    mcpVersion: catalog.mcpVersion,
    mcpRegistryName: "io.github.metricgrid/metricgrid-mcp",
    actorCount: offeredActors.length,
    pausedCount,
    liveCount,
    actors: actors.map((a) => {
      const sc = (schemas.actors && schemas.actors[a.slug]) || schemas[a.slug] || {};
      return {
        slug: a.slug,
        actorId: "metricgrid/" + a.slug,
        name: a.name,
        shortName: a.shortName,
        status: a.status,
        launchLabel: a.launchLabel || a.status,
        category: a.category,
        tagline: a.tagline,
        summary: a.summary,
        url: baseUrl + "/actors/" + a.slug + "/",
        apifyUrl: a.apifyUrl || (apifyProfileUrl + "/" + a.slug),
        syncEndpoint: "https://api.apify.com/v2/acts/metricgrid~" + a.slug + "/run-sync-get-dataset-items",
        mcpTool: a.status === 'paused' ? null : (a.mcpTool || null),
        pricing: {
          model: "pay-per-event",
          event: a.ppeEvent,
          startFeeUsd: 0,
          perRecordUsd: a.pricePerRecord,
          per1kUsd: Number((a.pricePerRecord * 1000).toFixed(2)),
          deltaUnchangedUsd: 0
        },
        apiKeyRequired: a.apiKeyRequired,
        sources: a.sources,
        sampleInput: a.sampleInput,
        sampleOutput: a.sampleOutput,
        inputProperties: sc.inputProperties || sc.properties || {}
      };
    })
  };

  const openapiPaths = {};
  for (const a of offeredActors) {
    openapiPaths["/v2/acts/metricgrid~" + a.slug + "/run-sync-get-dataset-items"] = {
      post: {
        operationId: "run_" + a.slug.replace(/-/g, "_"),
        summary: a.name,
        description: a.summary,
        tags: [a.category],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", example: a.sampleInput }
            }
          }
        },
        responses: {
          "201": {
            description: "Normalized dataset rows returned synchronously",
            content: {
              "application/json": {
                schema: { type: "array", items: { type: "object", example: a.sampleOutput } }
              }
            }
          }
        }
      }
    };
  }
  const openapiSpec = {
    openapi: "3.1.0",
    info: {
      title: "MetricGrid Public-Record B2B Data API (via Apify)",
      version: catalog.mcpVersion,
      description: "Synchronous HTTP endpoints for MetricGrid Pay-Per-Event Apify Actors. $0.00 start fee and zero government API keys required.",
      contact: { name: "MetricGrid", url: baseUrl }
    },
    servers: [{ url: "https://api.apify.com", description: "Apify Cloud API" }],
    security: [{ apifyToken: [] }],
    components: {
      securitySchemes: {
        apifyToken: { type: "apiKey", in: "query", name: "token", description: "Apify personal API token" }
      }
    },
    paths: openapiPaths
  };

  fs.writeFileSync(path.join(root, "catalog.json"), JSON.stringify(machineCatalog, null, 2) + "\n");
  fs.writeFileSync(path.join(root, "openapi.json"), JSON.stringify(openapiSpec, null, 2) + "\n");

}

buildHome();
for (const a of actors) buildActorPage(a);
buildDiscovery();
console.log('Rebuilt clean product UI: index.html + 10 actor pages + llms.txt + llms-full.txt + sitemap.xml');
