import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const ACTOR_PATHS = {
  "fmcsa-dot-carrier-extractor": "/workspace/metricgrid-wave1/apify-actor-portfolio/actors/fmcsa-dot-carrier-extractor",
  "sam-gov-contracts-extractor": "/workspace/metricgrid-wave1/apify-actor-portfolio/actors/sam-gov-contracts-extractor",
  "sec-form-d-funding-extractor": "/workspace/metricgrid-wave1/apify-actor-portfolio/actors/sec-form-d-funding-extractor",
  "eu-uk-public-tenders-extractor": "/workspace/metricgrid-wave2/actors/eu-uk-public-tenders-extractor",
  "uk-companies-house-extractor": "/workspace/metricgrid-wave2/actors/uk-companies-house-extractor",
  "shopify-app-store-extractor": "/workspace/metricgrid-wave2/actors/shopify-app-store-extractor",
  "eu-global-kyb-sanctions-verifier": "/workspace/metricgrid-wave3/actors/eu-global-kyb-sanctions-verifier",
  "us-nonprofit-990-grants-extractor": "/workspace/metricgrid-wave3/actors/us-nonprofit-990-grants-extractor",
  "sec-8k-material-events-radar": "/workspace/metricgrid-wave3/actors/sec-8k-material-events-radar",
  "biotech-medtech-clinical-fda-radar": "/workspace/metricgrid-wave3/actors/biotech-medtech-clinical-fda-radar",
};

const snapshot = {
  generatedAt: "2026-12-22",
  actors: {},
};

for (const [slug, dir] of Object.entries(ACTOR_PATHS)) {
  const actorJson = JSON.parse(fs.readFileSync(path.join(dir, ".actor/actor.json"), "utf8"));
  const inputSchema = JSON.parse(fs.readFileSync(path.join(dir, ".actor/input_schema.json"), "utf8"));
  const props = [];
  for (const [key, def] of Object.entries(inputSchema.properties || {})) {
    props.push({
      name: key,
      title: def.title || key,
      type: def.type || "string",
      default: def.default !== undefined ? def.default : null,
      enum: def.enum || null,
      description: (def.description || "").replace(/\s+/g, " ").trim(),
      prefill: def.prefill !== undefined ? def.prefill : null,
      required: Array.isArray(inputSchema.required) && inputSchema.required.includes(key),
    });
  }
  snapshot.actors[slug] = {
    version: actorJson.version || "0.2",
    storeTitle: actorJson.title || slug,
    storeDescription: actorJson.description || "",
    exampleRunInput: inputSchema.exampleRunInput?.body
      ? (() => {
          try {
            return JSON.parse(inputSchema.exampleRunInput.body);
          } catch {
            return null;
          }
        })()
      : null,
    inputProperties: props,
  };
}

fs.writeFileSync(
  path.join(ROOT, "data/schemas-snapshot.json"),
  JSON.stringify(snapshot, null, 2) + "\n",
  "utf8"
);
console.log(`Synced ${Object.keys(snapshot.actors).length} Actor schemas to data/schemas-snapshot.json`);
