const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "../scripts");
const energyUsers = [
    "MEDIC", "MEDIVAC", "GHOST", "BANSHEE", "SENTRY", "HIGH_TEMPLAR",
    "ARBITER", "QUEEN", "INFESTOR", "VIPER", "OVERSEER", "NYDUS_NETWORK",
];
const abilityCosts = {
    HEAL: 50, MEDIVAC_HEAL: 50, RESUPPLY: 50, CLOAK: 50, DECLOAK: 0,
    PSIONIC_STORM: 100, GUARDIAN_SHIELD: 100, FORCE_FIELD: 100, RECALL: 150, STASIS_FIELD: 200,
    TRANSFUSION: 50, FUNGAL_GROWTH: 100, ABDUCT: 100, CONTAMINATE: 150,
    NEURAL_PARASITE: 200, BLINDING_CLOUD: 200, CONSUMPTION: 0, SPAWN_NYDUS_WORM: 200,
    SPAWN_BROODLING: 0, NYDUS_UNLOAD: 0, TRANSFER: 0, TACTICAL_JUMP: 0,
};

function fixture()
{
    const owner = {};
    const point = (x, y) => ({x, y});
    const map = {
        getCurrentPlayer: () => owner, getImageSize: () => 32, onMap: (x, y) => x >= 0 && y >= 0 && x < 9 && y < 9,
        getTerrain: () => ({getUnit: () => null}),
    };
    const context = vm.createContext({
        qsTr: (s) => s, ACTION: {isEmptyFieldAndHasNotMoved: (action, unit) => !unit.spent},
        UNIT: {moveUnit() {}}, SC_isInStasis: () => false, SC_installStasisTurnHook() {},
        SC_zergEnemy: (caster, target) => !!target, SC_abductTarget: (target, point) => target.moveUnitToField(point.x, point.y), SC_visibleTo: () => true,
        SC_unitResearch: (unit, key) => unit.upgrades.has(key), Qt: {point},
        SC_NYDUS_IDS: ["SC_NYDUS_NETWORK", "SC_NYDUS_WORM"],
    });
    context.Global = context;
    const load = (file) => vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context);
    load("general/sc_energy.js");
    load("general/sc_unit_action.js");
    load("general/sc_unit_artwork.js");
    load("general/sc_cloak.js");
    for (const id of [...Object.keys(abilityCosts), "ABILITIES"])
    {
        load("actions/ACTION_SC_" + id + ".js");
    }

    function unit(id, seeds = {})
    {
        const entries = new Map(Object.entries(seeds));
        const variables = {
            getVariable: (key) => entries.has(key) ? {readDataInt32: () => entries.get(key)} : null,
            createVariable: (key) => ({writeDataInt32: (n) => entries.set(key, n)}),
            deleteVariable: (key) => entries.delete(key),
        };
        return {
            entries, cargo: [], icons: new Map(), iconWrites: 0, upgrades: new Set(), spent: false, hidden: false,
            getUnitID: () => "SC_" + id, getVariables: () => variables, getMap: () => map, getOwner: () => owner,
            getLoadedUnitCount() { return this.cargo.length; }, getLoadedUnit(index) { return this.cargo[index]; },
            getCapturePoints: () => 0, setHidden(value) { this.hidden = value; }, setHasMoved(value) { this.spent = value; },
            loadIcon(id, x, y) { this.icons.set(id, [x, y]); ++this.iconWrites; },
            unloadIcon(id) { this.icons.delete(id); },
        };
    }

    return {context, map, point, unit};
}

test("all energy users have the approved starting energy, increments, icon placement and regeneration", () =>
{
    const {context, unit} = fixture();
    assert.deepEqual(Array.from(context.SC_ENERGY_UNITS).sort(), energyUsers.map((id) => "SC_" + id).sort());
    for (const id of energyUsers)
    {
        const caster = unit(id);
        const network = id === "NYDUS_NETWORK";
        context.SC_restoreUnitEnergy(caster);
        assert.equal(context.SC_getEnergy(caster), network ? 200 : 100);
        assert.equal(context.SC_energyRegeneration(caster), network ? 0 : 25);
        for (let segment = 0; segment <= 8; ++segment)
        {
            context.SC_setEnergy(caster, segment * 25);
            assert.deepEqual([...caster.icons], [[`sc_energy_${segment}`, [8, 2]]]);
            const writes = caster.iconWrites;
            context.SC_setEnergy(caster, segment * 25);
            assert.equal(caster.iconWrites, writes);
        }
        context.SC_setEnergy(caster, 211);
        assert.equal(context.SC_getEnergy(caster), 200);
    }
    for (const [id, upgrade] of [["ARBITER", "CORE"], ["HIGH_TEMPLAR", "AMULET"]])
    {
        const caster = unit(id);
        caster.upgrades.add(upgrade);
        assert.equal(context.SC_energyRegeneration(caster), 50);
    }
    assert.equal(context.SC_energyInformation(unit("NYDUS_NETWORK")),
        "Energy: 200/200\nRegeneration: None\nRecharge: Nydus Network CO Power");
    const worm = unit("NYDUS_WORM");
    context.SC_restoreUnitEnergy(worm);
    assert.equal(worm.icons.size, 0);

    const atlas = path.resolve(root, "../images/units");
    for (let state = 0; state <= 8; ++state)
    {
        const png = fs.readFileSync(path.join(atlas, `sc_energy_${state}.png`));
        assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [48, 15]);
    }
});

