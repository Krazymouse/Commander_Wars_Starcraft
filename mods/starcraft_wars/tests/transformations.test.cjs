const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");
const forms = [
    ["ACTION_SC_LAND", "SC_VIKING_FIGHTER", "SC_VIKING_ASSAULT", 2, true],
    ["ACTION_SC_TAKE_OFF", "SC_VIKING_ASSAULT", "SC_VIKING_FIGHTER", 0, true],
    ["ACTION_SC_SIEGE", "SC_SIEGE_TANK_TANK", "SC_SIEGE_TANK_SIEGE", 0, true],
    ["ACTION_SC_UNSIEGE", "SC_SIEGE_TANK_SIEGE", "SC_SIEGE_TANK_TANK", 2, false],
];

function fixture(form, moving)
{
    const origin = { x: 0, y: 1 };
    const destination = moving ? { x: 1, y: 1 } : origin;
    const state = { id: form, hp: 7.3, ammo: 2, fuel: 47, moved: false, point: origin,
        owner: { isAlly: (other) => other === "ally" }, name: "Named unit", animations: [] };
    const tile = { id: "PLAINS", terrain: "PLAINS", base: "PLAINS", occupant: null, buildingOwner: "enemy" };
    const terrain = {
        getID: () => tile.id,
        getTerrainID: () => tile.terrain,
        getBaseTerrainID: () => tile.base,
        getUnit: () => tile.occupant,
        getBuilding: () => ({ getOwner: () => tile.buildingOwner }),
    };
    const map = { getCurrentViewPlayer: () => null, onMap: (x) => x >= 0, getTerrain: () => terrain, getCurrentPlayer: () => state.owner };
    const unit = {
        getUnitID: () => state.id,
        getOwner: () => state.owner,
        getHasMoved: () => state.moved,
        getBaseMovementCosts: () => action.movementCost,
        getHp: () => state.hp,
        getAmmo1: () => state.ammo,
        getFuel: () => state.fuel,
        setHp: (hp) => { state.hp = hp; },
        setAmmo1: (ammo) => { state.ammo = ammo; },
        setFuel: (fuel) => { state.fuel = fuel; },
        setHasMoved: (moved) => { state.moved = moved; },
        transformUnit: (id) => Object.assign(state, { id, hp: 10, ammo: 6, fuel: 99, moved: false }),
    };
    const action = {
        getTargetUnit: () => unit,
        getTarget: () => origin,
        getActionTarget: () => destination,
        movementCost: moving ? 3 : 0,
        getMovementTarget: () => null,
    };

    const context = vm.createContext({
        SC_refreshZergIcons: () => {},
        SC_createArmedUnit: () => ({}), RECON: {},
        qsTr: (name) => name,
        SC_isInStasis: () => false,
        MOVEMENTTABLE: {
            getMovementpointsFromTable: (t, table) => table.find(([id]) => id === t.getID())?.[1] ?? -1,
        },
        UNIT: {
            moveUnit: (u, a) => {
                assert.equal(u, unit);
                assert.equal(state.id, form);
                state.point = a.getActionTarget();
                state.fuel -= a.movementCost;
            },
        },
        Global: {
            [form]: { doWalkingAnimation: () => state.animations.push(state.id) },
        },
    });
    const files = [
        path.join(repo, "resources/scripts/general/action.js"),
        path.join(repo, "resources/scripts/movementtables/move_tire_b.js"),
        ...["general/sc_terrain.js", "general/sc_unit_action.js", "general/sc_unit_artwork.js", "general/sc_transform_action.js", "units/sc_viking_assault.js",
            ...forms.map(([id]) => "actions/" + id + ".js")].map((file) => path.join(mod, "scripts", file)),
    ];
    for (const file of files)
    {
        vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
    }
    return { context, state, tile, map, action, origin, destination };
}

test("The four transformations use the origin form's movement and retain exact unit state", () =>
{
    for (const [id, from, to, ammo, moving] of forms)
    {
        const { context, state, map, action, destination } = fixture(from, moving);
        const owner = state.owner;
        state.ammo = ammo;
        assert.equal(context[id].canBePerformed(action, map), true, id);
        context[id].perform(action, map);
        assert.equal(state.id, to, id);
        assert.equal(state.point, destination, id);
        assert.equal(state.owner, owner, id);
        assert.equal(state.name, "Named unit", id);
        assert.equal(state.hp, 7.3, id);
        assert.equal(state.ammo, ammo, id);
        assert.equal(state.fuel, moving ? 44 : 47, id);
        assert.equal(state.moved, true, id);
        assert.deepEqual(state.animations, moving ? [from] : [], id);
        const [reverse] = forms.find(([, source]) => source === to);
        assert.equal(context[reverse].canBePerformed(action, map), false, id);
    }
});

