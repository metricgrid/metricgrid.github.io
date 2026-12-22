import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "data/actors-catalog.json"), "utf8"));
const schemas = JSON.parse(fs.readFileSync(path.join(ROOT, "data/schemas-snapshot.json"), "utf8"));

const SITE_URL = catalog.siteUrl.replace(/\/$/, "");
const GUIDES = [
  {
    href: "guides/fmcsa-motus-migration-2026.html",
    title: "2026 FMCSA MOTUS Migration Guide",
    desc: "Replacing legacy SAFER scrapers with live MOTUS insurance renewals, carrier authority, and OOS orders.",
  },
  {
    href: "guides/sec-form-d-startup-filtering.html",
    title: "Filtering SEC Form D Filings",
    desc: "Separating operating startups from pooled funds/REITs/SPVs and calculating net-new capital on Form D/A.",
  },
  {
    href: "guides/sam-gov-usaspending-incumbents.html",
    title: "SAM.gov + USAspending Incumbents",
    desc: "Matching active federal RFPs to incumbent past awards by NAICS code without a SAM.gov API key.",
  },
  {
    href: "guides/uk-companies-house-gazette-kyb.html",
    title: "UK Companies House + Gazette KYB",
    desc: "Automated UK counterparty health scoring combining Companies House filings with London Gazette insolvency notices.",
  },
  {
    href: "guides/clay-single-row-enrichment.html",
    title: "Clay.com Single-Row Enrichment",
    desc: "Copy-paste HTTP & Apify recipes using flattenForClay: true for USDOT, CIK, UK Company Number, and Notice ID.",
  },
];

const CATEGORY_ICONS = {
  "Compliance & KYB": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
  "Sales & Funding": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
  "Procurement & Grants": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  "Logistics & SaaS": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
};

const BRAND_SVG = `<svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
  <rect width="32" height="32" rx="8" fill="#0d1420" stroke="rgba(45,212,191,0.35)"/>
  <rect x="6" y="6" width="8" height="8" rx="2" fill="#2dd4bf"/>
  <rect x="18" y="6" width="8" height="8" rx="2" fill="#14b8a6" fill-opacity="0.4"/>
  <rect x="6" y="18" width="8" height="8" rx="2" fill="#14b8a6" fill-opacity="0.4"/>
  <rect x="18" y="18" width="8" height="8" rx="2" fill="#2dd4bf"/>
</svg>`;

const FONTS_HTML = `<link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />`;

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function highlightJson(obj) {
  const raw = typeof obj === "string" ? obj : JSON.stringify(obj, null, 2);
  const safe = esc(raw);
  return safe.replace(
    /(&quot;(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\&]|&(?!quot;))*&quot;(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      if (match.startsWith("&quot;")) {
        if (match.endsWith(":")) return `<span class="tok-k">${match}</span>`;
        return `<span class="tok-s">${match}</span>`;
      }
      if (/^(?:true|false|null)$/.test(match)) return `<span class="tok-b">${match}</span>`;
      return `<span class="tok-n">${match}</span>`;
    }
  );
}

function fmtUsd(num) {
  if (num >= 0.01) return `$${num.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}`;
  return `$${num.toFixed(4).replace(/0+$/, "")}`;
}

function fmtPer1k(num) {
  return `$${(num * 1000).toFixed(2)}`;
}

function codeBlock(code, label = "JSON", isJson = false) {
  const rendered = isJson ? highlightJson(code) : esc(code);
  return `<div class="code-wrap">
    <div class="code-bar"><span>${esc(label)}</span><button class="copy-btn" type="button">Copy</button></div>
    <pre><code>${rendered}</code></pre>
  </div>`;
}

function renderHeader(prefix = "") {
  return `<header class="site-header">
    <div class="wrap nav-row">
      <a class="brand" href="${prefix}index.html">${BRAND_SVG}<span>Metric<em>Grid</em></span></a>
      <div class="nav-right">
        <nav>
          <a href="${prefix}index.html#catalog">Actors</a>
          <a href="${prefix}index.html#pricing">Pricing</a>
          <a href="${prefix}index.html#mcp">MCP Server</a>
          <a href="${prefix}index.html#guides">Guides</a>
          <a href="${prefix}llms.txt">llms.txt</a>
        </nav>
        <button class="theme-btn" type="button" data-theme-toggle aria-label="Toggle theme"></button>
      </div>
    </div>
  </header>`;
}

