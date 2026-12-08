import fs from "node:fs";
import path from "node:path";

const PLACEHOLDER_DATABASE_ID = "00000000-0000-0000-0000-000000000000";

function stripJsonComments(input) {
  let result = "";
  let inString = false;
  let escaped = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const next = input[i + 1];

    if (inString) {
      result += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      result += ch;
      continue;
    }

    if (ch === "/" && next === "/") {
      i += 2;
      while (i < input.length && input[i] !== "\n") {
        i += 1;
      }
      if (i < input.length) {
        result += "\n";
      }
      continue;
    }

    if (ch === "/" && next === "*") {
      i += 2;
      while (i < input.length && !(input[i] === "*" && input[i + 1] === "/")) {
        i += 1;
      }
      i += 1;
      continue;
    }

    result += ch;
  }

  return result;
}

function parseArgs(argv) {
  let outputPath = ".wrangler/wrangler.production.json";
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--out" && argv[i + 1]) {
      outputPath = argv[i + 1];
      i += 1;
    }
  }
  return { outputPath };
}

function main() {
  const { outputPath } = parseArgs(process.argv.slice(2));
  const repoRoot = process.cwd();
  const sourcePath = path.resolve(repoRoot, "wrangler.jsonc");
  const resolvedOut = path.resolve(repoRoot, outputPath);

  const raw = fs.readFileSync(sourcePath, "utf8");
  const config = JSON.parse(stripJsonComments(raw));

  const databaseId = (process.env.CLOUDFLARE_D1_DATABASE_ID ?? "").trim();
  if (!databaseId || databaseId === PLACEHOLDER_DATABASE_ID) {
    throw new Error(
      "CLOUDFLARE_D1_DATABASE_ID must be set to the production Cloudflare D1 database ID."
    );
  }

  if (!Array.isArray(config.d1_databases) || config.d1_databases.length === 0) {
    throw new Error("wrangler.jsonc must define at least one d1_databases entry.");
  }

  const outDir = path.dirname(resolvedOut);
  const toRelative = (target) => {
    const abs = path.resolve(repoRoot, target);
    const rel = path.relative(outDir, abs).replace(/\\/g, "/");
    return rel.startsWith(".") ? rel : `./${rel}`;
  };

  if (typeof config.main === "string") {
    config.main = toRelative(config.main);
  }
  if (config.assets && typeof config.assets.directory === "string") {
    config.assets.directory = toRelative(config.assets.directory);
  }

  config.d1_databases = config.d1_databases.map((db) => ({
    ...db,
    database_id: databaseId,
    ...(typeof db.migrations_dir === "string"
      ? { migrations_dir: toRelative(db.migrations_dir) }
      : {}),
  }));

  const customDomainsRaw = (process.env.CLOUDFLARE_CUSTOM_DOMAIN ?? "").trim();
  if (customDomainsRaw) {
    const domains = customDomainsRaw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (domains.length > 0) {
      config.routes = domains.map((pattern) => ({
        pattern,
        custom_domain: true,
      }));
    }
  }

  delete config.$schema;

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(resolvedOut, `${JSON.stringify(config, null, 2)}\n`, "utf8");
  console.log(`Prepared production Wrangler config at ${resolvedOut}`);
}

main();
