const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");
const actions = ["CREATE_SCARAB", "HEAL", "RESUPPLY", "PSIONIC_STORM", "RECALL", "STASIS_FIELD"];

function variables()
{
    const data = new Map();
    const access = (id) => ({
        readDataInt32: () => data.get(id),
        writeDataInt32: (value) => data.set(id, value),
    });
    return {
        getVariable: (id) => data.has(id) ? access(id) : null,
        createVariable: access,
        deleteVariable: (id) => data.delete(id),
    };
}

function fixture()
{
    const enumValues = { UnitType_Infantry: 1, UnitType_Ground: 2, UnitType_Hovercraft: 3, UnitType_Air: 4 };
    const point = (x, y) => ({ x, y });
    const units = [];
    const player = (team) => ({
        team, funds: 500,
        getFunds() { return this.funds; },
        addFunds(value) { this.funds += value; },
        isAlly(other) { return other.team === this.team; },
    });
    const a = player(1);
    const b = player(2);
    const ally = player(1);
    const order = [a, b, ally];
    let active = 0;
    const at = (x, y) => units.find((u) => u.position?.x === x && u.position?.y === y) ?? null;
    const mapVariables = variables();
    const map = {
        getCurrentPlayer: () => order[active],
        getVariables: () => mapVariables,
        getMapWidth: () => 8,
        getMapHeight: () => 8,
        onMap: (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8,
        getTerrain: (x, y) => ({ getUnit: () => at(x, y) }),
        getUnits: (owner) => {
            const owned = units.filter((u) => u.position && u.owner === owner);
            return { size: () => owned.length, at: (i) => owned[i] };
        },
    };

    const baseAction = {
        perform() {
            units.filter((u) => u.position && u.owner === order[active]).forEach((u) => { u.moved = false; });
            active = (active + 1) % order.length;
        },
    };
    const context = vm.createContext({
        GameEnums: enumValues, ACTION_NEXT_PLAYER: baseAction, qsTr: (s) => s, Qt: { point },
        Global: new Proxy({}, { get: () => ({ doWalkingAnimation: () => {} }) }),
        UNIT: { moveUnit: (u, action) => { u.position = action.getActionTarget(); u.fuel -= action.cost; } },
        ACTION_UNLOAD: {},
    });
    function load(file)
    {
        vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
    }
    load(path.join(repo, "resources/scripts/general/action.js"));
    for (const name of ["sc_energy", "sc_stasis", "sc_unit_action", "sc_targets", "sc_arbiter_transport", "sc_fixed_damage"])
    {
        load(path.join(mod, "scripts/general", name + ".js"));
    }
    for (const name of actions)
    {
        load(path.join(mod, "scripts/actions", "ACTION_SC_" + name + ".js"));
    }
    function add(id, x, y, opts = {})
    {
        const unit = {
            id, position: point(x, y), owner: a, type: enumValues.UnitType_Ground,
            hp: 10, fuel: 99, ammo: 0, max: 0, ammo2: 0, max2: 0, moved: false, hidden: false,
            movement: 5,
            vars: variables(), cargo: [], ...opts,
            getUnitID() { return this.id; },
            getUnitType() { return this.type; },
            getPosition() { return this.position; },
            getOwner() { return this.owner; },
            getHp() { return this.hp; },
            setHp(value) { this.hp = value; },
            getVariables() { return this.vars; },
            getAmmo1() { return this.ammo; },
            getMaxAmmo1() { return this.max; },
            setAmmo1(value) { this.ammo = value; },
            getAmmo2() { return this.ammo2; },
            getMaxAmmo2() { return this.max2; },
            setAmmo2(value) { this.ammo2 = value; },
            getWeapon1ID() { return this.max === 0 ? "" : "FIRST"; },
            getWeapon2ID() { return this.max2 === 0 ? "" : "SECOND"; },
            getBaseMovementCosts() { return 1; },
            setBaseMovementPoints(value) { this.movement = value; },
            getHasMoved() { return this.moved; },
            setHasMoved(value) { this.moved = value; },
            isStealthed(owner) { return this.hidden && !this.owner.isAlly(owner); },
            getLoadingPlace() { return 2; },
            getLoadedUnitCount() { return this.cargo.length; },
            getLoadedUnit(i) { return this.cargo[i]; },
            loadUnit(other) { this.cargo.push(other); other.position = null; },
        };
        units.push(unit);
        return unit;
    }
    function action(unit, end = unit.position, target = null)
    {
        const origin = unit.position;
        let index = 0;
        const data = target ? [target.x, target.y] : [];
        return {
            cost: Math.abs(origin.x - end.x) + Math.abs(origin.y - end.y),
            getTargetUnit: () => unit,
            getTarget: () => origin,
            getActionTarget: () => end,
            getMovementTarget: () => {
                const occupant = at(end.x, end.y);
                return occupant && !occupant.isStealthed(unit.owner) ? occupant : null;
            },
            getInputStep: () => target ? 1 : 0,
            startReading: () => { index = 0; },
            readDataInt32: () => data[index++],
        };
    }
    const ability = (id) => context["ACTION_SC_" + id];
    return { context, a, b, ally, map, point, add, action, ability, next: () => baseAction.perform(null, map) };
}

test("Create Scarab validates ownership, occupancy, ammo and funds before moving and paying once", () =>
{
    const { a, b, add, map, point, action, ability } = fixture();
    const reaver = add("SC_REAVER", 0, 0, { max: 2 });
    const scarab = ability("CREATE_SCARAB");
    const planned = action(reaver, point(1, 0));
    const enemy = add("SC_REAVER", 2, 0, { owner: b, max: 2 });
    const hidden = add("SC_OBSERVER", 1, 0, { owner: b, hidden: true });
    assert.equal(scarab.canBePerformed(action(enemy), map), false);
    assert.equal(scarab.canBePerformed(planned, map), true);
    scarab.perform(planned, map);
    assert.deepEqual([reaver.position, reaver.ammo, a.funds, reaver.moved], [point(0, 0), 0, 500, false]);
    hidden.position = null;
    a.funds = 249;
    assert.equal(scarab.canBePerformed(planned, map), false);
    scarab.perform(planned, map);
    assert.equal(a.funds, 249);
    a.funds = 250;
    scarab.perform(planned, map);
    scarab.perform(action(reaver), map);
    assert.deepEqual([reaver.position, reaver.ammo, a.funds, reaver.fuel, reaver.moved],
        [point(1, 0), 1, 0, 98, true]);
    reaver.moved = false;
    reaver.ammo = 2;
    a.funds = 500;
    assert.equal(scarab.canBePerformed(action(reaver), map), false);
});

test("Heal and Resupply isolate their targets, resources and effects", () =>
{
    const { context, ally, b, add, map, point, action, ability } = fixture();
    const medic = add("SC_MEDIC", 1, 2, { type: 1, hp: 6 });
    const otherMedic = add("SC_MEDIC", 0, 0);
    const infantry = add("SC_ZEALOT", 3, 2, { owner: ally, type: 1, hp: 8.7 });
    const archon = add("SC_ARCHON", 2, 3, { owner: ally, type: 2, hp: 6.3 });
    const enemy = add("SC_ZEALOT", 2, 1, { owner: b, type: 1, hp: 6.3 });
    const heal = ability("HEAL");
    context.SC_initEnergy(medic);
    context.SC_initEnergy(otherMedic);
    for (const target of [archon.position, enemy.position, medic.position, point(4, 2)])
    {
        heal.perform(action(medic, point(2, 2), target), map);
    }
    assert.equal(context.SC_getEnergy(medic), 50);
    assert.equal(context.SC_getEnergy(otherMedic), 50);
    assert.equal(archon.hp, 6.3);
    assert.equal(enemy.hp, 6.3);
    heal.perform(action(medic, point(2, 2), infantry.position), map);
    assert.deepEqual([infantry.hp, medic.fuel, medic.moved, context.SC_getEnergy(medic)], [10, 98, true, 25]);

    archon.position = null;
    enemy.position = null;
    const reaver = add("SC_REAVER", 2, 1, { owner: ally, max: 2, ammo: 1 });
    const aircraft = add("SC_BANSHEE", 2, 3, { owner: ally, type: 4, max: 6, ammo: 2, max2: 3, ammo2: 0, hp: 7.3, fuel: 60 });
    context.SC_setEnergy(aircraft, 42);
    medic.moved = false;
    const supply = ability("RESUPPLY");
    supply.perform(action(medic, medic.position, reaver.position), map);
    assert.equal(reaver.ammo, 1);
    assert.equal(context.SC_getEnergy(medic), 25);
    supply.perform(action(medic, medic.position, aircraft.position), map);
    assert.deepEqual([aircraft.ammo, aircraft.ammo2, aircraft.hp, aircraft.fuel,
        context.SC_getEnergy(aircraft), context.SC_getEnergy(medic), medic.moved],
        [6, 3, 7.3, 60, 42, 0, true]);
    medic.moved = false;
    aircraft.ammo = 3;
    supply.perform(action(medic, medic.position, aircraft.position), map);
    assert.equal(aircraft.ammo, 3);
});

test("Storm targets fogged or empty tiles and uses a nonlethal cross after movement", () =>
{
    const { context, ally, b, add, map, point, action, ability } = fixture();
    const caster = add("SC_HIGH_TEMPLAR", 1, 1, { hp: 6.7 });
    const observer = add("SC_OBSERVER", 3, 1, { type: 4, owner: b, hidden: true, hp: 1.6 });
    const belowFloor = add("SC_MARINE", 3, 0, { hp: 0.7 });
    const allyUnit = add("SC_ZEALOT", 3, 2, { owner: ally, hp: 9 });
    const enemy = add("SC_TEMPEST", 4, 2, { owner: b, type: 4, hp: 9 });
    const storm = ability("PSIONIC_STORM");
    storm.perform(action(caster, point(2, 1), point(8, 1)), map);
    assert.equal(context.SC_getEnergy(caster), 50);
    const preview = [];
    storm.getStepData(action(caster, point(2, 1)), { setColor() {}, addPoint: (p) => preview.push(p) }, map);
    assert.ok(preview.some((p) => p.x === 3 && p.y === 1));
    assert.ok(preview.some((p) => p.x === 0 && p.y === 0));
    storm.perform(action(caster, point(2, 1), observer.position), map);
    assert.deepEqual([caster.hp, observer.hp, belowFloor.hp, allyUnit.hp, enemy.hp, context.SC_getEnergy(caster), caster.moved],
        [4.7, 1, 0.7, 7, 9, 0, true]);
});

test("Recall moves a ready carrier without spending its action and locks movement while loaded", () =>
{
    const { context, ally, add, map, point, action, ability } = fixture();
    const arbiter = add("SC_ARBITER", 1, 1, { type: 4 });
    const far = add("SC_HIGH_TEMPLAR", 7, 7, { hp: 6.5, moved: true, fuel: 60 });
    const tank = add("SC_SIEGE_TANK_SIEGE", 7, 1, { max: 6, ammo: 0 });
    const allyUnit = add("SC_ZEALOT", 5, 1, { owner: ally });
    const naval = add("LANDER", 5, 2, { type: 5 });
    const otherArbiter = add("SC_ARBITER", 6, 6, { type: 4 });
    const nested = add("TRANSPORTPLANE", 6, 5, { type: 4, cargo: [otherArbiter] });
    const stasised = add("SC_MARINE", 7, 6);
    stasised.getVariables().createVariable(context.SC_STASIS).writeDataInt32(context.SC_STASIS_ACTIVE);
    const recall = ability("RECALL");
    context.SC_setEnergy(arbiter, 100);
    context.SC_setEnergy(far, 47);
    for (const unit of [arbiter, allyUnit, naval, otherArbiter, nested, stasised])
    {
        recall.perform(action(arbiter, arbiter.position, unit.position), map);
    }
    assert.equal(context.SC_getEnergy(arbiter), 100);
    recall.perform(action(arbiter, point(2, 1), far.position), map);
    assert.equal(arbiter.getLoadedUnit(0), far);
    assert.deepEqual([far.hp, context.SC_getEnergy(far), far.fuel, far.moved, far.position,
        arbiter.moved, arbiter.fuel, arbiter.movement, context.SC_getEnergy(arbiter)],
        [6.5, 47, 60, true, null, false, 98, 0, 25]);

    context.SC_setEnergy(arbiter, 75);
    arbiter.moved = true;
    recall.perform(action(arbiter, arbiter.position, tank.position), map);
    assert.equal(arbiter.getLoadedUnitCount(), 1);
    assert.equal(context.SC_getEnergy(arbiter), 75);
    arbiter.moved = false;
    recall.perform(action(arbiter, point(3, 1), tank.position), map);
    assert.equal(arbiter.getLoadedUnitCount(), 1);
    recall.perform(action(arbiter, arbiter.position, tank.position), map);
    assert.equal(arbiter.getLoadedUnit(1), tank);
    assert.equal(tank.ammo, 0);
    const third = add("SC_PHOENIX", 0, 6, { type: 4 });
    arbiter.moved = false;
    context.SC_setEnergy(arbiter, 100);
    recall.perform(action(arbiter, arbiter.position, third.position), map);
    assert.equal(context.SC_getEnergy(arbiter), 100);
    assert.equal(arbiter.cargo.length, 2);
});

test("Stasis applies on the next owner turn only, including friendly and transported targets", () =>
{
    const { context, b, ally, add, map, point, action, ability, next } = fixture();
    const arbiter = add("SC_ARBITER", 1, 1, { type: 4 });
    const friendly = add("SC_MARINE", 2, 2);
    const allied = add("SC_ZEALOT", 2, 3, { owner: ally });
    const enemy = add("SC_ARCHON", 4, 1, { owner: b });
    const hidden = add("SC_OBSERVER", 3, 3, { owner: b, hidden: true, type: 4 });
    const stasis = ability("STASIS_FIELD");
    for (const target of [point(6, 1), point(1, 1), point(2, 1), point(2, 0), hidden.position])
    {
        context.SC_setEnergy(arbiter, 100);
        stasis.perform(action(arbiter, point(2, 1), target), map);
        assert.equal(context.SC_getEnergy(arbiter), 100);
    }
    for (const target of [friendly, allied, enemy])
    {
        context.SC_setEnergy(arbiter, 100);
        arbiter.moved = false;
        stasis.perform(action(arbiter, arbiter.position, target.position), map);
        assert.equal(context.SC_getEnergy(arbiter), 0);
        assert.equal(context.SC_getStasis(target), 1);
        assert.equal(target.moved, false);
    }

    arbiter.loadUnit(friendly);
    next();
    assert.deepEqual([enemy.moved, enemy.hp, context.SC_getStasis(enemy), context.SC_getStasis(allied)], [true, 10, 2, 1]);
    next();
    assert.deepEqual([enemy.moved, context.SC_getStasis(enemy), allied.moved, context.SC_getStasis(allied)], [false, 0, true, 2]);
    next();
    assert.deepEqual([allied.moved, context.SC_getStasis(allied), friendly.moved, context.SC_getStasis(friendly)], [false, 0, true, 2]);
    next();
    assert.equal(context.SC_getStasis(friendly), 0);
});

test("Energy initializes once and clamps without crossing into ammunition or fuel", () =>
{
    const { context, add } = fixture();
    const caster = add("SC_ARBITER", 1, 1, { ammo: -1, fuel: 40 });
    context.SC_initEnergy(caster);
    assert.equal(context.SC_getEnergy(caster), 50);
    context.SC_setEnergy(caster, 93);
    context.SC_initEnergy(caster);
    assert.equal(context.SC_getEnergy(caster), 93);
    context.SC_setEnergy(caster, context.SC_getEnergy(caster) + 10);
    assert.deepEqual([context.SC_getEnergy(caster), caster.ammo, caster.fuel], [100, -1, 40]);
    context.SC_setEnergy(caster, -1);
    assert.equal(context.SC_getEnergy(caster), 0);
});

test("Arbiter Unload validates the native payload and uses ground tiles for stationary Siege cargo", () =>
{
    const { context, add, map, point, action } = fixture();
    let unloads = 0;
    const unload = context.ACTION_UNLOAD;
    unload.getUnloadFields = () => [point(2, 1)];
    unload.perform = () => { ++unloads; };
    const water = new Set(["1,0"]);
    const stockTerrain = map.getTerrain;
    map.getTerrain = (x, y) => ({ ...stockTerrain(x, y), isWater: water.has(x + "," + y) });
    context.MOVE_TANK = { getMovementpoints: (terrain) => terrain.isWater ? -1 : 1 };
    context.SC_installArbiterUnloadHook();

    const arbiter = add("SC_ARBITER", 1, 1, { type: 4 });
    const siege = add("SC_SIEGE_TANK_SIEGE", 4, 4, { ammo: 2, max: 6 });
    const templar = add("SC_HIGH_TEMPLAR", 4, 5);
    arbiter.loadUnit(siege);
    arbiter.loadUnit(templar);
    assert.ok(unload.getUnloadFields(action(arbiter), 0, map).some(({ x, y }) => x === 1 && y === 2));
    assert.equal(unload.getUnloadFields(action(arbiter), 0, map).some(({ x, y }) => x === 1 && y === 0), false);

    function payload(data, steps)
    {
        let i = 0;
        return { ...action(arbiter), getInputStep: () => steps, startReading: () => { i = 0; },
            readDataString: () => data[i++], readDataInt32: () => data[i++] };
    }
    unload.perform(payload(["2", 1, 2, "ACTION_WAIT"], 3), map);
    unload.perform(payload(["0", 1, 0, "ACTION_WAIT"], 3), map);
    unload.perform(payload(["0", 1, 2, "0", 2, 1, "ACTION_WAIT"], 5), map);
    unload.perform(payload(["0", 1, 2, "NOT_WAIT"], 3), map);
    assert.equal(unloads, 0);
    unload.perform(payload(["0", 1, 2, "ACTION_WAIT"], 3), map);
    assert.equal(unloads, 1);
    assert.equal(siege.id, "SC_SIEGE_TANK_SIEGE");
    assert.equal(siege.ammo, 2);
});

test("Arbiter movement checks old loaded saves and leaves stock air movement intact", () =>
{
    const { context, add } = fixture();
    const origin = {};
    const adjacent = {};
    const air = { getMovementpoints: () => 1 };
    context.MOVE_AIR = air;
    context.SC_installArbiterMovementHook();
    const arbiter = add("SC_ARBITER", 1, 1);
    assert.equal(air.getMovementpoints(adjacent, arbiter, origin), 1);
    arbiter.loadUnit(add("SC_MARINE", 2, 2));
    assert.equal(arbiter.movement, 5);
    assert.equal(air.getMovementpoints(adjacent, arbiter, origin), -1);
    assert.equal(air.getMovementpoints(origin, arbiter, origin), 1);
    assert.equal(air.getMovementpoints(adjacent, add("TRANSPORTPLANE", 4, 1), origin), 1);
    context.SC_updateArbiterMovement(arbiter);
    assert.equal(arbiter.movement, 0);
    arbiter.cargo.pop();
    arbiter.moved = true;
    context.SC_updateArbiterMovement(arbiter);
    assert.deepEqual([arbiter.movement, arbiter.moved], [5, true]);
});
