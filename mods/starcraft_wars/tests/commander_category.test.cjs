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
