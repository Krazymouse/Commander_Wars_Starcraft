const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const mod = path.resolve(__dirname, "..", "scripts");
const source = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../../..");

function fixture(width = 8, height = 4)
{
    const animations = [];
    const music = [];
    function Animation(kind, value)
    {
        this.queueAnimationBuilder = () => {};
        this.displayAnimation = () => animations.push(["display", value]);
        animations.push([kind, value]);
    }
    const enums = {
        PowerMode_Off: 0, PowerMode_Power: 1, PowerMode_Superpower: 2, PowerMode_Tagpower: 3,
        RocketTarget_HpLowMoney: 0, RocketTarget_HpHighMoney: 1, RocketTarget_Money: 2,
        PowerGainMode_Money: 0, PowerGainZone_Global: 1,
    };
    const context = vm.createContext({
        qsTr: (s) => s,
        GameEnums: enums,
        audio: {addMusic: (...track) => music.push(track)},
        DIALOG_ANIMATION_BUILDER: function(co, mode) { Animation.call(this, "dialog", mode); },
        MISSILE_ANIMATION_BUILDER: function(x, y) { Animation.call(this, "missile", [x, y]); },
    });
    const files = [path.join(source, "resources/scripts/general/co.js"),
        ...["general/sc_co_power", "general/sc_co_music", "general/sc_immortal_barrier", "general/sc_fixed_damage", "general/sc_stasis", "general/sc_research", "general/sc_research_status",
            "cos/co_sc_raynor", "cos/co_sc_artanis", "cos/co_sc_kerrigan"].map((f) => path.join(mod, f + ".js"))];
    for (const file of files)
    {
        vm.runInContext(fs.readFileSync(file, "utf8"), context, {filename: file});
    }

    const tiles = Array.from({length: height}, () => Array.from({length: width}, () => ({
        unit: null, building: null,
        getUnit() { return this.unit; },
        getBuilding() { return this.building; },
    })));
    const rules = {
        getParallelCos: () => false,
        getEnableDayToDayCoAbilities: () => true,
        getCoGlobalD2D: () => true,
        getPowerGainMode: () => enums.PowerGainMode_Money,
        getPowerGainZone: () => enums.PowerGainZone_Global,
        getPowerUsageReduction: () => 0.1,
    };
    const own = {funds: 5000, vision: [], addVisionField(...field) { this.vision.push(field); },
        addFunds(amount) { this.funds += amount; }};
    const ally = {};
    const enemy = {};
    const map = {
        getGameRules: () => rules,
        onMap: (x, y) => x >= 0 && x < width && y >= 0 && y < height,
        getMapWidth: () => width,
        getMapHeight: () => height,
        getTerrain: (x, y) => tiles[y][x],
    };
    const co = {
        mode: enums.PowerMode_Off, filled: 0, primary: true,
        getOwner: () => own, getMap: () => map,
        getIsCO0() { return this.primary; },
        getPowerMode() { return this.mode; },
        getPowerFilled() { return this.filled; },
        setPowerFilled(n) { this.filled = n; },
        getPowerUsed: () => 0,
        getPowerChargeBonus: () => 0,
    };
    function unit(id, owner = own, opts = {})
    {
        return {
            hp: 10, acted: true, ammo: 2, fuel: 42, capture: 10, energy: 17, stasis: 0, ...opts,
            getUnitID: () => "SC_" + id,
            getOwner: () => owner,
            getHp() { return this.hp; },
            setHp(hp) { this.hp = hp; },
            setHasMoved(moved) { this.acted = moved; },
            getVariables() { return {getVariable: () => ({readDataInt32: () => this.stasis})}; },
        };
    }
    function place(x, y, id, owner, opts)
    {
        return tiles[y][x].unit = unit(id, owner, opts);
    }
    function building(x, y, owner, id = "FACTORY")
    {
        tiles[y][x].building = {getBuildingID: () => id, getOwner: () => owner};
    }
    return {raynor: context.CO_SC_RAYNOR, artanis: context.CO_SC_ARTANIS, kerrigan: context.CO_SC_KERRIGAN,
        animations, music, enums, own, ally, enemy, map, co, place, building, unit};
}

