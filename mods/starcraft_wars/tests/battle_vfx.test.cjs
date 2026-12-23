const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const audit = require("./battle_manifest.cjs");
const roster = audit();
const mod = path.resolve(__dirname, "..");
const stock = path.resolve(process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../.."), "resources");
const events = (id, variant = "level") => roster.find((u) => u.id === "SC_" + id).variants[variant].events;
const times = (id, asset, v) =>
  events(id, v)
    .filter((e) => e.asset === asset)
    .map((e) => e.ms);

test("battle callbacks resolve registered sprites and WAVs in every target variant", () => {
  assert.equal(roster.length, 49);
  assert.equal(roster.filter((u) => u.armed).length, 35);
  const sheets = new Map();
  for (const base of [mod, stock]) {
    const dir = path.join(base, "images/battleanimations");
    const xml = fs.readFileSync(path.join(dir, "res.xml"), "utf8");
    for (const [, file, attributes] of xml.matchAll(/<image file="([^"]+\.png)"([^>]*)>/g)) {
      sheets.set(path.basename(file, ".png"), {
        path: path.join(dir, file),
        cols: +(attributes.match(/cols\s*=\s*"(\d+)"/)?.[1] || 1),
      });
    }
  }
  for (const u of roster)
    for (const v of Object.values(u.variants))
      for (const e of v.events) {
        const label = u.id + " " + e.asset;
        assert.ok(Number.isFinite(e.ms) && e.ms >= 0, label);
        if (e.kind === "sound") {
          assert.match(e.asset, /\.wav$/);
          const buf = fs.readFileSync(path.join(stock, "sounds", e.asset));
          assert.equal(buf.toString("ascii", 8, 12), "WAVE", label);
          assert.ok(e.ms < v.fire + v.impact, label);
        } else if (!["shake", "tint"].includes(e.kind)) {
          const sheet = sheets.get(e.asset);
          assert.ok(sheet && fs.existsSync(sheet.path), label);
          if (e.kind === "projectile" && e.remove && e.phase === "fire") {
            assert.equal(e.ms + e.duration + e.stagger * (e.count - 1), v.fire, label);
          }
          if (e.kind === "impact" && e.remove) assert.ok(e.ms + e.frame * sheet.cols <= v.fire + v.impact, label);
        }
      }
});

test("precise launch, travel and impact cues, including both Goliath weapons", () => {
  for (const [id, asset, ms] of [
    ["SENTRY", "power10_1.wav", 700],
    ["REAVER", "sc_fx_plasma", 1200],
    ["REAVER", "anti_air_gun_fire.wav", 1200],
    ["ARBITER", "flare_launch.wav", 600],
    ["ARBITER", "sc_fx_dive", 900],
    ["RAVAGER", "sc_fx_volcan_eruption", 680],
    ["RAVAGER", "volcan_eruption.wav", 680],
    ["RAVAGER", "volcan_hit.wav", 1530],
    ["RAVAGER", "sc_fx_volcan_hit", 1530],
    ["BATTLECRUISER", "oozium_move.wav", 0],
    ["BATTLECRUISER", "blackcanon_shot.wav", 800],
    ["BATTLECRUISER", "explosion+land.wav", 1600],
    ["ROACH", "rocket_flying.wav", 1530],
  ])
    assert.deepEqual(times(id, asset), [ms], id);
  assert.deepEqual(times("ZEALOT", "stealth.wav"), [765, 1020]);
  for (const [v, t] of [
    ["level", 1000],
    ["air", 1200],
  ]) {
    assert.deepEqual(times("GOLIATH", "mg_impact.wav", v), [t, t + 200, t + 400, t + 600]);
  }
  assert.deepEqual(times("VULTURE", "tank_hit.wav"), [1025, 1100, 1175, 1250, 1325]);
  assert.deepEqual(times("VULTURE", "baazoka_fire.wav"), [0, 75, 150, 225, 300, 1075, 1150, 1225, 1300, 1375]);
});

test("disabled cues, fixed fire, player mask and explicit shakes", () => {
  assert.ok(!events("VULTURE").some((e) => ["shake", "tint"].includes(e.kind)));
  assert.deepEqual(
    events("FIREBAT")
      .filter((e) => ["sound", "flash"].includes(e.kind))
      .map((e) => e.asset),
    ["flare_launch.wav"],
  );
  assert.equal(events("FIREBAT").find((e) => e.kind === "projectile").mode, 0);
  assert.ok(!events("BANELING").some((e) => e.phase === "impact" && e.kind === "sound"));
  for (const id of ["MUTALISK", "CORRUPTOR"]) {
    const flight = events(id).find((e) => e.kind === "projectile");
    assert.equal(flight.mode, 2);
    assert.equal(flight.asset, "sc_fx_hoellium_die+mask");
  }
  for (const id of ["REAVER", "TEMPEST"]) assert.equal(events(id).find((e) => e.kind === "shake").phase, "impact");
  assert.equal(roster.find((u) => u.id === "SC_LURKER_UNBURROWED").armed, false);
});
test("checked-in 49-form release manifest matches runtime callbacks", () => {
  assert.equal(
    audit.csv(roster),
    fs
      .readFileSync(path.resolve(stock, "../docs/starcraft-wars/BATTLE_AV_v1.1.19.csv"), "utf8")
      .replaceAll("\r\n", "\n"),
  );
});
