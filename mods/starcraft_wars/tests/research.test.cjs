const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const scripts = path.join(__dirname, "../scripts");

function fixture()
{
    const context = vm.createContext({ACTION: {}, CO: {isActive: () => true}, GameEnums: {PowerMode_Off: 0, PowerMode_Power: 1, PowerMode_Superpower: 2, PowerMode_Tagpower: 3}, qsTr: (text) => text});
    for (const name of ["general/sc_zerg_status", "general/sc_research", "general/sc_energy", "actions/ACTION_SC_RESEARCH", "cos/co_sc_artanis", "cos/co_sc_raynor", "cos/co_sc_kerrigan"])
    {
        const file = path.join(scripts, name + ".js");
        vm.runInContext(fs.readFileSync(file, "utf8"), context, {filename: file});
    }
    const map = {current: null, getCurrentPlayer() { return this.current; }};
    function player(commander)
    {
        const data = new Map();
        const result = {
            funds: 10000, mode: 0,
            slots: [],
            getPlayerID: () => 0,
            getCO(slot) { return this.slots[slot] ?? null; },
            getFunds() { return this.funds; },
            addFunds(amount) { this.funds += amount; },
            getVariables() { return {
                getVariable: (id) => data.has(id) ? {readDataInt32: () => data.get(id)} : null,
                createVariable: (id) => ({writeDataInt32: (value) => data.set(id, value)}),
                deleteVariable: (id) => data.delete(id),
            }; },
        };
        result.slots.push({getCoID: () => commander, getOwner: () => result, getPowerMode: () => result.mode, getMap: () => map});
        return result;
    }
    const own = player("CO_SC_ARTANIS");
    const rival = player("CO_SC_ARTANIS");
    const raynor = player("CO_SC_RAYNOR");
    const kerrigan = player("CO_SC_KERRIGAN");
    map.current = own;
    const building = {id: "HARBOUR", owner: own, getOwner() { return this.owner; },
        getBuildingID() { return this.id; }, getVariables: () => ({getVariable: () => null})};
    const action = {
        target: null, step: 1, id: "SC_RESEARCH_CHARGE", cost: 4000,
        getTargetBuilding: () => building,
        getTargetUnit() { return this.target; },
        getInputStep() { return this.step; },
        startReading() {},
        readDataString() { return this.id; },
        getCosts() { return this.cost; },
    };
    function unit(owner, id = "SC_ZEALOT")
    {
        return {moved: true, getUnitID: () => id, getOwner: () => owner,
            setHasMoved(value) { this.moved = value; }, getMap: () => null};
    }
    function options()
    {
        const items = [];
        context.ACTION_SC_RESEARCH.getStepData(action, {addData: (...item) => items.push(item)}, map);
        return items;
    }
    return {context, own, rival, raynor, kerrigan, map, building, action, unit, options,
        research: context.ACTION_SC_RESEARCH, artanis: context.CO_SC_ARTANIS};
}

test("Harbour Research advertises the effect, affordability and completion", () =>
{
    const {own, rival, map, building, action, options, artanis, research} = fixture();
    assert.deepEqual(Array.from(artanis.getAdditionalBuildingActions(own.getCO(0), building)), ["ACTION_SC_RESEARCH"]);
    assert.equal(artanis.getAdditionalBuildingActions(rival.getCO(0), building).length, 0);
    assert.ok(research.canBePerformed(action, map));
    own.funds = 3999;
    assert.deepEqual(options().slice(0, 1), [[
        "Charge (4000) · Zealot move +1",
        "SC_RESEARCH_CHARGE", "repair", 4000, false,
    ]]);
    own.funds = 4000;
    assert.equal(options()[0][4], true);
    research.perform(action, map);
    assert.match(options()[0][0], /Done/);
    assert.equal(options()[0][4], false);
});

test("Research rejects wrong ownership, commander, target, cost, step, ID and duplicate", () =>
{
    const {own, rival, raynor, map, building, action, research} = fixture();
    for (const state of [{target: {}}, {step: 0}, {cost: 3999}, {id: "UNKNOWN"}])
    {
        research.perform({...action, ...state}, map);
        assert.equal(own.funds, 10000);
    }
    building.id = "FACTORY";
    research.perform(action, map);
    building.id = "HARBOUR";
    building.owner = rival;
    research.perform(action, map);
    building.owner = raynor;
    map.current = raynor;
    research.perform(action, map);
    assert.deepEqual([own.funds, rival.funds, raynor.funds], [10000, 10000, 10000]);
    building.owner = own;
    map.current = own;
    own.funds = 3999;
    research.perform(action, map);
    assert.equal(own.funds, 3999);
    own.funds = 10000;
    research.perform(action, map);
    research.perform(action, map);
    assert.equal(own.funds, 6000);
});

