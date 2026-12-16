const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");
const script = fs.readFileSync(path.join(mod, "scripts/general/sc_unit_artwork.js"), "utf8");

test("all 49 unit forms load their approved native artwork layers", () =>
{
    const registryPath = process.env.STARCRAFT_WARS_UNIT_REGISTRY || path.join(repo, "resources/images/units/res.xml");
    const registry = fs.readFileSync(registryPath, "utf8");
    const registered = new Set(Array.from(registry.matchAll(/<image file="[^"]+\/([^/"]+)\.png"/g), (row) => row[1]));
    const design = fs.readFileSync(path.join(repo, "docs/starcraft-wars/StarCraft_Wars_GDD_v1.1.1.md"), "utf8");
    const approved = new Map(Array.from(design.matchAll(/^\| [^|]+ \| `(SC_[A-Z_]+)` \| `([^|]+)` \|/gm),
        ([, id, stem]) => [id, stem]));
    const idle = [], walk = [], energy = [];
    const animation = { loadSpriteV2: (...args) => walk.push(args), setSound() {} };
    const context = vm.createContext({
        GameEnums: { Recoloring_Matrix: "matrix", Recoloring_None: "outline" },
        GameAnimationFactory: { createWalkingAnimation: () => animation },
        SC_restoreUnitEnergy: (unit) => energy.push(unit.getUnitID()),
    });
    vm.runInContext(script, context);

    assert.equal(approved.size, 49);
    assert.deepEqual(Object.keys(context.SC_UNIT_ARTWORK).sort(), [...approved.keys()].sort());
    assert.equal(new Set(approved.values()).size, 49);
    assert.equal(fs.readdirSync(path.join(mod, "scripts/units")).filter((file) => file.endsWith(".js")).length, 49);

    for (const [id, stem] of approved)
    {
        const unit = { getUnitID: () => id, loadSpriteV2: (...args) => idle.push(args) };
        const map = {};
        const hasOutline = registered.has(stem);
        const hasWalk = registered.has(stem + "+walk+mask");
        context.SC_loadUnitArtwork(unit, map);
        assert.ok(registered.has(stem + "+mask"), id);
        assert.deepEqual(idle.splice(0), [[stem + "+mask", "matrix"], ...(hasOutline ? [[stem, "outline"]] : [])], id);
        assert.deepEqual(energy.splice(0), [id]);
        assert.equal(context.SC_walkUnitArtwork({ getTargetUnit: () => unit }, map), animation);
        const scale = context.SC_UNIT_ARTWORK[id][1];
        const expected = hasWalk ? [[stem + "+walk+mask", "matrix", scale]] : [];
        if (hasOutline && hasWalk)
        {
            assert.ok(registered.has(stem + "+walk"), id);
            expected.push([stem + "+walk", "outline", scale]);
        }
        assert.deepEqual(walk.splice(0), expected, id);
        assert.equal(hasWalk, id !== "SC_FORCE_FIELD");
    }
});

test("battle variant lookup leaves other native tables alone and restores the original on error", () =>
{
    const original = (player, table) => [player, table];
    const context = vm.createContext({ Global: { getArmyNameFromPlayerTable: original } });
    vm.runInContext(script, context);
    const armyData = [["os", "os"]];
    const other = [["bh", "bh"]];
    const player = {};
    const base = {
        armyData,
        loadStandingAnimation()
        {
            const lookup = context.Global.getArmyNameFromPlayerTable;
            assert.equal(lookup(player, armyData), "gs");
            assert.deepEqual(lookup(player, other), [player, other]);
            throw new Error("test native battle failure");
        },
    };
    const animation = context.SC_fixedBattleArmy(base, "gs");
    assert.throws(() => animation.loadStandingAnimation(), /test native battle failure/);
    assert.equal(context.Global.getArmyNameFromPlayerTable, original);
});
