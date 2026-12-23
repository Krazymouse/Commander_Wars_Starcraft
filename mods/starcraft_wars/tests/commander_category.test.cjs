const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.join(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.join(mod, "../..");

test("the native commander category includes every mod commander and preserves the stock army and colors", () =>
{
    const scripts = path.join(mod, "scripts");
    const context = vm.createContext({ qsTr: (text) => text, CO: {}, Qt: { point: (x, y) => ({ x, y }) }, SC_researchBuildingActions() {} });
    function load(filename)
    {
        vm.runInContext(fs.readFileSync(filename, "utf8"), context, { filename });
    }
    load(path.join(repo, "resources/scripts/general/Player.js"));
    const { PLAYER: player } = context;
    const originalIds = Array.from(player.getArmies());
    const originalNames = Array.from(player.getArmyNames());
    const colors = JSON.stringify(player.defaultColors);
    const defaultArmy = (index) => player.getDefaultArmy({ getPlayerID: () => index });

    const registry = path.join(scripts, "general/sc_commander_category.js");
    load(registry);
    const { SC_COMMANDER_CATEGORY: category } = context;
    assert.deepEqual(Array.from(player.getArmies()), [...originalIds, category]);
    assert.deepEqual(Array.from(player.getArmyNames()), [...originalNames, "StarCraft Wars"]);
    assert.deepEqual(Array.from(player.armies), originalIds);
    assert.equal(defaultArmy(originalIds.length), originalIds[0]);
    assert.equal(JSON.stringify(player.defaultColors), colors);
    load(registry);
    assert.deepEqual(Array.from(player.getArmies()), [...originalIds, category]);

    const vanillaArmies = { CO_SC_RAYNOR: "OS", CO_SC_ARTANIS: "BM", CO_SC_KERRIGAN: "BH" };
    const commanders = fs.readdirSync(path.join(scripts, "cos")).filter((file) => file.startsWith("co_sc_") && file.endsWith(".js"));
    for (const id of Object.keys(vanillaArmies))
    {
        assert.ok(commanders.includes(id.toLowerCase() + ".js"), id);
    }
    for (const filename of commanders)
    {
        load(path.join(scripts, "cos", filename));
        const id = filename.slice(0, -3).toUpperCase();
        const commander = context[id];
        assert.equal(commander.getCOArmy(), category, id);
        if (Object.hasOwn(vanillaArmies, id))
        {
            assert.equal(commander.getCOArmy({}), vanillaArmies[id], id);
            assert.equal(commander.getCOArmy(null), vanillaArmies[id], id);
        }
    }
});

test("Kerrigan uses her own portraits at the native commander panel sizes", () =>
{
    const dir = path.join(mod, "images", "co");
    const xml = fs.readFileSync(path.join(dir, "res.xml"), "utf8");
    for (const slot of ["face", "info", "mini", "nrm"])
    {
        const id = "co_sc_kerrigan+" + slot;
        const entries = xml.match(/<image\b[^>]*>/g).filter(tag => tag.includes('id="' + id + '"'));
        assert.equal(entries.length, 1, id);
        const attrs = Object.fromEntries(Array.from(entries[0].matchAll(/(\w+)\s*=\s*"([^"]+)"/g),
            ([, name, value]) => [name, value]));
        assert.equal(attrs.file, id + ".png");
        assert.equal(Number(attrs.cols || 1), slot === "face" ? 3 : 1);
        const png = fs.readFileSync(path.join(dir, attrs.file));
        const scale = Number(attrs.scale_factor || 1);
        const width = Math.trunc(png.readUInt32BE(16) * scale);
        const height = Math.trunc(png.readUInt32BE(20) * scale);
        if (slot === "face") assert.deepEqual([width, height], [144, 48]);
        if (slot === "mini") assert.deepEqual([width, height], [32, 32]);
        if (slot === "info") assert.ok(width === 32 && height > 0 && height <= 12);
        if (slot === "nrm") assert.ok(width > 0 && width <= 208 && height > 0 && height <= 352);
    }
});