test("Charge applies once to current and future owned Zealots without refreshing them", () =>
{
    const {own, rival, action, map, unit, artanis, research} = fixture();
    const existing = unit(own);
    const movement = (entry) => artanis.getMovementpointModifier(own.getCO(0), entry);
    assert.equal(movement(existing), 0);
    research.perform(action, map);
    assert.deepEqual([movement(existing), movement(unit(own)), movement(unit(rival)),
        movement(unit(own, "SC_ADEPT")), existing.moved], [1, 1, 0, 0, true]);
    own.slots.push({getOwner: () => own, getCoID: () => "CO_SC_ARTANIS"});
    assert.equal(artanis.getMovementpointModifier(own.getCO(1), existing), 0);
});

test("immediate purchases require active Artanis ownership and do not affect other commanders", () =>
{
    const {context, own, rival, raynor, kerrigan, unit, artanis} = fixture();
    for (const mode of [0, 1, 2])
    {
        own.mode = rival.mode = raynor.mode = kerrigan.mode = mode;
        const purchases = [unit(own), unit(own, "SC_OBSERVER")];
        const foreign = [unit(rival), unit(raynor, "SC_MARINE"), unit(kerrigan, "SC_ZERGLING")];
        for (const entry of [...purchases, ...foreign])
        {
            artanis.buildedUnit(own.getCO(0), entry);
        }
        context.CO_SC_RAYNOR.buildedUnit?.(raynor.getCO(0), foreign[1]);
        context.CO_SC_KERRIGAN.buildedUnit?.(kerrigan.getCO(0), foreign[2]);
        assert.deepEqual(purchases.map((entry) => entry.moved), [mode === 0, mode === 0]);
        assert.deepEqual(foreign.map((entry) => entry.moved), [true, true, true]);
    }
});

test("all 23 registered upgrades match approved prices and commander-specific menus", () =>
{
    const {own, raynor, kerrigan, map, building, options} = fixture();
    const approved = [
        [own, ["Charge", "Apial Sensors", "Khaydarin Amulet", "Reaver Capacity", "Anion Pulse Crystals",
            "Singularity Charge", "Khaydarin Core", "Tectonic Destabilizers"], [4, 6, 7, 8, 10, 11, 12, 14], 72],
        [raynor, ["Concussive Shells", "Combat Drugs", "Rapid Deployment", "Ares-Class Targeting",
            "Mercenary Munitions", "Cloaking Field", "Tactical Jump"], [3, 6, 8, 8, 10, 12, 10], 57],
        [kerrigan, ["Glial Reconstitution", "Ventral Sacs", "Pneumatized Carapace", "Consumption",
            "Metabolic Boost", "Seismic Spines", "Grooved Spines", "Muscular Augments"], [5, 2, 6, 4, 6, 8, 7, 8], 46],
    ];
    const ids = [];
    for (const [player, names, prices, total] of approved)
    {
        map.current = building.owner = player;
        player.funds = 100000;
        const items = options();
        assert.deepEqual(items.map((entry) => entry[3]), prices.map((cost) => 1000 * cost));
        assert.equal(items.reduce((sum, entry) => sum + entry[3], 0), total * 1000);
        items.forEach((entry, index) => {
            assert.ok(entry[0].startsWith(names[index]));
            assert.ok(entry[4]);
            ids.push(entry[1]);
        });
    }
    assert.equal(new Set(ids).size, 23);
});

test("Artanis pays for distinct upgrades in one turn and starting resources apply only to purchases", () =>
{
    const {context, own, map, unit, action, research, artanis} = fixture();
    own.funds = 50000;
    const existing = unit(own, "SC_REAVER");
    const carried = unit(own, "SC_REAVER");
    for (const entry of [existing, carried])
    {
        Object.assign(entry, {ammo: 1, max: 2, getLoadedUnitCount: () => 0,
            setMaxAmmo1(value) { this.max = value; }, setAmmo1(value) { this.ammo = value; }});
    }
    const carrier = {getUnitID: () => "SC_WARP_PRISM", getLoadedUnitCount: () => 1, getLoadedUnit: () => carried};
    map.getUnits = () => ({size: () => 2, at: (i) => [existing, carrier][i]});
    function energyUser(id)
    {
        const u = unit(own, id);
        let value = 75;
        u.getVariables = () => ({getVariable: () => ({readDataInt32: () => value}),
            createVariable: () => ({writeDataInt32: (amount) => { value = amount; }})});
        return u;
    }
    const preexisting = energyUser("SC_HIGH_TEMPLAR");
    for (const [key, price] of [["AMULET", 7000], ["CORE", 12000], ["REAVER_CAPACITY", 8000]])
    {
        research.perform({...action, id: "SC_RESEARCH_" + key, cost: price}, map);
    }
    assert.equal(own.funds, 23000);
    assert.equal(context.SC_getEnergy(preexisting), 75);
    for (const entry of [existing, carried])
    {
        assert.deepEqual([entry.max, entry.ammo, entry.moved], [3, 1, true]);
    }
    for (const mode of [0, 1, 2])
    {
        own.mode = mode;
        const spent = mode === 0;
        const purchased = [energyUser("SC_HIGH_TEMPLAR"), energyUser("SC_ARBITER")];
        purchased.forEach((entry) => artanis.buildedUnit(own.getCO(0), entry));
        assert.deepEqual(purchased.map((entry) => [context.SC_getEnergy(entry), entry.moved]),
            [[200, spent], [200, spent]]);
        const newReaver = {...existing, ammo: 2, max: 2};
        artanis.buildedUnit(own.getCO(0), newReaver);
        assert.deepEqual([newReaver.max, newReaver.ammo, newReaver.moved], [3, 3, spent]);
    }
    assert.equal(preexisting.moved, true);
    assert.equal(existing.moved, true);
});

