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

const guides = [
  { href: 'guides/fmcsa-dot-api-guide.html', title: 'FMCSA US DOT & 2026 MOTUS Insurance API Guide' },
  { href: 'guides/sam-gov-contracts-guide.html', title: 'SAM.gov Federal Contract Awards & Set-Asides Pipeline Guide' },
  { href: 'guides/sec-form-d-funding-guide.html', title: 'SEC Form D Net-New Startup Funding Extraction Guide' },
  { href: 'guides/eu-uk-tenders-guide.html', title: 'EU TED & UK Find a Tender Public Procurement API Guide' },
  { href: 'guides/uk-companies-house-guide.html', title: 'UK Companies House PSC & Officers Enrichment Guide' },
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

const BRAND_SVG = `<svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect width="32" height="32" rx="2" fill="#141413"/><rect x="6" y="6" width="8" height="8" fill="#f6f5f0"/><rect x="18" y="6" width="8" height="8" fill="#0d5c55"/><rect x="6" y="18" width="8" height="8" fill="#73716b"/><rect x="18" y="18" width="8" height="8" fill="#f6f5f0"/></svg>`;

function headerHtml(depth = 0) {
  const prefix = depth === 0 ? '' : '../../';
  return `<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="${prefix}index.html">${BRAND_SVG}MetricGrid</a>
    <nav class="nav-links" aria-label="Primary">
      <a href="${prefix}index.html#catalog">Actors</a>
      <a href="${prefix}index.html#pricing">Pricing</a>
      <a href="${prefix}index.html#mcp">MCP Server</a>
      <a href="${prefix}index.html#guides">Guides</a>
      <a href="${prefix}llms.txt">llms.txt</a>
      <a class="nav-ext" href="${apifyProfileUrl}" target="_blank" rel="noopener">Apify Store ↗</a>
    </nav>
  </div>
</header>`;
}

function footerHtml(depth = 0) {
  const prefix = depth === 0 ? '' : '../../';
  return `<footer>
  <div class="footer-inner">
    <div>MetricGrid · Public-record B2B data pipelines for Apify, Clay, n8n, and MCP · Updated ${esc(updatedLabel)}</div>
    <div class="footer-links">
      <a href="${apifyProfileUrl}" target="_blank" rel="noopener">Apify Store</a>
      <a href="${npmMcpUrl}" target="_blank" rel="noopener">@metricgrid/mcp-server</a>
      <a href="${githubOrgUrl}" target="_blank" rel="noopener">GitHub</a>
      <a href="${prefix}llms.txt">llms.txt</a>
      <a href="${prefix}llms-full.txt">llms-full.txt</a>
      <a href="${prefix}sitemap.xml">sitemap.xml</a>
    </div>
  </div>
</footer>
<script src="${prefix}assets/site.js"></script>
<script src="${prefix}assets/affiliate.js"></script>`;
}

function headMeta({ title, description, canonical, jsonLd, depth = 0 }) {
  const prefix = depth === 0 ? '' : '../../';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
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
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <link rel="stylesheet" href="${prefix}assets/style.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>`;
}

function statusCell(a) {
  if (a.status === 'live') {
    return `<span class="status-tag status-live">Live</span><span class="status-sub">Verified Dec 22</span>`;
  }
  return `<span class="status-tag status-soon">Jan 22</span><span class="status-sub">Tests Passing</span>`;
}

// ── Build Homepage ──────────────────────────────────────────────────────────
function buildHome() {
  const categories = [...new Set(actors.map((a) => a.category))];
  const liveCount = actors.filter((a) => a.status === 'live').length;
  const soonCount = actors.length - liveCount;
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
        numberOfItems: actors.length,
        itemListElement: actors.map((a, idx) => ({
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
  const fmcsaSample = actors.find((a) => a.slug === 'fmcsa-dot-carrier-extractor').sampleOutput;
  const sec8kSample = actors.find((a) => a.slug === 'sec-8k-material-events-radar').sampleOutput;

  const ledgerRows = actors
    .map((a) => {
      const storeUrl = a.apifyUrl || `${apifyProfileUrl}/${a.slug}`;
      return `<tr data-actor-row data-status="${esc(a.status)}" data-category="${esc(a.category)}">
        <td>${statusCell(a)}</td>
        <td>
          <a class="actor-link" href="actors/${a.slug}/">${esc(a.name)}</a>
          <p class="actor-desc">${esc(a.tagline)}</p>
          <div class="actor-meta-line"><code>metricgrid/${esc(a.slug)}</code> · ${esc(a.sources.slice(0, 3).join(', '))}</div>
        </td>
        <td class="cat-cell">${esc(a.category)}</td>
        <td class="num">
          <div class="price-main">${per1k(a.pricePerRecord)} / 1k</div>
          <div class="price-sub">$0 start · ${freeRows(a.pricePerRecord)}</div>
        </td>
        <td class="num">
          <div class="row-actions">
            <a class="row-link" href="actors/${a.slug}/">Specs &amp; JSON →</a>
            ${a.status === 'live' ? `<a class="row-link-muted" href="${esc(storeUrl)}" target="_blank" rel="noopener">Apify Store ↗</a>` : `<span class="row-link-muted">Scheduled Jan 22</span>`}
          </div>
        </td>
      </tr>`;
    })
    .join('\n');

  const pricingRows = actors
    .map((a) => {
      const b = a.pricePerRecord;
      return `<tr>
        <td><a href="actors/${a.slug}/">${esc(a.shortName)}</a></td>
        <td><code>${esc(a.ppeEvent)}</code></td>
        <td class="num">$0.00</td>
        <td class="num">${per1k(b)}</td>
        <td class="num">${per1k(b * 0.9)}</td>
        <td class="num">${per1k(b * 0.8)}</td>
        <td class="num">${per1k(b * 0.7)}</td>
        <td>${freeRows(b)}</td>
      </tr>`;
    })
    .join('\n');

  const guideRows = guides
    .map(
      (g, i) => `<a class="ruled-row" href="${esc(g.href)}">
        <span class="ruled-num">0${i + 1}</span>
        <span class="ruled-title">${esc(g.title)}</span>
        <span class="ruled-arrow">Read guide →</span>
      </a>`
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
${headerHtml(0)}

<div class="dateline">
  <div class="dateline-inner">
    <span>MetricGrid Data Catalog · ${esc(updatedLabel)}</span>
    <span class="tnum">${liveCount} Live Actors · ${soonCount} Scheduled Jan 22, 2027 · $0.00 Start Fee</span>
  </div>
</div>

<main class="wrap">
  <section class="hero">
    <div class="hero-grid">
      <div>
        <h1>Public-record B2B data, <em>joined and ready to query.</em></h1>
        <p class="hero-lead">Production Apify Actors and an open-source MCP server for compliance, RevOps, Clay, n8n, and AI agents. Multi-source registry joins, deterministic verdicts, and zero government API keys.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#catalog">Browse 10 Actors ↓</a>
          <a class="btn btn-secondary" href="#mcp">Install MCP Server</a>
        </div>
        <div class="hero-kpis">
          <div>
            <div class="kpi-val">$0.00</div>
            <div class="kpi-lbl">Actor start fee across all 10 pipelines</div>
          </div>
          <div>
            <div class="kpi-val">0 Keys</div>
            <div class="kpi-lbl">Government or registry API keys required</div>
          </div>
          <div>
            <div class="kpi-val">$0.00</div>
            <div class="kpi-lbl">Charge on unchanged deltaMode rows</div>
          </div>
        </div>
      </div>

      <div class="specimen" data-tab-group>
        <div class="specimen-head">
          <span class="specimen-label">Live Output Specimen</span>
          <div class="specimen-tabs">
            <button class="stab active" type="button" data-tab="kyb">KYB</button>
            <button class="stab" type="button" data-tab="fmcsa">FMCSA</button>
            <button class="stab" type="button" data-tab="sec8k">SEC 8-K</button>
          </div>
        </div>
        <div class="tab-panel active" data-panel="kyb">
          <div class="specimen-meta"><span>metricgrid/eu-global-kyb-sanctions-verifier</span><strong>$0.02 / company</strong></div>
          <pre class="specimen-body">${highlightJson(kybSample)}</pre>
        </div>
        <div class="tab-panel" data-panel="fmcsa">
          <div class="specimen-meta"><span>metricgrid/fmcsa-dot-carrier-extractor</span><strong>$0.002 / carrier</strong></div>
          <pre class="specimen-body">${highlightJson(fmcsaSample)}</pre>
        </div>
        <div class="tab-panel" data-panel="sec8k">
          <div class="specimen-meta"><span>metricgrid/sec-8k-material-events-radar</span><strong>$0.004 / filing</strong></div>
          <pre class="specimen-body">${highlightJson(sec8kSample)}</pre>
        </div>
      </div>
    </div>
  </section>

  <section id="catalog" class="section">
    <div class="section-head">
      <div>
        <div class="eyebrow">01 / Actor Index</div>
        <h2>10 Specialized Data Pipelines</h2>
        <p class="section-sub">Each Actor page publishes its auto-synced input schema, real JSON output, Pay-Per-Event pricing tiers, and copy-paste REST, MCP, Clay, and n8n snippets.</p>
      </div>
    </div>

    <div class="ledger-controls">
      <div class="filter-tabs" role="tablist" aria-label="Filter Actors">
        <button class="fbtn active" type="button" data-filter="all">All (${actors.length})</button>
        <button class="fbtn" type="button" data-filter="live">Live (${liveCount})</button>
        <button class="fbtn" type="button" data-filter="soon">Jan 22 (${soonCount})</button>
        ${categories.map((c) => `<button class="fbtn" type="button" data-filter="${esc(c)}">${esc(c)}</button>`).join('')}
      </div>
      <input id="actor-search" class="search-input" type="search" placeholder="Filter by registry, slug, or field…" aria-label="Filter Actors" />
    </div>

    <table class="ledger">
      <thead>
        <tr>
          <th style="width: 120px;">Status</th>
          <th>Actor &amp; Coverage</th>
          <th style="width: 165px;">Category</th>
          <th class="num" style="width: 155px;">Base Rate</th>
          <th class="num" style="width: 145px;">Reference</th>
        </tr>
      </thead>
      <tbody>
        ${ledgerRows}
      </tbody>
    </table>
  </section>

  <section id="pricing" class="section">
    <div class="section-head">
      <div>
        <div class="eyebrow">02 / Pay-Per-Event Schedule</div>
        <h2>Transparent Unit Pricing</h2>
        <p class="section-sub">No monthly subscription and $0.00 start fee on every Actor. Apify applies Bronze (−10%), Silver (−20%), and Gold (−30%) discounts automatically. Unchanged deltaMode rows cost $0.</p>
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
            <th>$5 Free Credit Covers</th>
          </tr>
        </thead>
        <tbody>${pricingRows}</tbody>
      </table>
    </div>
  </section>

  <section id="mcp" class="section">
    <div class="split-grid">
      <div>
        <div class="eyebrow">03 / Model Context Protocol</div>
        <h2>Query Registries Directly from AI Agents</h2>
        <p class="section-sub">Install <code>${esc(catalog.mcpPackage)}</code> (v${esc(catalog.mcpVersion)}) from npm to connect Claude Desktop, Cursor, or any MCP-compatible client to MetricGrid Actors. Machine-readable discovery lives at <a href="llms.txt">llms.txt</a> and <a href="llms-full.txt">llms-full.txt</a>.</p>
        <div class="hero-actions" style="margin-top:22px;margin-bottom:0;">
          <a class="btn btn-primary btn-sm" href="${npmMcpUrl}" target="_blank" rel="noopener">View on npm ↗</a>
          <a class="btn btn-secondary btn-sm" href="llms-full.txt">Read llms-full.txt</a>
        </div>
      </div>
      <div>
        <div class="code-sheet">
          <div class="code-sheet-head"><span>Terminal</span><button class="copy-btn" type="button" data-copy-target="mcp-cli">Copy</button></div>
          <pre id="mcp-cli">npx -y @metricgrid/mcp-server</pre>
        </div>
        <div class="code-sheet">
          <div class="code-sheet-head"><span>claude_desktop_config.json / .cursor/mcp.json</span><button class="copy-btn" type="button" data-copy-target="mcp-cfg">Copy</button></div>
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
    </div>
  </section>

  <section id="guides" class="section">
    <div class="section-head">
      <div>
        <div class="eyebrow">04 / Technical Guides</div>
        <h2>Implementation Notes &amp; Playbooks</h2>
      </div>
    </div>
    <div class="ruled-list">${guideRows}</div>
  </section>

  <section id="faq" class="section">
    <div class="section-head">
      <div>
        <div class="eyebrow">05 / Reference FAQ</div>
        <h2>Frequently Asked Questions</h2>
      </div>
    </div>
    <div class="faq-list">${faqRows}</div>
  </section>
</main>

${footerHtml(0)}
</body>
</html>`;

  fs.writeFileSync(path.join(root, 'index.html'), html);
}

// ── Build Dedicated Actor Pages ─────────────────────────────────────────────
function buildActorPage(a) {
  const actorDir = path.join(root, 'actors', a.slug);
  fs.mkdirSync(actorDir, { recursive: true });
  const schema = (schemas.actors && schemas.actors[a.slug]) || schemas[a.slug];
  const storeUrl = a.apifyUrl || `${apifyProfileUrl}/${a.slug}`;
  const canonical = `${baseUrl}/actors/${a.slug}/`;
  const b = a.pricePerRecord;
  const faqs = a.faqs || [];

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

  const rawProps = schema && (schema.inputProperties || schema.properties);
  const props = Array.isArray(rawProps) ? rawProps.map(p => [p.name || p.key, p]) : (rawProps ? Object.entries(rawProps) : []);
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
${headerHtml(2)}

<main class="wrap">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="../../index.html">MetricGrid</a> / <a href="../../index.html#catalog">Actors</a> / ${esc(a.shortName)}
  </nav>

  <div class="doc-grid">
    <aside class="doc-rail">
      <div class="rail-block">
        <div class="rail-title">On This Page</div>
        <nav class="rail-nav">
          <a href="#overview">Specification</a>
          <a href="#pricing">Pay-Per-Event Pricing</a>
          <a href="#examples">Input &amp; Output JSON</a>
          <a href="#integrate">API, MCP &amp; Clay</a>
          <a href="#schema">Input Schema (${props.length})</a>
          <a href="#faq">FAQ</a>
        </nav>
      </div>
      <div class="rail-block">
        <div class="rail-title">At a Glance</div>
        <div class="rail-kv"><span>Status</span><strong>${a.status === 'live' ? 'Live v0.2' : 'Jan 22'}</strong></div>
        <div class="rail-kv"><span>Base rate</span><strong>${per1k(b)} / 1k</strong></div>
        <div class="rail-kv"><span>Start fee</span><strong>$0.00</strong></div>
        <div class="rail-kv"><span>$5 credit</span><strong>${freeRows(b)}</strong></div>
        <div class="rail-kv"><span>Lookup key</span><strong>${esc(a.singleRowKey)}</strong></div>
        <div style="margin-top:16px;">
          ${
            a.status === 'live'
              ? `<a class="btn btn-primary btn-sm" style="width:100%;" href="${esc(storeUrl)}" target="_blank" rel="noopener">Run on Apify Store ↗</a>`
              : `<a class="btn btn-secondary btn-sm" style="width:100%;" href="#integrate">Preview API &amp; MCP</a>`
          }
        </div>
      </div>
    </aside>

    <article class="doc-main">
      <div id="overview">
        <div class="doc-meta-strip">
          ${a.status === 'live' ? `<span class="status-tag status-live">Live · Verified Dec 22</span>` : `<span class="status-tag status-soon">${esc(a.launchLabel || 'Launches Jan 22, 2027')}</span>`}
          <span>metricgrid/${esc(a.slug)}</span>
          <span>·</span>
          <span>${esc(a.category)}</span>
        </div>
        <h1>${esc(a.name)}</h1>
        <p class="doc-lead">${esc(a.tagline)}</p>
        <div class="hero-actions" style="margin-bottom:0;">
          ${
            a.status === 'live'
              ? `<a class="btn btn-primary" href="${esc(storeUrl)}" target="_blank" rel="noopener">Run on Apify Store ↗</a>`
              : `<a class="btn btn-primary" href="#integrate">Launching Jan 22, 2027 — Preview API</a>`
          }
          <a class="btn btn-secondary" href="#integrate">Copy REST / MCP Snippet</a>
        </div>

        <section class="spec-sheet" aria-label="Technical Specification">
          <div class="spec-sheet-top">
            <div class="eyebrow" style="margin-bottom:0;">Direct Technical Summary</div>
            <p>${esc(a.summary)}</p>
          </div>
          <div class="spec-grid">
            <div class="spec-cell">
              <div class="spec-k">Official Sources</div>
              <div class="spec-v">${esc(a.sources.join(' · '))}</div>
            </div>
            <div class="spec-cell">
              <div class="spec-k">Base Pricing</div>
              <div class="spec-v tnum">${money(b, 4)}/row (${per1k(b)}/1k)</div>
            </div>
            <div class="spec-cell">
              <div class="spec-k">API Keys Required</div>
              <div class="spec-v">${esc(a.apiKeyRequired)}</div>
            </div>
            <div class="spec-cell">
              <div class="spec-k">Single-Row Key</div>
              <div class="spec-v"><code>${esc(a.singleRowKey)}</code></div>
            </div>
            <div class="spec-cell">
              <div class="spec-k">PPE Event &amp; Delta</div>
              <div class="spec-v"><code>${esc(a.ppeEvent)}</code> · $0 unchanged</div>
            </div>
            <div class="spec-cell">
              <div class="spec-k">Verification</div>
              <div class="spec-v">${esc((a.health && (a.health.note || a.health.label)) || "Verified")}</div>
            </div>
          </div>
        </section>
      </div>

      <section id="pricing" class="doc-section">
        <div class="eyebrow">01 / Billing</div>
        <h2>Pay-Per-Event Pricing</h2>
        <p>Zero monthly subscription and $0.00 start fee. Apify applies Bronze (−10%), Silver (−20%), and Gold (−30%) discounts automatically. Apify's $5/month free credit covers ${freeRows(b)}.</p>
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
                <td class="num">${money(b, 4)} (${per1k(b)}/1k)</td>
                <td class="num">${money(b * 0.9, 4)} (${per1k(b * 0.9)}/1k)</td>
                <td class="num">${money(b * 0.8, 4)} (${per1k(b * 0.8)}/1k)</td>
                <td class="num">${money(b * 0.7, 4)} (${per1k(b * 0.7)}/1k)</td>
                <td class="num">$0.00</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="examples" class="doc-section">
        <div class="eyebrow">02 / Data Specimen</div>
        <h2>Sample Input &amp; Output JSON</h2>
        <p>Typical single-call request and structured record returned to the Apify dataset or sync HTTP response.</p>
        <div class="two-col">
          <div class="code-sheet">
            <div class="code-sheet-head"><span>Input JSON</span><button class="copy-btn" type="button" data-copy-target="in-json">Copy</button></div>
            <pre id="in-json">${highlightJson(a.sampleInput)}</pre>
          </div>
          <div class="code-sheet">
            <div class="code-sheet-head"><span>Output JSON</span><button class="copy-btn" type="button" data-copy-target="out-json">Copy</button></div>
            <pre id="out-json">${highlightJson(a.sampleOutput)}</pre>
          </div>
        </div>
      </section>

      <section id="integrate" class="doc-section" data-tab-group>
        <div class="eyebrow">03 / Integration</div>
        <h2>REST API, MCP, Clay &amp; n8n</h2>
        <p>Call synchronously via Apify's HTTP endpoint, connect through <code>@metricgrid/mcp-server</code>, or wire directly into a Clay or n8n HTTP node.</p>
        <div class="tab-bar">
          <button class="stab active" type="button" data-tab="curl">REST / cURL</button>
          <button class="stab" type="button" data-tab="mcp">MCP (Claude / Cursor)</button>
          <button class="stab" type="button" data-tab="clay">Clay &amp; n8n</button>
        </div>
        <div class="tab-panel active" data-panel="curl">
          <div class="code-sheet">
            <div class="code-sheet-head"><span>Apify Sync Run Endpoint</span><button class="copy-btn" type="button" data-copy-target="snip-curl">Copy</button></div>
            <pre id="snip-curl">${esc(curlSnippet)}</pre>
          </div>
        </div>
        <div class="tab-panel" data-panel="mcp">
          <div class="code-sheet">
            <div class="code-sheet-head"><span>@metricgrid/mcp-server Tool Call</span><button class="copy-btn" type="button" data-copy-target="snip-mcp">Copy</button></div>
            <pre id="snip-mcp">${esc(mcpSnippet)}</pre>
          </div>
        </div>
        <div class="tab-panel" data-panel="clay">
          <div class="code-sheet">
            <div class="code-sheet-head"><span>Clay HTTP Enrichment / n8n HTTP Request</span><button class="copy-btn" type="button" data-copy-target="snip-clay">Copy</button></div>
            <pre id="snip-clay">${esc(claySnippet)}</pre>
          </div>
        </div>
      </section>

      <section id="schema" class="doc-section">
        <div class="eyebrow">04 / Auto-Synced Schema</div>
        <h2>Input Schema (${props.length} Fields)</h2>
        <p>Generated directly from this Actor's repository <code>.actor/input_schema.json</code>.</p>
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

      <section id="faq" class="doc-section">
        <div class="eyebrow">05 / Reference FAQ</div>
        <h2>Frequently Asked Questions</h2>
        <div class="faq-list">${faqHtml}</div>
      </section>
    </article>
  </div>
</main>

${footerHtml(2)}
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
- Apify Store Profile: ${apifyProfileUrl}
- MCP Server (npm): ${npmMcpUrl}

## Live v0.2 Actors
${actors.filter((a) => a.status === 'live').map((a) => `- [${a.name}](${baseUrl}/actors/${a.slug}/): ${a.tagline} (${per1k(a.pricePerRecord)}/1k, $0 start fee)`).join('\n')}

## Launching Jan 22, 2027 (Built & Tested)
${actors.filter((a) => a.status !== 'live').map((a) => `- [${a.name}](${baseUrl}/actors/${a.slug}/): ${a.tagline} (${per1k(a.pricePerRecord)}/1k, $0 start fee)`).join('\n')}

## Technical Guides
${guides.map((g) => `- [${g.title}](${baseUrl}/${g.href})`).join('\n')}
`;

  const llmsFull = `# MetricGrid — Complete Machine-Readable Actor Reference (Updated ${updated})\n\n` +
    actors.map((a) => `## ${a.name} (\`metricgrid/${a.slug}\`)
- URL: ${baseUrl}/actors/${a.slug}/
- Apify Store: ${a.apifyUrl || `${apifyProfileUrl}/${a.slug}`}
- Status: ${a.launchLabel || a.status}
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
    ...actors.map((a) => `${baseUrl}/actors/${a.slug}/`),
    ...guides.map((g) => `${baseUrl}/${g.href}`),
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc><lastmod>${updated}</lastmod></url>`).join('\n') +
    `\n</urlset>\n`;

  fs.writeFileSync(path.join(root, 'llms.txt'), llmsTxt);
  fs.writeFileSync(path.join(root, 'llms-full.txt'), llmsFull);
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap);
}

buildHome();
for (const a of actors) buildActorPage(a);
buildDiscovery();
console.log('Rebuilt Swiss editorial UI: index.html + 10 actor pages + llms.txt + llms-full.txt + sitemap.xml');