test("each active commander queues the correct normal or power theme", () =>
{
    const {raynor, artanis, kerrigan, co, map, enums, music} = fixture();
    for (const [name, commander, normalLoop, powerLoop] of [["raynor", raynor, 1200, 1500],
        ["artanis", artanis, 1500, 1200], ["kerrigan", kerrigan, 1500, 1500]])
    {
        for (const mode of [enums.PowerMode_Off, enums.PowerMode_Power, enums.PowerMode_Superpower,
            enums.PowerMode_Tagpower, enums.PowerMode_Off])
        {
            co.mode = mode;
            const power = mode !== enums.PowerMode_Off;
            const filename = name + (power ? "_power" : "") + ".ogg";
            commander.loadCOMusic(co, map);
            assert.deepEqual(music.splice(0), [["resources/music/cos/starcraft_wars/" + filename,
                power ? powerLoop : normalLoop]]);
            assert.equal(fs.readFileSync(path.join(mod, "../music/cos/starcraft_wars", filename))
                .toString("ascii", 0, 4), "OggS");
        }
        co.primary = false;
        commander.loadCOMusic(co, map);
        assert.deepEqual(music, []);
        co.primary = true;
    }
});

test("all three commanders gain 2.5x native combat charge", () =>
{
    const {raynor, artanis, kerrigan, co, map} = fixture();
    for (const commander of [raynor, artanis, kerrigan])
    {
        co.filled = 0;
        commander.gainPowerstar(co, 10000, 0, 0, 5, false, false, map);
        assert.equal(co.filled, 1.25);
        commander.gainPowerstar(co, 30000, 0, 0, 5, true, false, map);
        assert.equal(co.filled, 8.75);
        co.filled = 0;
        co.getPowerUsed = () => 2;
        commander.gainPowerstar(co, 10000, 0, 0, 5, true, false, map);
        assert.ok(Math.abs(co.filled - 2.5 / 1.2) < 1e-10);
        co.getPowerUsed = () => 0;
    }
});

test("Stimpack refreshes only eligible deployed units above 2 HP and leaves their other state intact", () =>
{
    const {raynor, co, map, place, unit, own, ally, enemy, animations, enums} = fixture();
    const marine = place(0, 0, "MARINE", own, {hp: 2.125});
    const firebat = place(1, 0, "FIREBAT", own, {hp: 7.375, acted: false});
    const marauder = place(2, 0, "MARAUDER", own, {stasis: 1});
    const cargo = unit("MARINE");
    const skipped = [place(3, 0, "MARINE", own, {hp: 2}),
        place(4, 0, "FIREBAT", own, {hp: 1.9}), place(5, 0, "MARAUDER", own, {stasis: 2}),
        place(6, 0, "MEDIC"), place(7, 0, "VIKING_ASSAULT"),
        place(0, 1, "MARINE", enemy), place(1, 1, "MARINE", ally), cargo];
    place(2, 1, "ARBITER", own, {cargo: [cargo]});
    const before = skipped.map((u) => u.hp);
    raynor.activateSuperpower(co, enums.PowerMode_Superpower, map);
    assert.deepEqual([marine.hp, firebat.hp, marauder.hp], [0.125, 5.375, 8]);
    for (const u of [marine, firebat, marauder])
    {
        assert.deepEqual([u.acted, u.ammo, u.fuel, u.capture, u.energy], [false, 2, 42, 10, 17]);
    }
    assert.deepEqual(skipped.map((u) => u.hp), before);
    assert.ok(skipped.every((u) => u.acted));
    assert.deepEqual(animations, [["dialog", 2], ["display", 2]]);
});

