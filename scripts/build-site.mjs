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

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtUsd(num) {
  if (num >= 0.01) return `$${num.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}`;
  return `$${num.toFixed(4).replace(/0+$/, "")}`;
}

function fmtPer1k(num) {
  return `$${(num * 1000).toFixed(2)}`;
}

function codeBlock(code) {
  return `<div class="code-wrap"><button class="copy-btn" type="button">Copy</button><pre><code>${esc(code)}</code></pre></div>`;
}

function renderHeader(prefix = "") {
  return `<header class="site-header">
    <div class="wrap nav-row">
      <a class="brand" href="${prefix}index.html">Metric<span>Grid</span></a>
      <nav>
        <a href="${prefix}index.html#catalog">Actors (10)</a>
        <a href="${prefix}index.html#pricing">Pricing</a>
        <a href="${prefix}index.html#mcp">MCP &amp; Skills</a>
        <a href="${prefix}index.html#guides">Guides</a>
        <a href="${prefix}llms.txt">llms.txt</a>
      </nav>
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

  const mcpSnippet = `{
  "mcpServers": {
    "metricgrid": {
      "command": "npx",
      "args": ["-y", "@metricgrid/mcp-server"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}`;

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
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(actor.name)} — MetricGrid" />
  <meta property="og:description" content="${esc(actor.tagline)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta name="twitter:card" content="summary" />
  <link rel="stylesheet" href="../../assets/style.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  ${renderHeader("../../")}
  <main class="wrap">
    <div class="breadcrumb"><a href="../../index.html">MetricGrid</a> / <a href="../../index.html#catalog">Actors</a> / ${esc(actor.shortName)}</div>
    <h1>${esc(actor.name)}</h1>
    <p class="lead">${esc(actor.tagline)}</p>
    <div class="badge-row">
      <span class="badge ${badgeClass}">${esc(actor.health.label)}</span>
      <span class="badge">metricgrid/${esc(actor.slug)}</span>
      <span class="badge">${esc(actor.pricePer1k)} / 1k · $0 start fee</span>
      <span class="badge">${esc(actor.category)}</span>
    </div>

    <div class="cta-row">
      ${
        isLive
          ? `<a class="btn btn-primary" href="${esc(actor.apifyUrl)}">Run on Apify Store</a>`
          : `<span class="btn">Launching Jan 22, 2027 on Apify Store</span>`
      }
      <a class="btn" href="#integrations">API, MCP &amp; Clay Snippets</a>
      <a class="btn" href="#schema">Input Schema (${schema.inputProperties.length} fields)</a>
      ${actor.relatedGuide ? `<a class="btn" href="../../${esc(actor.relatedGuide.href)}">Read Guide</a>` : ""}
    </div>

    <section class="aeo-box" aria-label="Quick technical summary">
      <strong>Direct Technical Summary</strong>
      <p style="margin:6px 0 0;">${esc(actor.summary)}</p>
      <div class="aeo-grid">
        <div class="aeo-kv"><strong>Official Data Sources</strong>${esc(actor.sources.join(" · "))}</div>
        <div class="aeo-kv"><strong>Base Pricing</strong>${esc(fmtUsd(actor.pricePerRecord))}/record (${esc(actor.pricePer1k)}/1k) · $0 start fee</div>
        <div class="aeo-kv"><strong>API Keys Needed</strong>${esc(actor.apiKeyRequired)}</div>
        <div class="aeo-kv"><strong>Single-Row Lookup Key</strong><code>${esc(actor.singleRowKey)}</code></div>
        <div class="aeo-kv"><strong>Billing Event &amp; Delta</strong><code>${esc(actor.ppeEvent)}</code> · $0 on unchanged rows</div>
        <div class="aeo-kv"><strong>Verification Status</strong>${esc(actor.health.note)}</div>
      </div>
    </section>

    <section id="pricing">
      <h2>Pay-Per-Event Pricing</h2>
      <p>Billed directly through Apify with a <strong>$0 start fee</strong>, automatic Apify Store tier discounts, and <strong>$0 charge on unchanged records</strong> when using <code>deltaMode</code>. Apify's $5/month free credit covers approximately <strong>${freeCreditRecords} records</strong> on this Actor.</p>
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
              <td>$0.00</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="examples">
      <h2>Sample Input &amp; Output JSON</h2>
      <p>Example request payload (with <code>flattenForClay: true</code> where supported so nested signals hoist to flat top-level columns):</p>
      ${codeBlock(JSON.stringify(exampleInput, null, 2))}
      <p>Representative structured output record:</p>
      ${codeBlock(JSON.stringify(actor.sampleOutput, null, 2))}
    </section>

    <section id="schema">
      <h2>Auto-Synced Input Parameters</h2>
      <p>Generated directly from <code>metricgrid/${esc(actor.slug)}</code>'s <code>.actor/input_schema.json</code> (v${esc(schema.version)}).</p>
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
    </section>

    <section id="integrations">
      <h2>Copy-Paste Integrations (REST API, MCP, Clay &amp; n8n)</h2>
      <h3>1. Apify Synchronous REST API (cURL / n8n HTTP Request)</h3>
      ${codeBlock(curlSnippet)}
      <h3>2. Claude, Cursor &amp; Windsurf via <code>@metricgrid/mcp-server</code></h3>
      <p>Install the open-source MIT MCP server (<code>@metricgrid/mcp-server@${esc(catalog.mcpVersion)}</code>) to call MetricGrid Actors as native AI agent tools:</p>
      ${codeBlock(mcpSnippet)}
      <h3>3. Who Uses This Actor</h3>
      <ul>
        ${actor.idealBuyers.map((b) => `<li>${esc(b)}</li>`).join("\n        ")}
      </ul>
    </section>

    <section id="faq">
      <h2>Frequently Asked Questions</h2>
      <div class="faq-list">
        ${actor.faqs
          .map(
            (f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`
          )
          .join("\n        ")}
      </div>
    </section>

    <section>
      <h2>Related MetricGrid Actors</h2>
      <div class="grid">
        ${related
          .map(
            (r) => `<div class="card">
          <div>
            <span class="badge ${r.status === "live" ? "badge-ok" : "badge-soon"}">${esc(r.launchLabel)}</span>
            <h3><a href="../${esc(r.slug)}/index.html">${esc(r.shortName)}</a></h3>
            <p>${esc(r.tagline)}</p>
          </div>
          <div class="card-footer">
            <span class="price-tag">${esc(r.pricePer1k)} / 1k</span>
            <a href="../${esc(r.slug)}/index.html">View docs &rarr;</a>
          </div>
        </div>`
          )
          .join("\n        ")}
      </div>
    </section>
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
      return `<article class="card actor-card" data-status="${esc(a.status)}" data-category="${esc(a.category)}">
        <div>
          <div class="card-top">
            <span class="badge ${badgeClass}">${esc(a.health.label)}</span>
            <span class="badge">${esc(a.category)}</span>
          </div>
          <h3><a href="actors/${esc(a.slug)}/index.html">${esc(a.name)}</a></h3>
          <p>${esc(a.tagline)}</p>
          <div class="meta">Key: <code>${esc(a.singleRowKey)}</code> · Event: <code>${esc(a.ppeEvent)}</code></div>
        </div>
        <div class="card-footer">
          <span class="price-tag">${esc(a.pricePer1k)} / 1k · $0 start</span>
          <span>
            <a href="actors/${esc(a.slug)}/index.html">Docs &amp; Schema</a>${
              isLive ? ` · <a href="${esc(a.apifyUrl)}">Apify Store</a>` : ""
            }
          </span>
        </div>
      </article>`;
    })
    .join("\n      ");

  const pricingRows = catalog.actors
    .map((a) => {
      const bronze = a.pricePerRecord * 0.9;
      const silver = a.pricePerRecord * 0.8;
      const gold = a.pricePerRecord * 0.7;
      return `<tr>
        <td><a href="actors/${esc(a.slug)}/index.html"><strong>${esc(a.shortName)}</strong></a><br /><code>${esc(a.ppeEvent)}</code></td>
        <td><span class="badge ${a.status === "live" ? "badge-ok" : "badge-soon"}">${esc(a.launchLabel)}</span></td>
        <td><strong>${esc(fmtPer1k(a.pricePerRecord))}</strong></td>
        <td>${esc(fmtPer1k(bronze))}</td>
        <td>${esc(fmtPer1k(silver))}</td>
        <td>${esc(fmtPer1k(gold))}</td>
        <td>$0.00</td>
      </tr>`;
    })
    .join("\n            ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>MetricGrid — Public-Record B2B Data Pipelines for Apify, MCP, Clay &amp; n8n</title>
  <meta name="description" content="10 public-record B2B Apify Actors (5 live, 5 launching Jan 22) with multi-source joins, $0 start fee Pay-Per-Event pricing, $0 unchanged deltaMode, and an MIT MCP server." />
  <link rel="canonical" href="${SITE_URL}/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="MetricGrid — Public-Record B2B Data Pipelines" />
  <meta property="og:description" content="10 production Apify Actors + MIT MCP server for KYB, SEC filings, FMCSA MOTUS, federal tenders, nonprofits, and clinical trials. $0 start fee." />
  <meta property="og:url" content="${SITE_URL}/" />
  <meta name="twitter:card" content="summary" />
  <link rel="stylesheet" href="assets/style.css" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  ${renderHeader("")}
  <main class="wrap">
    <h1>Public-Record B2B Data Pipelines</h1>
    <p class="lead">Production Apify Actors and an open-source MIT MCP server for RevOps, compliance, Clay, n8n, and AI coding agents. Multi-source official registry joins, deterministic signals, <code>$0</code> start fees, <code>$0</code> on unchanged delta diffs, and zero government API keys.</p>
    <div class="badge-row">
      <span class="badge badge-ok">${liveCount} Live v0.2 Actors (Verified OK)</span>
      <span class="badge badge-soon">${soonCount} Verified · Launching Jan 22</span>
      <span class="badge">$0 Start Fee · Pay-Per-Event</span>
      <span class="badge">Zero API Keys Required</span>
      <span class="badge">@metricgrid/mcp-server v${esc(catalog.mcpVersion)}</span>
    </div>

    <section id="catalog">
      <h2>Actor Catalog (10 Pipelines)</h2>
      <p>Click any Actor for its auto-synced input schema, real JSON examples, copy-paste API/MCP/Clay snippets, and transparent tier pricing.</p>
      <div class="filter-bar" role="group" aria-label="Filter Actors">
        <button class="filter-btn active" type="button" data-filter="all">All (10)</button>
        <button class="filter-btn" type="button" data-filter="live">Live Now (${liveCount})</button>
        <button class="filter-btn" type="button" data-filter="launching_jan_22">Launching Jan 22 (${soonCount})</button>
        ${categories.map((c) => `<button class="filter-btn" type="button" data-filter="${esc(c)}">${esc(c)}</button>`).join("\n        ")}
      </div>
      <div class="actor-grid">
      ${cardsHtml}
      </div>
    </section>

    <section id="standard">
      <h2>The MetricGrid Engineering Standard</h2>
      <div class="grid">
        <div class="card">
          <h3>Multi-Source Official Joins</h3>
          <p>Every Actor enriches primary registry rows against a second live public source (MOTUS, USAspending, London Gazette, EU VIES + OFAC, OpenFDA, Grants.gov) in one call.</p>
        </div>
        <div class="card">
          <h3>Stateful Delta Mode ($0 Unchanged)</h3>
          <p>Set <code>deltaMode: "new_only"</code> or <code>"new_and_changed"</code> with a <code>stateStoreName</code>. Unchanged records emit zero billable events.</p>
        </div>
        <div class="card">
          <h3>Clay, n8n &amp; MCP Ready</h3>
          <p>Pass <code>flattenForClay: true</code> for flat columns, call Apify's sync REST API from n8n, or connect Claude/Cursor via <code>@metricgrid/mcp-server</code>.</p>
        </div>
      </div>
    </section>

    <section id="pricing">
      <h2>Transparent Pay-Per-Event Pricing (per 1,000 records)</h2>
      <p>Synced with our live Apify pricing policy (${esc(catalog.updatedLabel)}): <strong>$0 start fee</strong> on every Actor, automatic Bronze (-10%), Silver (-20%), and Gold (-30%) Apify tier discounts, and <strong>$0 on unchanged rows</strong> in <code>deltaMode</code>. Free Apify accounts include $5/month in platform credit.</p>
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
    </section>

    <section id="mcp">
      <h2>MCP Server &amp; MIT Agent Skill Packs</h2>
      <p>Connect MetricGrid directly to Claude Desktop, Claude Code, Cursor, or Windsurf using <a href="https://www.npmjs.com/package/@metricgrid/mcp-server"><code>@metricgrid/mcp-server</code></a> (v${esc(catalog.mcpVersion)}, MIT License):</p>
      ${codeBlock(`{
  "mcpServers": {
    "metricgrid": {
      "command": "npx",
      "args": ["-y", "@metricgrid/mcp-server"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}`)}
      <p>For autonomous coding and RevOps agents, use the MIT <code>SKILL.md</code> packs on <a href="https://github.com/metricgrid/metricgrid-mcp/tree/main/skills">GitHub</a> or point your agent to <a href="llms.txt"><code>/llms.txt</code></a> and <a href="llms-full.txt"><code>/llms-full.txt</code></a>.</p>
    </section>

    <section id="guides">
      <h2>Evergreen Technical Guides</h2>
      <div class="grid">
        ${GUIDES.map(
          (g) => `<div class="card">
          <h3><a href="${esc(g.href)}">${esc(g.title)}</a></h3>
          <p>${esc(g.desc)}</p>
        </div>`
        ).join("\n        ")}
      </div>
    </section>

    <section id="faq">
      <h2>Frequently Asked Questions</h2>
      <div class="faq-list">
        ${portfolioFaqs
          .map(
            (f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`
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

// Generate all pages
fs.writeFileSync(path.join(ROOT, "index.html"), renderIndexPage(), "utf8");

for (const actor of catalog.actors) {
  const dir = path.join(ROOT, "actors", actor.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), renderActorPage(actor), "utf8");
}

fs.writeFileSync(path.join(ROOT, "llms.txt"), renderLlmsTxt(), "utf8");
fs.writeFileSync(path.join(ROOT, "llms-full.txt"), renderLlmsFullTxt(), "utf8");
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), renderSitemapXml(), "utf8");

console.log(`Built index.html, ${catalog.actors.length} actor pages, llms.txt, llms-full.txt, and sitemap.xml`);
