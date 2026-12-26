import fs from "node:fs";
import path from "node:path";

const skinsDir = path.resolve("public/skins");
const jsonPath = path.join(skinsDir, "skins.json");

if (!fs.existsSync(skinsDir)) {
  fs.mkdirSync(skinsDir, { recursive: true });
}

let catalog = {
  repo: "komiha0802/monosaba-wiki",
  branch: "main",
  baseUrl: "https://komiha0802.github.io/monosaba-wiki/skins/",
  skins: [],
};

if (fs.existsSync(jsonPath)) {
  try {
    catalog = { ...catalog, ...JSON.parse(fs.readFileSync(jsonPath, "utf8")) };
  } catch (err) {
    console.warn("Could not parse existing skins.json, rebuilding:", err.message);
  }
}

const existingByFile = new Map();
for (const entry of Array.isArray(catalog.skins) ? catalog.skins : []) {
  if (entry && typeof entry.file === "string") {
    existingByFile.set(entry.file, entry);
  }
}

const files = fs
  .readdirSync(skinsDir)
  .filter((f) => f.toLowerCase().endsWith(".png"))
  .sort((a, b) => a.localeCompare(b, "zh-Hant"));

const merged = files.map((file) => {
  const prev = existingByFile.get(file);
  if (prev) return prev;
  return {
    name: path.basename(file, path.extname(file)),
    file,
    variant: "slim",
    uploadedAt: new Date().toISOString(),
  };
});

catalog.skins = merged;
fs.writeFileSync(jsonPath, JSON.stringify(catalog, null, 2) + "\n", "utf8");
console.log(`Synced ${merged.length} skin(s) to public/skins/skins.json`);