test("Orbital Command tries each qualifying Factory on its exact tile and pays for successful spawns only", () =>
{
    const {raynor, co, map, place, building, own, enemy, ally, enums} = fixture();
    [own, enemy, ally, null, enemy].forEach((owner, x) => building(x, 0, owner));
    const occupied = place(4, 0, "OBSERVER", ally, {hidden: true});
    building(5, 0, enemy, "AIRPORT");
    building(6, 0, enemy, "HARBOUR");
    building(7, 0, own, "TOWN");
    building(0, 1, own);
    const attempts = [];
    map.spawnUnit = (x, y, id, player, range) =>
    {
        attempts.push([x, y, id, player, range]);
        // Simulate native exhaustion of the unit limit after two deployments.
        return attempts.length <= 2 ? place(x, y, "MARINE") : null;
    };
    raynor.activatePower(co, map);
    assert.deepEqual(attempts, [[0, 0], [1, 0], [2, 0], [0, 1]]
        .map(([x, y]) => [x, y, "SC_MARINE", own, 0]));
    assert.equal(own.funds, 7000);
    assert.equal(own.vision.length, map.getMapWidth() * map.getMapHeight());
    assert.deepEqual(own.vision[0], [0, 0, 1, true]);
    assert.deepEqual(own.vision.at(-1), [map.getMapWidth() - 1, map.getMapHeight() - 1, 1, true]);
    assert.ok(!enemy.vision && !ally.vision);
    assert.deepEqual([0, 1].map((x) => {
        const marine = map.getTerrain(x, 0).getUnit();
        return [marine.hp, marine.acted, marine.getOwner()];
    }), [[10, false, own], [10, false, own]]);
    assert.equal(map.getTerrain(1, 0).getBuilding().getOwner(), enemy);
    assert.equal(map.getTerrain(4, 0).getUnit(), occupied);
    assert.equal(map.getTerrain(2, 0).getUnit(), null);
});

test("Orbital Command with no qualifying Factory grants no funds", () =>
{
    const {raynor, co, map, building, own, enums} = fixture();
    building(0, 0, null);
    map.spawnUnit = () => assert.fail("spawn attempted for neutral Factory");
    raynor.activatePower(co, map);
    assert.equal(own.funds, 5000);
});

test("Swift Retribution activates without launching missiles or refreshing existing units", () =>
{
    const {artanis, own, co, map, place, animations} = fixture();
    const existing = place(2, 2, "ZEALOT");
    own.getRockettarget = () => assert.fail("Swift Retribution requested an orbital target");
    assert.equal(artanis.getPowerName(), "Swift Retribution");
    assert.equal(artanis.getSuperPowerName(), "Orbital Strikes");
    artanis.activatePower(co, map);
    assert.equal(existing.acted, true);
    assert.equal(existing.hp, 10);
    assert.deepEqual(animations, [["dialog", 1], ["display", 1]]);
});

test("Orbital Strikes gets all native centers before damage and clips the cross at map edges", () =>
{
    const {artanis, co, map, own, ally, enemy, place, animations} = fixture();
    const hidden = place(0, 0, "OBSERVER", enemy, {hidden: true, hp: 0.75});
    const enemyAir = place(0, 1, "VIKING_FIGHTER", enemy);
    const friend = place(1, 0, "IMMORTAL", own, {hp: 8.5});
    const allied = place(1, 1, "FIREBAT", ally, {hp: 2});
    const outside = place(2, 2, "PHOENIX", enemy);
    const jumping = place(2, 1, "BATTLECRUISER", enemy, {hp: 6});
    const modes = [];
    own.getRockettarget = (radius, damage, penalty, mode) =>
    {
        assert.deepEqual([radius, damage, penalty, enemyAir.hp], [1, 3, 1.2, 10]);
        modes.push(mode);
        return [{x: 0, y: 0}, {x: 0, y: 0}, {x: 1, y: 1}][mode];
    };
    artanis.activateSuperpower(co, 2, map);
    assert.deepEqual(modes, [0, 1, 2]);
    assert.deepEqual([hidden.hp, enemyAir.hp, friend.hp, allied.hp, outside.hp, jumping.hp], [0.75, 1, 1, 1, 10, 6]);
    assert.deepEqual(animations, [["dialog", 2], ["missile", [0, 0]], ["missile", [0, 0]],
        ["missile", [1, 1]], ["display", 2]]);
});

test("Orbital Strikes ignores unavailable and out-of-map centers", () =>
{
    const {artanis, co, map, own, animations} = fixture();
    own.getRockettarget = (r, d, p, mode) => [null, {x: -1, y: -1}, {x: 8, y: 0}][mode];
    artanis.activateSuperpower(co, 2, map);
    assert.deepEqual(animations, [["dialog", 2], ["display", 2]]);
});