test("Land uses the stock Tire B table with the approved water and mountain exclusions", () =>
{
    const { context, action, map, tile } = fixture("SC_VIKING_FIGHTER", true);
    for (const [id, terrain, base, buildingOwner, allowed] of [
        ["STREET", "STREET", "STREET", "enemy", true],
        ["FACTORY", "STREET", "STREET", "ally", true],
        ["BRIDGE1", "BRIDGE1", "RIVER", "enemy", true],
        ["BEACH", "BEACH", "SEA", "enemy", true],
        ["HARBOUR", "PLAINS", "SEA", "ally", false],
        ["RIVER", "RIVER", "RIVER", "enemy", false],
        ["ZDESTROYED_GATE_E_W", "PLAINS", "SNOW_MOUNTAIN", "enemy", false],
        ["WASTE_MOUNTAIN", "WASTE_MOUNTAIN", "WASTE_MOUNTAIN", "enemy", false],
        ["ZGATE_E_W", "PLAINS", "PLAINS", "enemy", false],
        ["ZGATE_E_W", "PLAINS", "PLAINS", "ally", true],
        ["TELEPORTTILE", "PLAINS", "PLAINS", "enemy", false],
    ])
    {
        Object.assign(tile, { id, terrain, base, buildingOwner });
        assert.equal(context.ACTION_SC_LAND.canBePerformed(action, map), allowed, id);
    }
});

test("Eligibility rejects invalid movement, occupied tiles, wrong forms and moving Un-Siege", () =>
{
    const { context, action, map, tile, state, origin, destination } = fixture("SC_VIKING_FIGHTER", true);
    const land = context.ACTION_SC_LAND;
    assert.equal(land.canBePerformed(action, map), true);
    assert.equal(land.canBePerformed({ ...action, getTargetUnit: () => null }, map), false);
    action.movementCost = -1;
    assert.equal(land.canBePerformed(action, map), false);
    action.movementCost = 3;
    assert.equal(land.canBePerformed({ ...action, getMovementTarget: () => ({}) }, map), false);
    assert.equal(land.canBePerformed({ ...action, getActionTarget: () => ({ x: -1, y: 0 }) }, map), false);
    assert.equal(context.ACTION_SC_TAKE_OFF.canBePerformed(action, map), false);
    tile.occupant = {};
    land.perform(action, map);
    assert.equal(state.id, "SC_VIKING_FIGHTER");
    assert.equal(state.point, origin);
    assert.equal(state.moved, false);
    tile.occupant = null;
    tile.terrain = "SEA";
    land.perform(action, map);
    assert.equal(state.point, origin);
    state.id = "SC_SIEGE_TANK_SIEGE";
    assert.notEqual(origin, destination);
    assert.equal(context.ACTION_SC_UNSIEGE.canBePerformed(action, map), false);
});

test("Viking transitions queue after travel and restore the destination form", () =>
{
    for (const [id, from] of forms.slice(0, 2))
    {
        for (const moving of [false, true])
        {
            const { context, state, action, map, tile, destination } = fixture(from, moving);
            const unit = action.getTargetUnit();
            const layers = [], data = [];
            let index, queued, restored;
            const effect = {
                writeDataInt32: value => data.push(value),
                seekBuffer: () => { index = 0; },
                readDataInt32: () => data[index++],
                addTweenWait: ms => assert.equal(ms, 13 * 115),
                setStartOfAnimationCall: (name, fn) => { effect.start = () => context[name][fn](effect, map); },
                setEndOfAnimationCall: (name, fn) => { effect.end = () => context[name][fn](effect, map); },
            };
            context.Global[from].doWalkingAnimation = () => ({ queueAnimation: e => { queued = e; } });
            context.GameEnums = { Recoloring_Matrix: "team", Recoloring_None: "fixed" };
            context.GameAnimationFactory = { createAnimation(m, x, y, delay) {
                assert.equal(m, map);
                assert.deepEqual([x, y, delay], [destination.x, destination.y, 115]);
                return effect;
            } };
            map.getCurrentViewPlayer = () => state.owner;
            Object.assign(unit, {
                getX: () => state.point.x, getY: () => state.point.y, isStealthed: () => false,
                resetSprites: () => layers.push("reset"), loadSpriteV2: (...args) => layers.push(args),
                updateSprites: () => { restored = state.id; },
            });
            context[id].perform(action, map);
            assert.equal(queued, moving ? effect : undefined);
            assert.deepEqual(layers, []);
            tile.occupant = unit;
            effect.start();
            const stem = "sc_art_viking_assault+" + (id === "ACTION_SC_LAND" ? "landing" : "takeoff");
            assert.deepEqual(layers, ["reset", [stem + "+mask", "team", true, 115], [stem, "fixed", true, 115]]);
            effect.end();
            assert.equal(restored, state.id);
        }
    }
});
