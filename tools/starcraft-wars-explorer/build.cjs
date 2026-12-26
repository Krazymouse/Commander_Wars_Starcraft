// node tools/starcraft-wars-explorer/build.cjs OUTPUT [v1.1.18 scripts directory]
const fs = require("node:fs"),
  path = require("node:path");
const repo = path.join(__dirname, "../..");
const audit = require(path.join(repo, "mods/starcraft_wars/tests/battle_manifest.cjs"));
const out = path.resolve(process.argv[2]);
const units = audit();
const baseline = process.argv[3] ? audit(process.argv[3]) : null;
const media = {},
  stock = "resources/",
  mod = "mods/starcraft_wars/";
fs.mkdirSync(out + "/media", { recursive: true });
function copy(file, key) {
  const src = path.join(repo, file),
    dest = "media/" + key;
  fs.copyFileSync(src, path.join(out, dest));
  return dest;
}
function atlas(root, type, kind, accept) {
  const dir = root + "images/" + type + "/";
  const xml = fs.readFileSync(path.join(repo, dir, "res.xml"), "utf8");
  for (const [, tag] of xml.matchAll(/<image\s+([^>]+)>/g)) {
    const attrs = Object.fromEntries([...tag.matchAll(/(\w+)\s*=\s*"([^"]+)"/g)].map((m) => m.slice(1)));
    if (!attrs.file || !accept(attrs.file)) continue;
    const base = path.basename(attrs.file, ".png"),
      id = kind === "map" ? "map_" + base : base;
    const file = dir + attrs.file,
      cols = +attrs.cols || 1,
      rows = +attrs.rows || 1;
    const raw = fs.readFileSync(path.join(repo, file));
    const width = raw.readUInt32BE(16) / cols,
      height = raw.readUInt32BE(20) / rows;
    if (media[id]) continue;
    media[id] = {
      id,
      file,
      src: copy(file, id + ".png"),
      cols,
      rows,
      width,
      height,
      type: base.startsWith("sc_art_") && type === "battleanimations" ? "pose" : kind,
      stock: root === stock,
    };
  }
}
atlas(stock, "battleanimations", "combat", (x) => x.startsWith("GeneralSprites/"));
atlas(
  mod,
  "battleanimations",
  "combat",
  (x) => !x.includes("+river") && !/\+(walk|stop|dying|hit)/.test(x.replace(/^sc_fx_.*$/, "")),
);
atlas(stock, "animations", "mapfx", () => true);
atlas(mod, "animations", "mapfx", () => true);
for (const tile of ["core", "north", "east", "south", "west"]) {
  const strip = media["sc_storm_" + tile];
  if (strip.cols !== 12 || strip.width !== 64 || strip.height !== 64) throw Error(strip.file);
  strip.frame = 80;
  strip.used = { "High Templar · Psionic Storm": true };
}
atlas(stock, "terrain", "terrain", (x) => ["fire.png", "plasma/plasma.png"].includes(x));
atlas(
  mod,
  "units",
  "map",
  (x) =>
    x.startsWith("sc_art_high_templar+cast") ||
    units.some((u) => u.stem + ".png" === x || u.stem + "+mask.png" === x),
);
atlas(stock, "units", "map", (x) => x === "air/black_bomb+mask.png");
for (const file of [
  "game/battlesprites/background/back_planes.png",
  "game/battlesprites/foreground/fore_plains+0.png",
  "game/battlesprites/base_air.png",
  "terrain/plains/plains+0.png",
]) {
  copy(stock + "images/" + file, path.basename(file));
}
for (const id of fs.readdirSync(path.join(repo, stock, "sounds")).filter((x) => /\.wav$/i.test(x))) {
  const file = stock + "sounds/" + id;
  media[id] = { id, file, src: copy(file, id), type: "sound", stock: true };
}
for (const [i, u] of units.entries()) {
  const prior = baseline?.[i];
  if (prior && prior.id !== u.id) throw Error(u.id);
  u.changed = !!prior && JSON.stringify(prior.variants) !== JSON.stringify(u.variants);
  if (u.changed) u.before = prior.variants;
  for (const variant of Object.values(u.variants))
    for (const e of variant.events) {
      if (["tint", "shake"].includes(e.kind)) continue;
      const a = media[e.asset];
      if (!a) throw Error(u.name + " missing " + e.asset);
      if (e.frame) a.frame = e.frame;
      (a.used ??= {})[u.name] = true;
    }
  if (media[u.move]) (media[u.move].used ??= {})[u.name] = true;
}
const manifest = {
  version: "1.1.20",
  baseline: baseline ? "5be2fe692f1ac0f7a330da18b4a38303fa6c7ed4" : null,
  timing:
    "Attack-relative milliseconds at native speed, full HP against a five-model target. Impact is a separate engine phase. Variants are presentation probes, not target eligibility. Pose includes fixed artwork. Events are additional scripted layers. Empty variants mean no direct weapon.",
  units,
};
fs.writeFileSync(out + "/manifest.json", JSON.stringify(manifest, null, 2));
fs.writeFileSync(out + "/data.js", "const {units,media}=" + JSON.stringify({ units, media }) + ";");
for (const file of ["index.html", "explorer.js", "style.css"])
  fs.copyFileSync(path.join(__dirname, file), out + "/" + file);
console.log(
  units.length,
  units.filter((u) => u.changed).length,
  Object.values(media).reduce((r, a) => ({ ...r, [a.type]: (r[a.type] || 0) + 1 }), {}),
);
fs.writeFileSync(out + "/manifest.csv", audit.csv(units));
