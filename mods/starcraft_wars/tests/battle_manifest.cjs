// Replay native presentation callbacks against a recording sprite. No game state is advanced.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const mod = path.resolve(__dirname, "..");
const stock = path.resolve(process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../.."), "resources/scripts");
const read = (file) => fs.readFileSync(file, "utf8");

function audit(dir = path.join(mod, "scripts")) {
  const context = vm.createContext({
    Qt: { point: (x, y) => ({ x, y }) },
    GameEnums: { Recoloring_None: 0, Recoloring_Matrix: 1, Recoloring_Mask: 2, UnitType_Air: 2 },
    Global: {
      getArmyNameFromPlayerTable: () => "os",
      getDataFromTable: (name, table) => table.find((row) => row[0] === name)[1],
    },
    SC_isPrismPhased: () => false,
  });
  const run = (file) => vm.runInContext(read(file), context, { filename: file });
  run(stock + "/general/battleanimation.js");
  context.BATTLEANIMATION.loadSpotterOrCoMini = () => {};
  run(dir + "/general/sc_unit_artwork.js");
  const roster = [];
  for (const [id, [stem, , move, , idleMs]] of Object.entries(context.SC_UNIT_ARTWORK)) {
    const file = dir + "/battleanimations/battleanimation_" + id.toLowerCase() + ".js";
    const src = read(file);
    const unit = read(dir + "/units/" + id.toLowerCase() + ".js");
    for (const base of [
      "BATTLEANIMATION_INFANTRY",
      "BATTLEANIMATION_MECH",
      ...src.matchAll(/\bBATTLEANIMATION_(?!SC_)\w+/g),
    ].map((a) => (typeof a === "string" ? a : a[0]))) {
      if (!context[base]) run(stock + "/battleanimations/" + base + ".js");
    }
    run(file);
    const a = context["BATTLEANIMATION_" + id];
    const air = /"MOVE_AIR"/.test(unit);
    const armed = /weapon:|setWeapon1ID\("WEAPON/.test(unit);
    const name = unit.match(/qsTr\("([^"]+)"/)?.[1] || id;
    const row = {
      id,
      name,
      stem,
      move,
      idleMs: idleMs || 100,
      air,
      armed,
      race: roster.length < 15 ? "Terran" : roster.length < 30 ? "Protoss" : "Zerg",
      abilities: [...new Set(unit.match(/ACTION_(?:SC_\w+|LOAD|UNLOAD|RESUPPLY|HEAL)/g) || [])],
      script: "scripts/battleanimations/" + path.basename(file),
      variants: {},
    };
    roster.push(row);
    if (!armed) continue;
    for (const [variant, high, targetAir, weapon] of [
      ["level", 0, false, 0],
      ["higher", 1, false, 0],
      ["lower", -1, false, 0],
      ["air", 0, true, id === "SC_GOLIATH" ? 1 : 0],
    ]) {
      const actor = (isAir, z) => ({
        getOwner: () => ({}),
        getUnitType: () => (isAir ? 2 : 1),
        getUnitID: () => id,
        getTerrain: () => ({ getTerrainID: () => "PLAINS", getVisionHigh: () => z }),
      });
      const u = actor(air, high < 0 ? 2 : 0),
        target = actor(targetAir, high > 0 ? 2 : 0);
      const events = [];
      let phase = "fire",
        start = 0,
        stagger = 0;
      function record(kind, asset, delay, extras) {
        events.push({ phase, kind, asset, ms: start + (delay || 0), ...extras });
      }
      function layer(
        asset,
        mode,
        count,
        point,
        move,
        duration,
        del,
        loops = 1,
        scale = 1,
        priority = 0,
        delay = 0,
        invert = false,
        frame = 100,
      ) {
        const kind = asset.startsWith("sc_art_")
          ? "pose"
          : duration && !asset.includes("hit")
            ? "projectile"
            : phase === "fire"
              ? "flash"
              : "impact";
        record(kind, asset, delay, {
          point,
          count,
          stagger,
          frame,
          loops,
          mode,
          scale,
          invert,
          ...(duration ? { duration, move } : {}),
          remove: !!del,
        });
      }
      const s = {
        setUnitFrameDelay: (ms) => {
          stagger = ms;
        },
        getUnitCount: (n) => n,
        getMaxUnitCount: () => a.getMaxUnitCount(),
        getAnimationUnitCount: () => 5,
        loadSprite: (id, m, n, p, l, z, q, t, i, d, f) => layer(id, m, n, p, null, 0, d, l, z, q, t, i, f),
        loadMovingSprite: layer,
        loadSound: (id, loops, delay) => record("sound", id, delay, { loops }),
        loadColorOverlayForLastLoadedFrame: (color, duration, loops, t) =>
          record("tint", color, t, { duration, loops }),
        addBattleViewScreenshake: (strength, decay, duration, t) =>
          record("shake", "battle", t, { duration, strength, decay }),
        addSpriteScreenshake: (strength, decay, duration, t) =>
          record("shake", "sprite", t, { duration, strength, decay }),
      };
      s.loadSpriteV2 = s.loadSprite;
      s.loadMovingSpriteV2 = layer;
      const args = [s, u, target, weapon];
      const fire = a.getFireDurationMS(...args);
      a.loadFireAnimation(...args);
      phase = "impact";
      start = fire;
      stagger = 0;
      a.loadImpactUnitOverlayAnimation(...args);
      a.loadImpactAnimation(...args);
      const impact = a.getImpactDurationMS(...args);
      row.variants[variant] = { weapon, fire, impact, events: events.sort((l, r) => l.ms - r.ms) };
    }
  }
  return JSON.parse(JSON.stringify(roster));
}
module.exports = audit;
if (require.main === module) console.log(JSON.stringify(audit(process.argv[2]), null, 2));

// Compact full-health reference. The JSON trace retains poses, offsets and per-layer settings.
module.exports.csv = function (roster) {
  const rows = [
    [
      "Faction",
      "Form",
      "ID",
      "Weapon",
      "Attack ms",
      "Impact ms",
      "Movement WAV",
      "Fire audio @ ms",
      "Flash @ ms",
      "Projectile @ ms / duration",
      "Impact graphics @ ms",
      "Impact audio @ ms",
      "Tint",
      "Shake",
      "Script",
    ],
  ];
  for (const u of roster) {
    for (const variant of u.id === "SC_GOLIATH" ? ["level", "air"] : ["level"]) {
      const v = u.variants[variant];
      function cues(kind, phase) {
        const grouped = new Map();
        for (const e of v?.events || []) {
          if (e.kind !== kind || (phase && phase !== e.phase)) continue;
          if (!grouped.has(e.asset)) grouped.set(e.asset, []);
          grouped.get(e.asset).push(String(e.ms) + (e.duration ? " / " + e.duration : ""));
        }
        return [...grouped].map(([asset, times]) => asset + " @ " + times.join(", ")).join(" | ") || "—";
      }
      rows.push([
        u.race,
        u.name,
        u.id,
        !v ? "No direct weapon" : variant === "air" ? "Missiles" : u.id === "SC_GOLIATH" ? "Guns" : "Primary",
        v?.fire ?? 0,
        v?.impact ?? 0,
        u.move || "—",
        cues("sound", "fire"),
        cues("flash"),
        cues("projectile"),
        cues("impact"),
        cues("sound", "impact"),
        cues("tint"),
        cues("shake"),
        u.script,
      ]);
    }
  }
  return (
    rows.map((row) => row.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(",")).join("\n") +
    "\n"
  );
};