function renderFooter(prefix = "") {
  return `<footer>
    <div class="wrap footer-row">
      <span>MetricGrid · Public-Record B2B Data Pipelines · Updated ${esc(catalog.updatedLabel)}</span>
      <span>
        <a href="https://apify.com/metricgrid">Apify Store</a> ·
        <a href="https://www.npmjs.com/package/@metricgrid/mcp-server">npm MCP Server</a> ·
        <a href="https://github.com/metricgrid/metricgrid-mcp">GitHub</a> ·
        <a href="${prefix}llms.txt">llms.txt</a> ·
        <a href="${prefix}sitemap.xml">sitemap.xml</a>
      </span>
    </div>
  </footer>
  <script src="${prefix}assets/affiliate.js"></script>
  <script src="${prefix}assets/site.js"></script>`;
}

function renderActorPage(actor) {
  const schema = schemas.actors[actor.slug] || { inputProperties: [], version: "0.2" };
  const canonical = `${SITE_URL}/actors/${actor.slug}/`;
  const isLive = actor.status === "live";
  const badgeClass = isLive ? "badge-ok" : "badge-soon";
  const bronze = actor.pricePerRecord * 0.9;
  const silver = actor.pricePerRecord * 0.8;
  const gold = actor.pricePerRecord * 0.7;
  const freeCreditRecords = Math.floor(5 / actor.pricePerRecord).toLocaleString("en-US");

  const exampleInput = actor.sampleInput || schema.exampleRunInput || {};
  const curlSnippet = `curl -X POST "https://api.apify.com/v2/acts/metricgrid~${actor.slug}/run-sync-get-dataset-items?token=YOUR_APIFY_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(exampleInput)}'`;

  const mcpSnippet = JSON.stringify(
    {
      mcpServers: {
        metricgrid: {
          command: "npx",
          args: ["-y", "@metricgrid/mcp-server"],
          env: { APIFY_TOKEN: "YOUR_APIFY_TOKEN" },
        },
      },
    },
    null,
    2
  );

  const claySnippet = JSON.stringify(
    {
      ...exampleInput,
      flattenForClay: true,
    },
    null,
    2
  );

  const n8nSnippet = JSON.stringify(
    {
      method: "POST",
      url: `https://api.apify.com/v2/acts/metricgrid~${actor.slug}/run-sync-get-dataset-items`,
      qs: { token: "={{$credentials.apifyToken}}" },
      body: exampleInput,
    },
    null,
    2
  );

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "MetricGrid", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: actor.name, item: canonical },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: `MetricGrid ${actor.name}`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Cloud / Apify Platform / MCP",
      softwareVersion: schema.version,
      url: canonical,
      description: actor.summary,
      publisher: { "@type": "Organization", name: "MetricGrid", url: SITE_URL },
      offers: {
        "@type": "Offer",
        price: String(actor.pricePerRecord),
        priceCurrency: "USD",
        description: `${actor.pricePer1k} per 1,000 records (${actor.ppeEvent}), $0 start fee, $0 on unchanged deltaMode rows.`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: actor.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  const inputRows = (schema.inputProperties || [])
    .map((p) => {
      const defVal = p.default !== null ? `<code>${esc(JSON.stringify(p.default))}</code>` : "—";
      const enumNote = p.enum ? ` Options: ${p.enum.map((e) => `<code>${esc(e)}</code>`).join(", ")}.` : "";
      return `<tr>
        <td><code>${esc(p.name)}</code>${p.required ? " *" : ""}</td>
        <td><code>${esc(p.type)}</code></td>
        <td>${defVal}</td>
        <td>${esc(p.description)}${enumNote}</td>
      </tr>`;
    })
    .join("\n");

  const related = catalog.actors
    .filter((a) => a.slug !== actor.slug && (a.category === actor.category || a.status === "live"))
    .slice(0, 3);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(actor.name)} — MetricGrid Apify Actor (${esc(actor.pricePer1k)}/1k)</title>
  <meta name="description" content="${esc(actor.tagline)} Pay-Per-Event at ${esc(actor.pricePer1k)}/1k with $0 start fee and zero government API keys." />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="icon" type="image/svg+xml" href="../../assets/favicon.svg" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(actor.name)} — MetricGrid" />
  <meta property="og:description" content="${esc(actor.tagline)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta name="twitter:card" content="summary" />
  ${FONTS_HTML}
  <link rel="stylesheet" href="../../assets/style.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  ${renderHeader("../../")}
  <main class="wrap">
    <div class="docs-layout">
      <aside class="docs-sidebar">
        <div class="toc-card">
          <div class="toc-title">On this page</div>
          <div class="toc-links">
            <a href="#overview">Overview &amp; Specs</a>
            <a href="#pricing">Pay-Per-Event Pricing</a>
            <a href="#examples">Input &amp; Output JSON</a>
            <a href="#schema">Input Schema (${schema.inputProperties.length})</a>
            <a href="#integrations">API, MCP &amp; Clay</a>
            <a href="#faq">FAQ</a>
          </div>
        </div>
        <div class="toc-card">
          <div class="toc-title">Quick Stats</div>
          <div style="font-size:0.84rem; display:grid; gap:8px;">
            <div><span style="color:var(--muted)">Base rate:</span> <strong class="price-tag">${esc(actor.pricePer1k)} / 1k</strong></div>
            <div><span style="color:var(--muted)">Start fee:</span> <strong class="price-tag">$0.00</strong></div>
            <div><span style="color:var(--muted)">$5 free credit:</span> <strong>~${freeCreditRecords} rows</strong></div>
            <div><span style="color:var(--muted)">Lookup key:</span> <code>${esc(actor.singleRowKey)}</code></div>
          </div>
          <div style="margin-top:14px;">
            ${
              isLive
                ? `<a class="btn btn-primary" style="width:100%; justify-content:center;" href="${esc(actor.apifyUrl)}">Run on Apify &rarr;</a>`
                : `<span class="badge badge-soon" style="width:100%; justify-content:center; padding:8px;">Launches Jan 22</span>`
            }
          </div>
        </div>
      </aside>

      <div class="docs-main">
        <div class="breadcrumb"><a href="../../index.html">MetricGrid</a> / <a href="../../index.html#catalog">Actors</a> / ${esc(actor.shortName)}</div>
        <div class="badge-row">
          <span class="badge ${badgeClass}"><span class="dot ${isLive ? "dot-pulse" : ""}"></span>${esc(actor.health.label)}</span>
          <span class="badge">metricgrid/${esc(actor.slug)}</span>
          <span class="badge">${esc(actor.category)}</span>
        </div>
        <h1 style="font-size:clamp(1.75rem,3vw,2.45rem);">${esc(actor.name)}</h1>
        <p class="lead">${esc(actor.tagline)}</p>

        <div class="cta-row">
          ${
            isLive
              ? `<a class="btn btn-primary" href="${esc(actor.apifyUrl)}">Run on Apify Store &rarr;</a>`
              : `<span class="btn">Launching Jan 22, 2027 on Apify Store</span>`
          }
          <a class="btn" href="#integrations">Copy API / MCP Snippet</a>
          ${actor.relatedGuide ? `<a class="btn" href="../../${esc(actor.relatedGuide.href)}">Technical Guide</a>` : ""}
        </div>

        <section id="overview" class="aeo-box" aria-label="Technical summary">
          <span class="eyebrow" style="margin-bottom:4px;">Direct Technical Summary</span>
          <p style="margin:4px 0 0; color:var(--text);">${esc(actor.summary)}</p>
          <div class="aeo-grid">
            <div class="aeo-kv"><strong>Official Sources</strong>${esc(actor.sources.join(" · "))}</div>
            <div class="aeo-kv"><strong>Base Pricing</strong>${esc(fmtUsd(actor.pricePerRecord))}/row (${esc(actor.pricePer1k)}/1k)</div>
            <div class="aeo-kv"><strong>API Keys Required</strong>${esc(actor.apiKeyRequired)}</div>
            <div class="aeo-kv"><strong>Single-Row Key</strong><code>${esc(actor.singleRowKey)}</code></div>
            <div class="aeo-kv"><strong>PPE Event &amp; Delta</strong><code>${esc(actor.ppeEvent)}</code> · $0 unchanged</div>
            <div class="aeo-kv"><strong>Health Check</strong>${esc(actor.health.note)}</div>
          </div>
        </section>

        <section id="pricing" class="section" style="margin-top:40px;">
          <span class="eyebrow">Transparent Billing</span>
          <h2>Pay-Per-Event Pricing</h2>
          <p>Zero monthly subscription and <strong>$0 start fee</strong>. Automatic Apify tier discounts apply at Bronze (-10%), Silver (-20%), and Gold (-30%). Apify's $5/month free credit covers ~<strong>${freeCreditRecords} records</strong>.</p>
          <div class="table-shell">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>PPE Event</th>
                    <th>Free / Starter</th>
                    <th>Bronze (-10%)</th>
                    <th>Silver (-20%)</th>
                    <th>Gold (-30%)</th>
                    <th>Start Fee</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>${esc(actor.ppeEvent)}</code></td>
                    <td><strong>${esc(fmtUsd(actor.pricePerRecord))}</strong> (${esc(fmtPer1k(actor.pricePerRecord))}/1k)</td>
                    <td>${esc(fmtUsd(bronze))} (${esc(fmtPer1k(bronze))}/1k)</td>
                    <td>${esc(fmtUsd(silver))} (${esc(fmtPer1k(silver))}/1k)</td>
                    <td>${esc(fmtUsd(gold))} (${esc(fmtPer1k(gold))}/1k)</td>
                    <td><strong>$0.00</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="examples" class="section" style="margin-top:48px;">
          <span class="eyebrow">Live Payloads</span>
          <h2>Sample Input &amp; Output JSON</h2>
          <p>Pass <code>flattenForClay: true</code> (where supported) to hoist nested signals to flat top-level columns.</p>
          ${codeBlock(exampleInput, "Input JSON", true)}
          ${codeBlock(actor.sampleOutput, "Output Record JSON", true)}
        </section>

        <section id="schema" class="section" style="margin-top:48px;">
          <span class="eyebrow">Auto-Synced Schema</span>
          <h2>Input Parameters (${schema.inputProperties.length} fields)</h2>
          <p>Synced straight from <code>metricgrid/${esc(actor.slug)}</code>'s <code>.actor/input_schema.json</code> (v${esc(schema.version)}).</p>
          <div class="table-shell">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Type</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  ${inputRows}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="integrations" class="section" style="margin-top:48px;">
          <span class="eyebrow">Copy &amp; Ship</span>
          <h2>REST API, MCP, Clay &amp; n8n Integrations</h2>
          <div data-tab-group>
            <div class="tab-strip">
              <button class="tab-btn active" type="button" data-tab-target="curl">REST API (cURL)</button>
              <button class="tab-btn" type="button" data-tab-target="mcp">MCP Server</button>
              <button class="tab-btn" type="button" data-tab-target="clay">Clay.com</button>
              <button class="tab-btn" type="button" data-tab-target="n8n">n8n HTTP</button>
            </div>
            <div class="tab-panel active" data-tab-panel="curl">${codeBlock(curlSnippet, "Bash · Synchronous Apify API", false)}</div>
            <div class="tab-panel hidden" data-tab-panel="mcp">${codeBlock(mcpSnippet, "Claude / Cursor / Windsurf · @metricgrid/mcp-server", true)}</div>
            <div class="tab-panel hidden" data-tab-panel="clay">${codeBlock(claySnippet, "Clay HTTP Enrichment Body (flattenForClay: true)", true)}</div>
            <div class="tab-panel hidden" data-tab-panel="n8n">${codeBlock(n8nSnippet, "n8n HTTP Request Node Config", true)}</div>
          </div>
          <h3 style="margin-top:24px;">Built For</h3>
          <div class="chip-row" style="margin-top:8px;">
            ${actor.idealBuyers.map((b) => `<span class="chip">${esc(b)}</span>`).join("")}
          </div>
        </section>

        <section id="faq" class="section" style="margin-top:48px;">
          <span class="eyebrow">Answers</span>
          <h2>Frequently Asked Questions</h2>
          <div class="faq-list">
            ${actor.faqs
              .map(
                (f, idx) => `<details class="faq-item"${idx === 0 ? " open" : ""}>
              <summary>${esc(f.q)}</summary>
              <p>${esc(f.a)}</p>
            </details>`
              )
              .join("\n            ")}
          </div>
        </section>

        <section class="section" style="margin-top:48px;">
          <h2>Related Actors</h2>
          <div class="grid-3">
            ${related
              .map(
                (r) => `<article class="card actor-card">
              <div>
                <span class="badge ${r.status === "live" ? "badge-ok" : "badge-soon"}" style="margin-bottom:10px;">${esc(r.launchLabel)}</span>
                <h3><a href="../${esc(r.slug)}/index.html">${esc(r.shortName)}</a></h3>
                <p>${esc(r.tagline)}</p>
              </div>
              <div class="card-footer">
                <span class="price-tag">${esc(r.pricePer1k)} / 1k</span>
                <a href="../${esc(r.slug)}/index.html">Docs &rarr;</a>
              </div>
            </article>`
              )
              .join("\n            ")}
          </div>
        </section>
      </div>
    </div>
  </main>
  ${renderFooter("../../")}