test("research modifiers remain unit-scoped and terrain inversion preserves regular defense", () =>
{
    const {context, own, rival, raynor, unit, artanis} = fixture();
    const enable = (player, key) => player.getVariables().createVariable("SC_RESEARCH_" + key).writeDataInt32(1);
    for (const key of ["ANION", "APIAL", "SINGULARITY", "TECTONIC"]) enable(own, key);
    for (const key of ["MERCENARY", "ARES"]) enable(raynor, key);
    context.SC_getPowerCombatBonus = () => 10;
    const r = context.CO_SC_RAYNOR, rco = raynor.getCO(0), aco = own.getCO(0);
    for (const id of ["SC_MARINE", "SC_FIREBAT", "SC_MARAUDER", "SC_REAPER", "SC_GHOST"])
    {
        assert.equal(r.getOffensiveBonus(rco, unit(raynor, id)), 25);
    }
    assert.equal(r.getOffensiveBonus(rco, unit(raynor, "SC_GOLIATH")), 10);
    const goliath = unit(raynor, "SC_GOLIATH");
    goliath.getBaseMaxRange = () => 2;
    assert.equal(r.getFirerangeModifier(rco, goliath), 1);
    goliath.getBaseMaxRange = () => 3;
    assert.equal(r.getFirerangeModifier(rco, goliath), 0);
    raynor.getVariables().createVariable("SC_RESEARCH_ARES").writeDataInt32(0);
    assert.equal(r.getFirerangeModifier(rco, goliath), -1);
    assert.equal(r.getFirerangeModifier(rco, unit(raynor, "SC_MARINE")), 0);
    assert.equal(artanis.getOffensiveBonus(aco, unit(own, "SC_PHOENIX")), 30);
    assert.equal(artanis.getFirerangeModifier(aco, unit(own, "SC_DRAGOON")), 1);
    assert.equal(artanis.getVisionrangeModifier(aco, unit(own, "SC_SCOUT")), 2);
    assert.equal(artanis.getVisionrangeModifier(rival.getCO(0), unit(rival, "SC_SCOUT")), 0);
    const rules = {getTerrainDefense: () => 10, getHpDefenseReduction: () => true};
    const tempest = unit(own, "SC_TEMPEST");
    for (let stars = 0; stars <= 4; ++stars)
    {
        const target = {...unit(rival), getTerrainDefense: () => stars, getHpRounded: () => 5};
        const modifier = artanis.getDeffensiveReduction(aco, tempest, 0, 0, target, 0, 2, false, null, 0,
            {getGameRules: () => rules});
        assert.equal(20 + stars * 5 - modifier, 20 - stars * 5);
    }
    const oddRules = {getTerrainDefense: () => 3, getHpDefenseReduction: () => true};
    const injured = {...unit(rival), getTerrainDefense: () => 1, getHpRounded: () => 5};
    const reduction = artanis.getDeffensiveReduction(aco, tempest, 0, 0, injured, 0, 2, false, null, 0,
        {getGameRules: () => oddRules});
    for (const regular of [-20, 0, 20, 40])
    {
        assert.equal(Math.trunc(regular + 1.5 - reduction), Math.trunc(regular - 1.5));
    }
});

test("compact Harbour labels preserve purchase options at narrow viewport widths", () =>
{
    const {context, kerrigan, map, building, options} = fixture();
    map.current = building.owner = kerrigan;
    context.settings = {getStageWidth: () => 640};
    kerrigan.funds = 20000;
    const entries = options();
    assert.equal(entries.length, 8);
    assert.equal(entries[2][0], "Pneumatized Carapace (6000)");
    assert.ok(entries.every((entry) => entry[0].length <= 40 && entry[4]));
});