test("power firepower and regular defense apply only to owned units while the native CO mode is active", () =>
{
    const {raynor, artanis, co, map, own, ally, unit, enums} = fixture();
    const owned = unit("ARCHON", own);
    const allied = unit("MARINE", ally);
    const get = (commander, u) => [commander.getOffensiveBonus(co, u),
        commander.getDeffensiveBonus(co, allied, 0, 0, u)];
    for (const mode of Object.values(enums).slice(0, 4))
    {
        co.mode = mode;
        const standard = mode === enums.PowerMode_Off ? 0 : 10;
        assert.deepEqual(get(raynor, owned), [standard, standard]);
        assert.deepEqual(get(artanis, owned), [standard, standard]);
        assert.deepEqual(get(artanis, allied), [0, 0]);
    }
    co.primary = false;
    assert.deepEqual(get(artanis, owned), [0, 0]);
    map.getGameRules().getParallelCos = () => true;
    assert.deepEqual(get(artanis, owned), [10, 10]);
});


test("Guardian Shield triggers at exact HP 4, stacks with powers, and respects owner and day-to-day rules", () =>
{
    const {artanis, co, map, own, ally, unit, enums} = fixture();
    const u = unit("ZEALOT", own);
    const defense = v => artanis.getDeffensiveBonus(co, null, 0, 0, v);
    for (const [mode, base] of [[enums.PowerMode_Off, 0], [enums.PowerMode_Power, 10], [enums.PowerMode_Superpower, 10], [enums.PowerMode_Tagpower, 10]])
    {
        co.mode = mode;
        for (const [hp, bonus] of [[5, 0], [4.01, 0], [4, 10], [2, 10]])
        {
            u.hp = hp;
            assert.equal(defense(u), base + bonus);
        }
        assert.equal(defense(unit("ZEALOT", ally, {hp: 2})), 0);
    }
    map.getGameRules().getEnableDayToDayCoAbilities = () => false;
    assert.equal(defense(u), 10);
    co.mode = enums.PowerMode_Off;
    assert.equal(defense(u), 0);
});

test("Stimpack grants thirty firepower to combat infantry and stacks with Mercenary Munitions", () =>
{
    const {raynor, co, own, ally, unit, enums} = fixture();
    own.getCO = i => i === 0 ? co : null;
    co.getCoID = () => "CO_SC_RAYNOR";
    let upgrade = 0;
    own.getVariables = () => ({getVariable: () => ({readDataInt32: () => upgrade})});
    for (const id of ["MARINE", "FIREBAT", "MARAUDER", "GHOST", "REAPER"])
    {
        const u = unit(id, own);
        for (const [mode, base] of [[enums.PowerMode_Off, 0], [enums.PowerMode_Power, 10], [enums.PowerMode_Superpower, 30], [enums.PowerMode_Tagpower, 30]])
        {
            co.mode = mode;
            upgrade = 0;
            assert.equal(raynor.getOffensiveBonus(co, u), base);
            upgrade = 1;
            assert.equal(raynor.getOffensiveBonus(co, u), base + 15);
        }
    }
    assert.equal(raynor.getOffensiveBonus(co, unit("GOLIATH", own)), 10);
    assert.equal(raynor.getOffensiveBonus(co, unit("MARINE", ally)), 0);
});


test("Lucky Cowboy matches Nell's global +10 luck without inheriting her CO zone or power bonuses", () =>
{
    const {raynor, co, map, own, ally, enemy, unit, enums} = fixture();
    const marine = unit("MARINE", own), ship = unit("BATTLECRUISER", own);
    const luck = u => raynor.getBonusLuck(co, u, 0, 0, map);
    for (const mode of [enums.PowerMode_Off, enums.PowerMode_Power, enums.PowerMode_Superpower, enums.PowerMode_Tagpower])
    {
        co.mode = mode;
        assert.equal(luck(marine), 10);
        assert.equal(luck(ship), 10);
        assert.equal(luck(unit("MARINE", ally)), 0);
        assert.equal(luck(unit("MARINE", enemy)), 0);
        assert.equal(luck(null), 0);
    }
    map.getGameRules().getEnableDayToDayCoAbilities = () => false;
    assert.equal(luck(marine), 0);
    map.getGameRules().getEnableDayToDayCoAbilities = () => true;
    map.getGameRules().getCoGlobalD2D = () => false;
    assert.equal(luck(marine), 0);
    map.getGameRules().getCoGlobalD2D = () => true;
    co.primary = false;
    assert.equal(luck(marine), 0);
    map.getGameRules().getParallelCos = () => true;
    assert.equal(luck(marine), 10);
});