</body>
</html>
`;
}

function renderIndexPage() {
  const liveCount = catalog.actors.filter((a) => a.status === "live").length;
  const soonCount = catalog.actors.length - liveCount;
  const categories = [...new Set(catalog.actors.map((a) => a.category))];

  const heroSamples = [
    {
      id: "kyb",
      tab: "KYB + Sanctions",
      slug: "eu-global-kyb-sanctions-verifier",
      cost: "$0.02 / company · 0 API keys",
      payload: catalog.actors.find((a) => a.slug === "eu-global-kyb-sanctions-verifier").sampleOutput,
    },
    {
      id: "fmcsa",
      tab: "FMCSA MOTUS",
      slug: "fmcsa-dot-carrier-extractor",
      cost: "$0.003 / carrier · Live v0.2",
      payload: catalog.actors.find((a) => a.slug === "fmcsa-dot-carrier-extractor").sampleOutput,
    },
    {
      id: "sec8k",
      tab: "SEC 8-K Radar",
      slug: "sec-8k-material-events-radar",
      cost: "$0.004 / filing · Body Parser",
      payload: catalog.actors.find((a) => a.slug === "sec-8k-material-events-radar").sampleOutput,
    },
  ];

  const portfolioFaqs = [
    {
      q: "Do MetricGrid Actors require government API keys?",
      a: "No. Every MetricGrid Actor queries public official registries directly (FMCSA MOTUS, SEC EDGAR, SAM.gov, USAspending, EU TED, UK Find a Tender, Companies House, EU VIES, GLEIF, OFAC/EU Sanctions, ProPublica 990, Grants.gov, ClinicalTrials.gov, OpenFDA) with zero user API keys required.",
    },
    {
      q: "How does MetricGrid Pay-Per-Event pricing work?",
      a: "Every Actor has a $0 start fee, transparent per-record pricing ($2.00 to $20.00 per 1,000 records depending on registry depth), automatic 10%/20%/30% Bronze/Silver/Gold Apify tier discounts, and $0 charge on unchanged records in deltaMode.",
    },
    {
      q: "How do I use MetricGrid inside Clay.com, n8n, or Claude/Cursor?",
      a: "Pass flattenForClay: true for flat Clay columns, call Apify's synchronous REST endpoint from n8n or Make, or add npx -y @metricgrid/mcp-server to Claude Desktop, Claude Code, Cursor, or Windsurf.",
    },
    {
      q: "When do the 5 new Wave 3 & Shopify Actors go public on Apify Store?",
      a: "All 5 are built and verified locally or privately and are scheduled for the Jan 22, 2027 Apify Store publish-cap reset.",
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "MetricGrid",
      url: SITE_URL,
      sameAs: [
        "https://apify.com/metricgrid",
        "https://github.com/metricgrid/metricgrid-mcp",
        "https://www.npmjs.com/package/@metricgrid/mcp-server",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "MetricGrid B2B Public-Record Apify Actors",
      itemListElement: catalog.actors.map((a, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: a.name,
        url: `${SITE_URL}/actors/${a.slug}/`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: portfolioFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  const cardsHtml = catalog.actors
    .map((a) => {
      const isLive = a.status === "live";
      const badgeClass = isLive ? "badge-ok" : "badge-soon";
      const icon = CATEGORY_ICONS[a.category] || CATEGORY_ICONS["Logistics & SaaS"];
      const searchBlob = `${a.name} ${a.slug} ${a.tagline} ${a.category} ${a.sources.join(" ")} ${a.singleRowKey}`;
      return `<article class="card actor-card" data-status="${esc(a.status)}" data-category="${esc(a.category)}" data-search="${esc(searchBlob)}">
        <div>
          <div class="card-top">
            <span class="badge ${badgeClass}"><span class="dot ${isLive ? "dot-pulse" : ""}"></span>${esc(a.health.label)}</span>
            <span class="chip">${esc(a.category)}</span>
          </div>
          <div class="icon-box">${icon}</div>
          <h3><a href="actors/${esc(a.slug)}/index.html">${esc(a.name)}</a></h3>
          <p>${esc(a.tagline)}</p>
          <div class="chip-row">
            ${a.sources.slice(0, 3).map((s) => `<span class="chip">${esc(s)}</span>`).join("")}
          </div>
        </div>
        <div class="card-footer">
          <span class="price-tag">${esc(a.pricePer1k)} / 1k <span style="color:var(--muted); font-weight:500;">· $0 start</span></span>
          <span class="card-links">
            <a href="actors/${esc(a.slug)}/index.html">Docs &rarr;</a>${
              isLive ? `<a href="${esc(a.apifyUrl)}" style="color:var(--muted);">Apify &nearr;</a>` : ""
            }
          </span>
        </div>
      </article>`;
    })
    .join("\n        ");

  const pricingRows = catalog.actors
    .map((a) => {
      const bronze = a.pricePerRecord * 0.9;
      const silver = a.pricePerRecord * 0.8;
      const gold = a.pricePerRecord * 0.7;
      return `<tr>
        <td><a href="actors/${esc(a.slug)}/index.html" style="color:var(--text);"><strong>${esc(a.shortName)}</strong></a><br /><code>${esc(a.ppeEvent)}</code></td>
        <td><span class="badge ${a.status === "live" ? "badge-ok" : "badge-soon"}">${esc(a.launchLabel)}</span></td>
        <td><strong>${esc(fmtPer1k(a.pricePerRecord))}</strong></td>
        <td>${esc(fmtPer1k(bronze))}</td>
        <td>${esc(fmtPer1k(silver))}</td>
        <td><strong style="color:var(--accent);">${esc(fmtPer1k(gold))}</strong></td>
        <td>$0.00</td>
      </tr>`;
    })
    .join("\n              ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>MetricGrid — Public-Record B2B Data Pipelines for Apify, MCP, Clay &amp; n8n</title>
  <meta name="description" content="10 public-record B2B Apify Actors (5 live, 5 launching Jan 22) with multi-source joins, $0 start fee Pay-Per-Event pricing, $0 unchanged deltaMode, and an MIT MCP server." />
  <link rel="canonical" href="${SITE_URL}/" />
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="MetricGrid — Public-Record B2B Data Pipelines" />
  <meta property="og:description" content="10 production Apify Actors + MIT MCP server for KYB, SEC filings, FMCSA MOTUS, federal tenders, nonprofits, and clinical trials. $0 start fee." />
  <meta property="og:url" content="${SITE_URL}/" />
  <meta name="twitter:card" content="summary" />
  ${FONTS_HTML}
  <link rel="stylesheet" href="assets/style.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  ${renderHeader("")}
  <main class="wrap">
    <section class="hero">
      <div>
        <div class="badge-row">
          <span class="badge badge-ok"><span class="dot dot-pulse"></span>${liveCount} Live v0.2 Actors · ${soonCount} Launching Jan 22</span>
        </div>
        <h1>Public-Record B2B Data, <span class="text-gradient">Joined &amp; Ready to Query.</span></h1>
        <p class="lead">Production Apify Actors and an open-source MCP server for compliance, RevOps, Clay, n8n, and AI agents. Multi-source registry joins, deterministic signals, and zero government API keys.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="#catalog">Explore 10 Actors &rarr;</a>
          <a class="btn" href="#mcp">Install MCP Server</a>
          <a class="btn" href="https://apify.com/metricgrid">Apify Store &nearr;</a>
        </div>
        <div class="hero-stats">
          <div><div class="stat-val">$0.00</div><div class="stat-lbl">Actor start fee</div></div>
          <div><div class="stat-val">0 Keys</div><div class="stat-lbl">Gov API keys needed</div></div>
          <div><div class="stat-val">$0 Diff</div><div class="stat-lbl">Unchanged deltaMode</div></div>
        </div>
      </div>

      <div class="window" data-tab-group>
        <div class="window-bar">
          <div class="window-dots"><span></span><span></span><span></span></div>
          <div class="window-tabs">
            ${heroSamples
              .map(
                (s, i) =>
                  `<button class="window-tab${i === 0 ? " active" : ""}" type="button" data-tab-target="${s.id}">${esc(s.tab)}</button>`
              )
              .join("")}
          </div>
        </div>
        ${heroSamples
          .map(
            (s, i) => `<div class="${i === 0 ? "active" : "hidden"}" data-tab-panel="${s.id}">
          <div class="window-meta">
            <span>metricgrid/${esc(s.slug)}</span>
            <span style="color:#5eead4;">${esc(s.cost)}</span>
          </div>
          <div class="window-body"><pre><code>${highlightJson(s.payload)}</code></pre></div>
        </div>`
          )
          .join("")}
      </div>
    </section>

    <section id="catalog" class="section">
      <div class="section-head">
        <span class="eyebrow">Actor Portfolio</span>
        <h2>10 Specialized Data Pipelines</h2>
        <p>Every Actor page ships with auto-synced input schemas, live JSON examples, copy-paste API/MCP/Clay snippets, and verified canary status.</p>
      </div>
      <div class="catalog-controls">
        <div class="filter-bar" role="group" aria-label="Filter Actors">
          <button class="filter-btn active" type="button" data-filter="all">All (10)</button>
          <button class="filter-btn" type="button" data-filter="live">Live Now (${liveCount})</button>
          <button class="filter-btn" type="button" data-filter="launching_jan_22">Jan 22 Launch (${soonCount})</button>
          ${categories.map((c) => `<button class="filter-btn" type="button" data-filter="${esc(c)}">${esc(c)}</button>`).join("")}
        </div>
        <input id="actor-search" class="search-input" type="search" placeholder="Filter by registry, slug, or field..." aria-label="Filter Actors" />
      </div>
      <div class="actor-grid">
        ${cardsHtml}
      </div>
    </section>

    <section id="standard" class="section">
      <div class="section-head">
        <span class="eyebrow">Architecture</span>
        <h2>Built Like Infrastructure, Not Throwaway Scrapers</h2>
      </div>
      <div class="grid-3">
        <div class="card">
          <div class="icon-box"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg></div>
          <h3>Multi-Source Official Joins</h3>
          <p>Enrich primary registry rows against a second live public source (MOTUS, USAspending, London Gazette, EU VIES + OFAC, OpenFDA, Grants.gov) in one call.</p>
        </div>
        <div class="card">
          <div class="icon-box"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></div>
          <h3>Stateful Delta Mode ($0 Unchanged)</h3>
          <p>Run daily or hourly monitors with <code>deltaMode: "new_only"</code>. Previously seen records emit zero billable events so you only pay for real changes.</p>
        </div>
        <div class="card">
          <div class="icon-box"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>
          <h3>Clay, n8n &amp; MCP Ready</h3>
          <p>Pass <code>flattenForClay: true</code> for zero-formula Clay columns, hit Apify's sync REST API from n8n, or attach Claude &amp; Cursor via our MIT MCP server.</p>
        </div>
      </div>
    </section>

    <section id="pricing" class="section">
      <div class="section-head">
        <span class="eyebrow">Pay-Per-Event</span>
        <h2>Transparent Pricing (per 1,000 records)</h2>
        <p>Synced with live Apify pricing (${esc(catalog.updatedLabel)}): <strong>$0 start fee</strong> on every Actor, automatic 10/20/30% Bronze/Silver/Gold tier discounts, and $5/month free platform credit on Apify Free plans.</p>
      </div>
      <div class="table-shell">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Actor &amp; Event</th>
                <th>Status</th>
                <th>Free / Starter</th>
                <th>Bronze (-10%)</th>
                <th>Silver (-20%)</th>
                <th>Gold (-30%)</th>
                <th>Start Fee</th>
              </tr>
            </thead>
            <tbody>
              ${pricingRows}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="mcp" class="section">
      <div class="split-panel">
        <div>
          <span class="eyebrow">AI Agent Native</span>
          <h2>Connect via <code>@metricgrid/mcp-server</code></h2>
          <p>Give Claude Desktop, Claude Code, Cursor, or Windsurf direct access to MetricGrid's public-record tools using your own Apify token. Open-source MIT package published on npm with signed provenance.</p>
          <div class="chip-row">
            <span class="chip">v${esc(catalog.mcpVersion)} on npm</span>
            <span class="chip">MIT License</span>
            <span class="chip">Claude · Cursor · Windsurf</span>
            <span class="chip">SKILL.md Packs</span>
          </div>
          <div class="cta-row" style="margin-top:10px;">
            <a class="btn btn-primary" href="https://www.npmjs.com/package/@metricgrid/mcp-server">View on npm &nearr;</a>
            <a class="btn" href="https://github.com/metricgrid/metricgrid-mcp">GitHub &amp; Skills &nearr;</a>
          </div>
        </div>
        <div>
          ${codeBlock(
            {
              mcpServers: {
                metricgrid: {
                  command: "npx",
                  args: ["-y", "@metricgrid/mcp-server"],
                  env: { APIFY_TOKEN: "YOUR_APIFY_TOKEN" },
                },
              },
            },
            "mcp.json",
            true
          )}
        </div>
      </div>
    </section>

    <section id="guides" class="section">
      <div class="section-head">
        <span class="eyebrow">Playbooks</span>
        <h2>Evergreen Technical Guides</h2>
      </div>
      <div class="grid-3">
        ${GUIDES.map(
          (g) => `<article class="card actor-card">
          <div>
            <h3><a href="${esc(g.href)}">${esc(g.title)}</a></h3>
            <p>${esc(g.desc)}</p>
          </div>
          <div class="card-footer">
            <span style="color:var(--muted); font-size:0.8rem;">Technical Guide</span>
            <a href="${esc(g.href)}">Read &rarr;</a>
          </div>
        </article>`
        ).join("\n        ")}
      </div>
    </section>

    <section id="faq" class="section">
      <div class="section-head">
        <span class="eyebrow">FAQ</span>
        <h2>Common Questions</h2>
      </div>
      <div class="faq-list">
        ${portfolioFaqs
          .map(
            (f, idx) => `<details class="faq-item"${idx === 0 ? " open" : ""}>
          <summary>${esc(f.q)}</summary>
          <p>${esc(f.a)}</p>
        </details>`
          )
          .join("\n        ")}
      </div>
    </section>
  </main>
  ${renderFooter("")}
</body>
</html>
`;
}