test("legacy energy migrates once through nested cargo and converts old Nydus charge separately", () =>
{
    const {context, unit} = fixture();
    const carrier = unit("NYDUS_NETWORK", {sc_energy: 1});
    const transport = unit("OVERLORD");
    const caster = unit("VIPER", {sc_energy: 47, sc_neural_original_owner: 2});
    transport.cargo.push(caster);
    carrier.cargo.push(transport);
    const depleted = unit("NYDUS_NETWORK", {sc_energy: 0});
    assert.equal(context.SC_getEnergy(caster), 75);
    for (let i = 0; i < 2; ++i)
    {
        context.SC_restoreUnitEnergy(carrier);
        context.SC_restoreUnitEnergy(depleted);
        assert.equal(context.SC_getEnergy(carrier), 200);
        assert.equal(context.SC_getEnergy(depleted), 0);
        assert.equal(context.SC_getEnergy(caster), 75);
    }
    assert.deepEqual(Object.fromEntries(caster.entries), {sc_neural_original_owner: 2, sc_energy_v11: 75});
    assert.deepEqual(Object.fromEntries(carrier.entries), {sc_energy_v11: 200});
});

test("all menu cost labels are derived from the approved ability costs", () =>
{
    const {context} = fixture();
    for (const [id, cost] of Object.entries(abilityCosts))
    {
        assert.match(context["ACTION_SC_" + id].getAbilityLabel(), new RegExp(`^[^(]+ \\(${cost}\\)$`), id);
    }
});

test("Cloak upkeep follows regeneration exactly and leaves a successfully paid empty unit cloaked", () =>
{
    const {context, map, unit} = fixture();
    const reveals = [];
    context.SC_GHOST = { showCloak: caster => reveals.push(caster.getUnitID()) };
    for (const id of ["GHOST", "BANSHEE"])
    {
        const caster = unit(id);
        caster.upgrades.add("CLOAKING");
        context.SC_setEnergy(caster, 150);
        context.SC_setGhostCloak(caster, true);
        for (const [next, hidden] of [[125, true], [100, true], [75, true], [50, true], [25, true], [0, true], [25, false]])
        {
            context.SC_setEnergy(caster, context.SC_getEnergy(caster) + context.SC_energyRegeneration(caster));
            context.SC_tickCloak(caster, map);
            assert.equal(context.SC_getEnergy(caster), next);
            assert.equal(caster.hidden, hidden);
        }
        assert.equal(caster.hidden, false);
    }
    assert.deepEqual(reveals, ["SC_GHOST", "SC_BANSHEE"]);
});

test("the native submenu preserves two target steps and rejects unaffordable or unrelated payloads", () =>
{
    const {context, map, point, unit} = fixture();
    const caster = unit("VIPER");
    context.SC_VIPER = {abilities: ["ACTION_SC_ABDUCT", "ACTION_SC_BLINDING_CLOUD"]};
    const target = unit("GHOST");
    target.getOwner = () => ({});
    target.getBaseMovementCosts = () => 1;
    context.SC_zergEnemy = (caster, target) => !!target;
    context.SC_castTarget = (action, map, point) => point.x === 4 && point.y === 3 ? target : null;
    map.getTerrain = (x, y) => ({getUnit: () => x === 4 && y === 3 ? target : null});
    let landed;
    target.moveUnitToField = (x, y) => { landed = point(x, y); };
    const menu = context.ACTION_SC_ABILITIES;
    function payload(step, data = [])
    {
        let index = 0;
        return {
            getInputStep: () => step, getTargetUnit: () => caster, getTarget: () => point(2, 2),
            getActionTarget: () => point(2, 2), startReading: () => { index = 0; },
            readDataString: () => data[index++], readDataInt32: () => data[index++],
        };
    }
    const rows = [];
    menu.getStepData(payload(0), {addData: (...row) => rows.push(row)}, map);
    assert.deepEqual(rows.map(([text, , , , enabled]) => [text, enabled]), [
        ["Abduct (100)", true], ["Blinding Cloud (200)", false],
    ]);
    menu.perform(payload(1, ["ACTION_SC_CONSUMPTION"]), map);
    menu.perform(payload(2, ["ACTION_SC_BLINDING_CLOUD", 4, 3]), map);
    menu.perform(payload(3, ["ACTION_SC_ABDUCT", 4, 3, 8, 8]), map);
    assert.equal(context.SC_getEnergy(caster), 100);
    assert.equal(caster.spent, false);
    const points = [];
    const data = {setColor() {}, addPoint(p) { points.push(p); }};
    menu.getStepData(payload(2, ["ACTION_SC_ABDUCT", 4, 3]), data, map);
    assert.ok(points.some((p) => p.x === 2 && p.y === 3));
    menu.perform(payload(3, ["ACTION_SC_ABDUCT", 4, 3, 2, 3]), map);
    assert.deepEqual(landed, point(2, 3));
    assert.equal(context.SC_getEnergy(caster), 0);
    assert.equal(caster.spent, true);
});