function renderLlmsTxt() {
  const lines = [
    "# MetricGrid",
    "",
    "> Public-record B2B data pipelines on Apify with multi-source official registry joins, deterministic signals, $0 start fee Pay-Per-Event pricing, $0 unchanged deltaMode, and an open-source MIT MCP server (@metricgrid/mcp-server).",
    "",
    `Updated: ${catalog.updatedAt}`,
    "",
    "## Live v0.2 Actors (Verified OK)",
    ...catalog.actors
      .filter((a) => a.status === "live")
      .map(
        (a) =>
          `- [${a.name}](${SITE_URL}/actors/${a.slug}/): ${a.tagline} Price: ${a.pricePer1k}/1k (${a.ppeEvent}, $0 start fee). Apify Store: ${a.apifyUrl}`
      ),
    "",
    "## Verified Actors Launching Jan 22, 2027",
    ...catalog.actors
      .filter((a) => a.status !== "live")
      .map(
        (a) =>
          `- [${a.name}](${SITE_URL}/actors/${a.slug}/): ${a.tagline} Price: ${a.pricePer1k}/1k (${a.ppeEvent}, $0 start fee). Status: ${a.health.label}`
      ),
    "",
    "## MCP Server & Agent Skills",
    `- npm package: https://www.npmjs.com/package/@metricgrid/mcp-server (v${catalog.mcpVersion}, MIT)`,
    "- GitHub repository & SKILL.md packs: https://github.com/metricgrid/metricgrid-mcp",
    `- Full machine-readable reference: ${SITE_URL}/llms-full.txt`,
    "",
    "## Technical Guides",
    ...GUIDES.map((g) => `- [${g.title}](${SITE_URL}/${g.href}): ${g.desc}`),
    "",
  ];
  return lines.join("\n");
}

function renderLlmsFullTxt() {
  const sections = [
    "# MetricGrid — Full Technical & AEO Reference",
    "",
    `Site: ${SITE_URL}`,
    `Updated: ${catalog.updatedAt}`,
    `MCP Server: npx -y @metricgrid/mcp-server (v${catalog.mcpVersion}, MIT, requires APIFY_TOKEN)`,
    "Pricing Standard: Pay-Per-Event, $0 start fee, automatic Bronze (-10%) / Silver (-20%) / Gold (-30%) Apify tier discounts, $0 charge on unchanged records in deltaMode.",
    "",
  ];

  for (const a of catalog.actors) {
    const schema = schemas.actors[a.slug] || { inputProperties: [], version: "0.2" };
    sections.push(`## ${a.name} (metricgrid/${a.slug})`);
    sections.push(`- Docs URL: ${SITE_URL}/actors/${a.slug}/`);
    sections.push(`- Apify URL: ${a.apifyUrl}`);
    sections.push(`- Status: ${a.launchLabel} (${a.health.label})`);
    sections.push(`- Category: ${a.category}`);
    sections.push(`- Official Sources: ${a.sources.join("; ")}`);
    sections.push(`- Pricing: ${fmtUsd(a.pricePerRecord)}/record (${a.pricePer1k}/1k), event \`${a.ppeEvent}\`, $0 start fee`);
    sections.push(`- Single-Row Key: \`${a.singleRowKey}\` | API Keys Needed: ${a.apiKeyRequired}`);
    sections.push(`- Summary: ${a.summary}`);
    sections.push(
      `- Input Parameters (${schema.inputProperties.length}): ${schema.inputProperties.map((p) => `${p.name} (${p.type})`).join(", ")}`
    );
    for (const f of a.faqs) {
      sections.push(`- Q: ${f.q}`);
      sections.push(`  A: ${f.a}`);
    }
    sections.push("");
  }

  return sections.join("\n");
}

function renderSitemapXml() {
  const urls = [
    `${SITE_URL}/`,
    ...catalog.actors.map((a) => `${SITE_URL}/actors/${a.slug}/`),
    ...GUIDES.map((g) => `${SITE_URL}/${g.href}`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u}</loc>
    <lastmod>${catalog.updatedAt}</lastmod>
  </url>`
  )
  .join("\n")}
</urlset>
`;
}

fs.writeFileSync(path.join(ROOT, "index.html"), renderIndexPage(), "utf8");
for (const actor of catalog.actors) {
  const dir = path.join(ROOT, "actors", actor.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), renderActorPage(actor), "utf8");
}
fs.writeFileSync(path.join(ROOT, "llms.txt"), renderLlmsTxt(), "utf8");
fs.writeFileSync(path.join(ROOT, "llms-full.txt"), renderLlmsFullTxt(), "utf8");
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), renderSitemapXml(), "utf8");

console.log(`Rebuilt modern UI: index.html + ${catalog.actors.length} actor pages + llms.txt + sitemap.xml`);
