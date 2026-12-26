const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");
const actions = ["CREATE_SCARAB", "HEAL", "RESUPPLY", "PSIONIC_STORM", "RECALL", "STASIS_FIELD", "TRANSFER", "CLOAK", "DECLOAK", "GUARDIAN_SHIELD", "FORCE_FIELD", "MEDIVAC_HEAL", "TACTICAL_JUMP"];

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
    const enumValues = { VisionType_Clear: 1, UnitType_Infantry: 1, UnitType_Ground: 2, UnitType_Hovercraft: 3, UnitType_Air: 4 };
    const point = (x, y) => ({ x, y });
    const units = [];
    const player = (team) => ({
        team, funds: 500, research: variables(),
        getVariables() { return this.research; },
        getFieldVisibleType(x, y) { return x < 6 ? enumValues.VisionType_Clear : 0; },
        getFunds() { return this.funds; },
        getUnitCount() { return units.filter((unit) => unit.owner === this && unit.position).length; },
        addFunds(value) { this.funds += value; },
        isAlly(other) { return other.team === this.team; },
    });
    const a = player(1);
    const b = player(2);
    const ally = player(1);
    const order = [a, b, ally];
    let active = 0;
    let day = 1;
    let limit = 0;
    const at = (x, y) => units.find((u) => u.position?.x === x && u.position?.y === y) ?? null;
    const mapVariables = variables();
    const map = {
        getCurrentViewPlayer: () => null,
        getCurrentPlayer: () => order[active],
        getCurrentDay: () => day,
        getGameRules: () => ({ getUnitLimit: () => limit }),
        spawnUnit: (x, y, id, owner) => add(id, x, y, { owner }),
        getVariables: () => mapVariables,
        getImageSize: () => 32,
        getMapWidth: () => 8,
        getMapHeight: () => 8,
        onMap: (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8,
        getTerrain: (x, y) => ({ getUnit: () => at(x, y), getBuilding: () => null, getTerrainID: () => "PLAINS",
            getBaseTerrainID: () => "PLAINS" }),
        getUnits: (owner) => {
            const owned = units.filter((u) => u.position && u.owner === owner);
            return { size: () => owned.length, at: (i) => owned[i] };
        },
    };

    const baseAction = {
        perform() {
            units.filter((u) => u.position && u.owner === order[active]).forEach((u) => { u.moved = false; });
            active = (active + 1) % order.length;
            if (active === 0) ++day;
        },
    };
    const context = vm.createContext({
        GameEnums: enumValues, ACTION_NEXT_PLAYER: baseAction, qsTr: (s) => s, Qt: { point },
        Global: new Proxy({}, {
            get: (scripts, name) => scripts[name] ?? { doWalkingAnimation: () => {} },
        }),
        UNIT: { moveUnit: (u, action) => { u.position = action.getActionTarget(); u.fuel -= action.cost; } },
        ACTION_UNLOAD: {},
        INFANTRY: {}, APC: {}, SNIPER: {}, TRANSPORTPLANE: {}, BOMBER: {}, DUSTER: {}, MECH: {},
        MOVE_FEET: { getMovementpoints: () => 1 },
        SC_vehicleWalk: () => () => {},
        SC_createArmedUnit: (...args) => context.SC_createUnit(...args),
        SC_createUnit: () => ({getDescription: () => "", actionList: [], startOfTurn: (u) => {
            const value = context.SC_getEnergy(u);
            context.SC_setEnergy(u, value + 25);
        }}),
    });
    function load(file)
    {
        vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
    }
    load(path.join(repo, "resources/scripts/general/action.js"));
    for (const name of ["sc_unit_artwork", "sc_energy", "sc_zerg_status", "sc_zerg_units", "sc_stasis", "sc_unit_action", "sc_targets", "sc_arbiter_transport", "sc_immortal_barrier", "sc_fixed_damage", "sc_terrain", "sc_guardian_shield", "sc_research", "sc_research_status", "sc_weapon", "sc_cloak"])
    {
        load(path.join(mod, "scripts/general", name + ".js"));
    }
    for (const name of ["adept", "ghost", "banshee", "battlecruiser", "marauder", "medic", "force_field", "medivac", "warp_prism"])
    {
        load(path.join(mod, "scripts/units", "sc_" + name + ".js"));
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
            getMap() { return null; },
            getCapturePoints() { return this.capture ?? 0; },
            getX() { return this.position.x; },
            getY() { return this.position.y; },
            addDefensiveBonus(bonus, duration) { this.nativeDefense = (this.nativeDefense ?? 0) + bonus; this.duration = duration; },
            addMovementBonus(amount) { this.nativeMovement = (this.nativeMovement ?? 0) + amount; },
            loadIcon(id) { this.icon = id; },
            unloadIconAndDuration() { this.icon = null; },
            setHidden(value) { this.hidden = value; },
            removeUnit() { this.position = null; },
            killUnit() { this.kills = (this.kills || 0) + 1; this.removeUnit(); },
            moveUnitToField(x,y) { this.position = point(x,y); },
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
    function setTurn(player, value) { active = order.indexOf(player); day = value; }
    order.forEach((player, i) => { player.getPlayerID = () => i; });
    return { context, a, b, ally, map, point, add, action, ability, setTurn,
        setLimit: (value) => { limit = value; }, next: () => baseAction.perform(null, map) };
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
    assert.equal(context.SC_getEnergy(medic), 100);
    assert.equal(context.SC_getEnergy(otherMedic), 100);
    assert.equal(archon.hp, 6.3);
    assert.equal(enemy.hp, 6.3);
    heal.perform(action(medic, point(2, 2), infantry.position), map);
    assert.deepEqual([infantry.hp, medic.fuel, medic.moved, context.SC_getEnergy(medic)], [10, 98, true, 50]);

    archon.position = null;
    enemy.position = null;
    const reaver = add("SC_REAVER", 2, 1, { owner: ally, max: 2, ammo: 1 });
    const aircraft = add("SC_BANSHEE", 2, 3, { owner: ally, type: 4, max: 6, ammo: 2, max2: 3, ammo2: 0, hp: 7.3, fuel: 60 });
    context.SC_setEnergy(aircraft, 75);
    medic.moved = false;
    const supply = ability("RESUPPLY");
    supply.perform(action(medic, medic.position, reaver.position), map);
    assert.equal(reaver.ammo, 1);
    assert.equal(context.SC_getEnergy(medic), 50);
    supply.perform(action(medic, medic.position, aircraft.position), map);
    assert.deepEqual([aircraft.ammo, aircraft.ammo2, aircraft.hp, aircraft.fuel,
        context.SC_getEnergy(aircraft), context.SC_getEnergy(medic), medic.moved],
        [6, 3, 7.3, 60, 75, 0, true]);
    medic.moved = false;
    aircraft.ammo = 3;
    supply.perform(action(medic, medic.position, aircraft.position), map);
    assert.equal(aircraft.ammo, 3);
});

test("Storm after movement hits the caster, allies and hidden units but skips diagonals", () =>
{
    const { context, ally, b, add, map, point, action, ability } = fixture();
    const caster = add("SC_HIGH_TEMPLAR", 1, 1, { hp: 6.7 });
    const observer = add("SC_OBSERVER", 3, 1, { type: 4, owner: b, hidden: true, hp: 1.6 });
    const marine = add("SC_MARINE", 3, 0, { hp: 0.7 });
    const allyUnit = add("SC_ZEALOT", 3, 2, { owner: ally, hp: 9 });
    const enemy = add("SC_TEMPEST", 4, 2, { owner: b, type: 4, hp: 9 });
    const storm = ability("PSIONIC_STORM");
    storm.perform(action(caster, point(2, 1), point(8, 1)), map);
    assert.equal(context.SC_getEnergy(caster), 100);
    const preview = [];
    storm.getStepData(action(caster, point(2, 1)), { setColor() {}, addPoint: (p) => preview.push(p) }, map);
    assert.ok(preview.some((p) => p.x === 3 && p.y === 1));
    assert.ok(preview.some((p) => p.x === 0 && p.y === 0));
    storm.perform(action(caster, point(2, 1), observer.position), map);
    assert.deepEqual([caster.hp, observer.kills, marine.kills, allyUnit.hp, enemy.hp, context.SC_getEnergy(caster), caster.moved],
        [3.7, 1, 1, 6, 9, 0, true]);
    assert.equal(map.getTerrain(3, 1).getUnit(), null);
});

test("Storm kills at 3 HP, preserves fractional survivors and leaves orbital strikes nonlethal", () =>
{
    const { context, b, add, map, point, action, ability } = fixture();
    const caster = add("SC_HIGH_TEMPLAR", 4, 3);
    const victim = add("SC_MARINE", 6, 2, { owner: b, hp: 3 });
    const survivor = add("SC_SCOUT", 7, 3, { owner: b, hp: 3.5 });
    const ally = add("SC_ZEALOT", 5, 3, { hp: 1 });
    // Empty, fogged center. The three occupied arms still resolve.
    ability("PSIONIC_STORM").perform(action(caster, caster.position, point(6, 3)), map);
    assert.deepEqual([victim.hp, victim.kills, survivor.hp, ally.kills], [0, 1, 0.5, 1]);
    const weak = add("SC_MARINE", 6, 3, { owner: b, hp: 3 });
    context.SC_damageCross(map, point(6, 3), 3);
    assert.deepEqual([weak.hp, weak.kills, survivor.hp], [1, undefined, 0.5]);
});

test("A lethal Storm hides the death cue for a cloaked unit but still completes native removal", () =>
{
    const { context, a, b, add, map, point, action, ability } = fixture();
    const caster = add("SC_HIGH_TEMPLAR", 1, 1);
    map.getCurrentViewPlayer = () => a;
    const death = {
        setStartOfAnimationCall(id, fn) { this.start = () => context[id][fn](this, map); },
        setVisible(value) { this.visible = value; },
        setSound(file, loops, delay, volume) { this.volume = volume; },
    };
    const unit = add("SC_GHOST", 3, 1, { owner: b, hidden: true, hp: 3 });
    unit.killUnit = () => death;
    context.UNIT.onKilled = (animation, board) => {
        assert.equal(board, map);
        assert.equal(animation.visible, false);
        unit.removeUnit();
    };
    ability("PSIONIC_STORM").perform(action(caster, caster.position, unit.position), map);
    assert.equal(death.volume, 0);
    death.start();
    assert.equal(unit.position, null);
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
    context.SC_setEnergy(arbiter, 200);
    context.SC_setEnergy(far, 75);
    for (const unit of [arbiter, allyUnit, naval, otherArbiter, nested, stasised])
    {
        recall.perform(action(arbiter, arbiter.position, unit.position), map);
    }
    assert.equal(context.SC_getEnergy(arbiter), 200);
    recall.perform(action(arbiter, point(2, 1), far.position), map);
    assert.equal(arbiter.getLoadedUnit(0), far);
    assert.deepEqual([far.hp, context.SC_getEnergy(far), far.fuel, far.moved, far.position,
        arbiter.moved, arbiter.fuel, arbiter.movement, context.SC_getEnergy(arbiter)],
        [6.5, 75, 60, true, null, false, 98, 0, 50]);

    context.SC_setEnergy(arbiter, 150);
    arbiter.moved = true;
    recall.perform(action(arbiter, arbiter.position, tank.position), map);
    assert.equal(arbiter.getLoadedUnitCount(), 1);
    assert.equal(context.SC_getEnergy(arbiter), 150);
    arbiter.moved = false;
    recall.perform(action(arbiter, point(3, 1), tank.position), map);
    assert.equal(arbiter.getLoadedUnitCount(), 1);
    recall.perform(action(arbiter, arbiter.position, tank.position), map);
    assert.equal(arbiter.getLoadedUnit(1), tank);
    assert.equal(tank.ammo, 0);
    const third = add("SC_PHOENIX", 0, 6, { type: 4 });
    arbiter.moved = false;
    context.SC_setEnergy(arbiter, 200);
    recall.perform(action(arbiter, arbiter.position, third.position), map);
    assert.equal(context.SC_getEnergy(arbiter), 200);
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
        context.SC_setEnergy(arbiter, 200);
        stasis.perform(action(arbiter, point(2, 1), target), map);
        assert.equal(context.SC_getEnergy(arbiter), 200);
    }
    for (const target of [friendly, allied, enemy])
    {
        context.SC_setEnergy(arbiter, 200);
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
    assert.equal(context.SC_getEnergy(caster), 100);
    context.SC_setEnergy(caster, 93);
    context.SC_initEnergy(caster);
    assert.equal(context.SC_getEnergy(caster), 75);
    context.SC_setEnergy(caster, context.SC_getEnergy(caster) + 200);
    assert.deepEqual([context.SC_getEnergy(caster), caster.ammo, caster.fuel], [200, -1, 40]);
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

test("Ghost cloak spends energy, exposes capture, and ends if upkeep cannot be paid", () =>
{
    const {context, add, map, point, action, ability} = fixture();
    const ghost = add("SC_GHOST", 1, 1);
    ghost.getOwner().getVariables().createVariable("SC_RESEARCH_CLOAKING").writeDataInt32(1);
    context.SC_setEnergy(ghost, 100);
    ability("CLOAK").perform(action(ghost, point(2, 1)), map);
    assert.deepEqual([ghost.position, ghost.hidden, ghost.moved, context.SC_getEnergy(ghost)],
        [point(2, 1), true, true, 50]);
    ghost.capture = 10;
    context.SC_GHOST.postAction(ghost);
    assert.equal(ghost.hidden, false);
    assert.equal(context.SC_isGhostCloaked(ghost), true);
    context.SC_GHOST.startOfTurn(ghost, map);
    assert.equal(context.SC_getEnergy(ghost), 25);
    ghost.capture = 0;
    context.SC_GHOST.postAction(ghost);
    assert.equal(ghost.hidden, true);
    context.SC_setEnergy(ghost, 9);
    context.SC_GHOST.startOfTurn(ghost, map);
    assert.equal(context.SC_getEnergy(ghost), 25);
    assert.equal(context.SC_isGhostCloaked(ghost), false);
});

test("Adept Transfer checks the final tile and consumes readiness", () =>
{
    const {context, add, map, point, action, ability} = fixture();
    const adept = add("SC_ADEPT", 1, 1);
    add("SC_IMMORTAL", 3, 1);
    const transfer = ability("TRANSFER");
    const payload = [];
    let complete;
    context.Global.SC_ADEPT = {
        doWalkingAnimation() {
            return {
                writeDataInt32: (value) => payload.push(value),
                seekBuffer() {},
                readDataInt32: () => payload.shift(),
                setEndOfAnimationCall(object, method) {
                    complete = () => context[object][method](this, map);
                },
            };
        },
    };
    transfer.perform(action(adept, point(2, 1), point(6, 1)), map);
    transfer.perform(action(adept, point(2, 1), point(5, 1)), map);
    transfer.perform(action(adept, point(2, 1), point(3, 1)), map);
    assert.deepEqual(adept.position, point(1, 1));
    transfer.perform(action(adept, point(2, 1), point(4, 1)), map);
    assert.deepEqual(adept.position, point(2, 1));
    complete();
    assert.deepEqual([adept.position, adept.fuel, adept.moved], [point(4, 1), 98, true]);
    transfer.perform(action(adept, adept.position, point(6, 1)), map);
    assert.deepEqual(adept.position, point(4, 1));
});

test("Guardian Shield snapshots owned units, does not stack, and expires on the owner's next turn", () =>
{
    const {context, a, b, ally, add, map, point, action, ability, setTurn} = fixture();
    const sentry = add("SC_SENTRY", 1, 1, {owner: b});
    const owned = add("SC_DRAGOON", 3, 1, {owner: b});
    const other = add("SC_ZEALOT", 2, 2, {owner: ally});
    const second = add("SC_SENTRY", 3, 2, {owner: b});
    const stock = add("INFANTRY", 2, 2, {owner: b});
    other.moveUnitToField(2, 0);
    setTurn(b, 1);
    context.SC_setEnergy(sentry, 100);
    context.SC_setEnergy(second, 100);
    ability("GUARDIAN_SHIELD").perform(action(sentry, point(2, 1)), map);
    ability("GUARDIAN_SHIELD").perform(action(second), map);
    const defense = (unit) => context.SC_guardianDefense(unit, 0, 0, null, 0, 0, false, null, 0, map);
    assert.deepEqual([defense(sentry), defense(owned), defense(other), context.SC_getEnergy(sentry)], [20, 20, 0, 0]);
    assert.deepEqual([stock.nativeDefense, stock.duration], [20, 1]);
    owned.moveUnitToField(7, 1);
    setTurn(a, 2);
    assert.equal(defense(owned), 20);
    setTurn(b, 2);
    assert.equal(defense(owned), 0);
});

test("Force Field respects the native unit cap and expires independently of its caster", () =>
{
    const {context, a, b, add, map, point, action, ability, setTurn, setLimit} = fixture();
    const sentry = add("SC_SENTRY", 1, 1);
    context.SC_setEnergy(sentry, 100);
    setLimit(1);
    ability("FORCE_FIELD").perform(action(sentry, sentry.position, point(2, 1)), map);
    assert.equal(context.SC_getEnergy(sentry), 100);
    setLimit(0);
    ability("FORCE_FIELD").perform(action(sentry, sentry.position, point(2, 1)), map);
    const tile = map.getTerrain(2, 1);
    const field = tile.getUnit();
    assert.equal(field.getUnitID(), "SC_FORCE_FIELD");
    const ground = add("SC_ZEALOT", 3, 1, {owner: b});
    const air = add("SC_PHOENIX", 4, 1, {owner: b, type: context.GameEnums.UnitType_Air});
    const table = {getMovementpoints: () => 1};
    context.SC_blockGroundMovement(table);
    assert.deepEqual([table.getMovementpoints(tile, ground), table.getMovementpoints(tile, air)], [-1, 1]);
    assert.equal(context.SC_getEnergy(sentry), 0);
    sentry.removeUnit(false);
    context.SC_FORCE_FIELD.endOfTurn(field, map);
    assert.equal(tile.getUnit(), field);
    setTurn(a, 2);
    context.SC_FORCE_FIELD.endOfTurn(field, map);
    assert.equal(tile.getUnit(), null);
});

test("Medivac heals infantry and the two carriers have distinct non-nested cargo lists", () =>
{
    const {context, add, map, point, action, ability} = fixture();
    const medivac = add("SC_MEDIVAC", 1, 1);
    const reaper = add("SC_REAPER", 2, 1, {type: 1, hp: 6});
    context.SC_setEnergy(medivac, 100);
    ability("MEDIVAC_HEAL").perform(action(medivac, medivac.position, reaper.position), map);
    assert.deepEqual([reaper.hp, context.SC_getEnergy(medivac), medivac.moved], [8, 50, true]);
    const light = context.SC_MEDIVAC.getTransportUnits();
    const heavy = context.SC_WARP_PRISM.getTransportUnits();
    assert.equal(light.includes("SC_REAPER"), true);
    assert.equal(light.includes("SC_IMMORTAL"), false);
    assert.equal(heavy.includes("SC_IMMORTAL"), true);
    assert.equal(heavy.includes("SC_SIEGE_TANK_SIEGE"), true);
    assert.equal(heavy.includes("SC_MEDIVAC"), false);
    assert.equal(heavy.includes("SC_FORCE_FIELD"), false);
    assert.deepEqual([context.SC_MEDIVAC.getLoadingPlace(), context.SC_WARP_PRISM.getLoadingPlace()], [2, 2]);
});

test("Transfer uses stock capture eligibility and passes the landing tile to capture completion", () =>
{
    const {context, a, b, add, map, point, action, ability} = fixture();
    const nativeCapture = path.join(repo, "resources/scripts/actions/ACTION_CAPTURE.js");
    vm.runInContext(fs.readFileSync(nativeCapture, "utf8"), context, {filename: nativeCapture});
    const capture = context.ACTION_CAPTURE;
    context.GameEnums.Alliance_Enemy = 5;
    context.GameEnums.VisionType_Shrouded = 2;
    a.checkAlliance = (owner) => owner === a ? 0 : context.GameEnums.Alliance_Enemy;
    a.getFieldVisibleType = (x, y) => y === 4 ? context.GameEnums.VisionType_Shrouded : 0;
    const received = [];
    capture.performPostAnimation = function(animation, currentMap)
    {
        received.push([this.postAnimationUnit, this.postAnimationBuilding, this.postAnimationTarget, currentMap]);
        this.postAnimationUnit.setHasMoved(true);
    };
    const buildings = [
        {getBuildingID: () => "TOWN", getOwner: () => b},
        {getBuildingID: () => "TOWN", getOwner: () => a},
        {getBuildingID: () => "NONCAPTURABLE", getOwner: () => b},
        {getBuildingID: () => "TOWN", getOwner: () => b},
    ];
    const getTerrain = map.getTerrain;
    map.getTerrain = (x, y) => ({...getTerrain(x, y), getBuilding: () => x === 3 ? buildings[y - 1] : null});
    const adepts = buildings.map((_, index) => add("SC_ADEPT", 1, index + 1));
    const transfer = ability("TRANSFER");
    adepts.forEach((adept, index) => transfer.perform(action(adept, adept.position, point(3, index + 1)), map));
    assert.deepEqual(received, [[adepts[0], buildings[0], point(3, 1), map]]);
    assert.ok(adepts.every((adept) => adept.moved && adept.position.x === 3));
});

test("Concussive Shells handles both battle roles, caps hits at one and expires after the affected turn", () =>
{
    const {context, a, b, add, map} = fixture();
    const attacker = add("SC_MARAUDER", 1, 1);
    const defender = add("SC_ZEALOT", 2, 1, {owner: b});
    a.getVariables().createVariable("SC_RESEARCH_CONCUSSIVE").writeDataInt32(1);
    const fire = {getActionID: () => "ACTION_FIRE"};
    const hit = (t, gotAttacked, slot) => context.SC_MARAUDER.postBattleActions(attacker, 1, t, gotAttacked, slot, fire, map);
    hit(defender, true, 0);
    hit(defender, false, -1);
    assert.equal(defender.getVariables().getVariable("sc_concussive"), null);
    hit(defender, false, 0);
    hit(defender, false, 0);
    context.ACTION_NEXT_PLAYER.perform(null, map);
    assert.equal(defender.nativeMovement, -1);
    hit(defender, false, 0); // A Marauder counter on the affected unit's turn schedules one more turn.
    context.ACTION_NEXT_PLAYER.perform(null, map);
    assert.equal(defender.nativeMovement, 0);
    context.ACTION_NEXT_PLAYER.perform(null, map);
    context.ACTION_NEXT_PLAYER.perform(null, map);
    assert.equal(defender.nativeMovement, -1);
    context.ACTION_NEXT_PLAYER.perform(null, map);
    assert.equal(defender.nativeMovement, 0);
    assert.equal(defender.getVariables().getVariable("sc_concussive"), null);
});

test("Banshee uses the shared researched Cloak and action-consuming manual Decloak", () =>
{
    const {context, a, add, map, action, ability} = fixture();
    const banshee = add("SC_BANSHEE", 1, 1);
    assert.equal(ability("CLOAK").canBePerformed(action(banshee), map), false);
    a.getVariables().createVariable("SC_RESEARCH_CLOAKING").writeDataInt32(1);
    ability("CLOAK").perform(action(banshee), map);
    assert.deepEqual([banshee.hidden, banshee.moved, context.SC_getEnergy(banshee)], [true, true, 50]);
    banshee.moved = false;
    context.SC_BANSHEE.startOfTurn(banshee, map);
    ability("DECLOAK").perform(action(banshee), map);
    assert.deepEqual([banshee.hidden, banshee.moved, context.SC_getEnergy(banshee)], [false, true, 25]);
});

test("Jump validates visibility and occupancy, protects against attacks and area effects and clears its icon", () =>
{
    const {context, a, b, add, map, point, action, ability, setTurn} = fixture();
    const ship = add("SC_BATTLECRUISER", 1, 1);
    const occupied = add("SC_ZEALOT", 5, 3, {owner: b});
    const jump = ability("TACTICAL_JUMP");
    assert.equal(jump.canBePerformed(action(ship), map), false);
    a.getVariables().createVariable("SC_RESEARCH_TACTICAL_JUMP").writeDataInt32(1);
    jump.perform(action(ship, ship.position, point(6, 1)), map);
    jump.perform(action(ship, ship.position, occupied.position), map);
    assert.deepEqual(ship.position, point(1, 1));
    assert.equal(ship.moved, false);
    jump.perform(action(ship, point(1, 2), point(5, 2)), map);
    assert.deepEqual([ship.position, ship.moved, ship.hidden, ship.icon], [point(5, 2), true, false, "iron_shield"]);
    ship.getUnitDamageID = () => "SC_BATTLECRUISER";
    context.WEAPON = {getDamageFromTable: () => 30};
    context.SC_installJumpWeaponHook();
    const weapon = context.SC_createWeapon("Example", {SC_BATTLECRUISER: 30});
    assert.deepEqual([weapon.getBaseDamage(ship), context.WEAPON.getDamageFromTable(ship)], [-1, -1]);
    assert.equal(ship.getUnitDamageID(), "SC_BATTLECRUISER");
    assert.equal(context.SC_BATTLECRUISER.canUseWeapon(ship), false);
    context.SC_damageCross(map, point(5, 2), 3);
    assert.deepEqual([ship.hp, occupied.hp], [10, 7]);
    setTurn(b, 1);
    context.SC_BATTLECRUISER.startOfTurn(ship, map);
    assert.equal(context.SC_isJumpingIn(ship), true);
    setTurn(a, 2);
    context.SC_BATTLECRUISER.startOfTurn(ship, map);
    assert.deepEqual([context.SC_isJumpingIn(ship), ship.icon, weapon.getBaseDamage(ship),
        context.WEAPON.getDamageFromTable(ship)], [false, null, 30, 30]);
});

test("Rapid Deployment applies to multiple owned Medivacs and preserves active Stasis", () =>
{
    const {context, a, add, map, point, action} = fixture();
    a.getVariables().createVariable("SC_RESEARCH_RAPID_DEPLOYMENT").writeDataInt32(1);
    const nativeLoad = path.join(repo, "resources/scripts/actions/ACTION_LOAD.js");
    vm.runInContext(fs.readFileSync(nativeLoad, "utf8"), context, {filename: nativeLoad});
    context.CO = {};
    context.DIALOG_ANIMATION_BUILDER = function() { this.displayAnimation = () => {}; };
    const raynor = path.join(mod, "scripts/cos/co_sc_raynor.js");
    vm.runInContext(fs.readFileSync(raynor, "utf8"), context, {filename: raynor});
    const first = add("SC_MEDIVAC", 1, 1, {moved: true});
    const second = add("SC_MEDIVAC", 4, 1, {moved: true});
    const infantry = add("SC_MARINE", 2, 1, {moved: true});
    const frozen = add("SC_REAPER", 3, 1, {moved: true});
    frozen.getVariables().createVariable(context.SC_STASIS).writeDataInt32(context.SC_STASIS_ACTIVE);
    const unload = context.ACTION_UNLOAD;
    unload.performPostAnimation = function()
    {
        this.postAnimationTransportUnits.forEach((unit, i) => unit.moveUnitToField(
            this.postAnimationTransportUnitsPosX[i], this.postAnimationTransportUnitsPosY[i]));
    };
    context.SC_installArbiterUnloadHook();
    for (const [carrier, cargo, target] of [[first, [infantry, frozen], [point(1, 2), point(2, 2)]],
        [second, [infantry], [point(4, 2)]]])
    {
        if (carrier === second)
        {
            second.getTransportUnits = context.SC_MEDIVAC.getTransportUnits;
            infantry.moved = true;
            const load = {...action(infantry, second.position), getMovementTerrain: () => ({getID: () => "PLAINS"})};
            assert.equal(context.ACTION_LOAD.canBePerformed(load, map), false);
            context.CO_SC_RAYNOR.activateSuperpower({getOwner: () => a}, 2, map);
            assert.deepEqual([infantry.hp, infantry.moved], [8, false]);
            assert.equal(context.ACTION_LOAD.canBePerformed(load, map), true);
        }
        carrier.cargo = cargo;
        cargo.forEach((unit) => { unit.position = null; unit.moved = true; });
        Object.assign(unload, {
            postAnimationUnit: carrier,
            postAnimationTransportUnits: cargo,
            postAnimationTransportUnitsPosX: target.map((tile) => tile.x),
            postAnimationTransportUnitsPosY: target.map((tile) => tile.y),
        });
        unload.performPostAnimation(null, map);
        assert.equal(infantry.moved, false);
    }
    assert.deepEqual([frozen.moved, first.moved, second.moved], [true, true, true]);
});

test("Ghost cloak transitions respect visibility and restore each actor independently", () =>
{
    const { context, a, b, map, add } = fixture();
    const actions = [];
    const effects = [];
    const ghost = add("SC_GHOST", 1, 1);
    const second = add("SC_GHOST", 2, 1);
    for (const unit of [ghost, second])
    {
        unit.resetSprites = () => actions.push("reset");
        unit.loadSpriteV2 = name => actions.push(name);
        unit.updateSprites = () => actions.push(unit.getX());
    }
    context.GameAnimationFactory = {
        createAnimation() {
            const data = [];
            let index = 0;
            const effect = {
                writeDataInt32: v => data.push(v), seekBuffer: () => { index = 0; }, readDataInt32: () => data[index++],
                addTweenWait: ms => assert.equal(ms, 920),
                setStartOfAnimationCall: (id, fn) => { effect.start = () => context[id][fn](effect, map); },
                setEndOfAnimationCall: (id, fn) => { effect.end = () => context[id][fn](effect, map); },
            };
            effects.push(effect);
            return effect;
        },
    };
    map.getCurrentViewPlayer = () => b;
    context.SC_setGhostCloak(ghost, true, map);
    assert.equal(effects.length, 0);
    map.getCurrentViewPlayer = () => a;
    let queued;
    context.SC_setGhostCloak(second, true, map, { queueAnimation: e => { queued = e; } });
    assert.equal(queued, effects[0]);
    queued.start();
    assert.deepEqual(actions.splice(0), ["reset", "sc_art_ghost+cloak+mask", "sc_art_ghost+cloak"]);
    queued.end();
    assert.deepEqual(actions.splice(0), [2]);
    for (const unit of [ghost, second]) { context.SC_setGhostCloak(unit, false, map); }
    effects[1].start();
    assert.deepEqual(actions.splice(0), ["reset", "sc_art_ghost+reveal+mask", "sc_art_ghost+reveal"]);
    effects[2].start();
    effects[2].end();
    effects[1].end();
    assert.deepEqual(actions.slice(-2), [2, 1]);
});

test("visible Tactical Jump restores shield, Medivac bay restores idle and Banshee reveal uses its own art", () =>
{
    const {context, a, map, add, point} = fixture();
    map.getCurrentViewPlayer = () => a;
    const effects = [], frames = [];
    context.GameAnimationFactory = {
        createAnimation() {
            const data = [];
            let cursor = 0;
            const effect = {
                writeDataInt32: v => data.push(v), seekBuffer: () => { cursor = 0; },
                readDataInt32: () => data[cursor++], addTweenWait: ms => { effect.duration = ms; },
                setStartOfAnimationCall: (id, fn) => { effect.start = () => context[id][fn](effect, map); },
                setEndOfAnimationCall: (id, fn) => { effect.end = () => context[id][fn](effect, map); },
            };
            effects.push(effect);
            return effect;
        },
    };
    function actor(id, x)
    {
        const unit = add(id, x, 1);
        unit.resetSprites = () => {};
        unit.loadSpriteV2 = name => frames.push(name);
        unit.updateSprites = () => (context[id].loadSprites || context.SC_loadUnitArtwork)(unit);
        return unit;
    }
    function expectPose(key)
    {
        assert.deepEqual(frames.splice(0), ["sc_art_" + key + "+mask", "sc_art_" + key]);
    }
    const ship = actor("SC_BATTLECRUISER", 1);
    context.SC_BATTLECRUISER.beginJump(ship, 5, 2, map);
    expectPose("battlecruiser+jumpout");
    effects.shift().end();
    assert.deepEqual(ship.position, point(5, 2));
    expectPose("battlecruiser+jumpin");
    effects.shift().end();
    expectPose("battlecruiser+shield");
    context.SC_BATTLECRUISER.startOfTurn(ship, map);
    expectPose("battlecruiser");

    const carrier = actor("SC_MEDIVAC", 2);
    context.ACTION_LOAD = {postAnimationTargetUnit: carrier, performPostAnimation() { this.postAnimationTargetUnit = null; }};
    context.SC_MEDIVAC.installLoadHook();
    context.ACTION_LOAD.performPostAnimation({}, map);
    expectPose("medivac+load");
    effects.shift().end();
    expectPose("medivac");
    context.SC_MEDIVAC.showBay(carrier, map, "+unload");
    expectPose("medivac+unload");
    effects.shift().end();
    expectPose("medivac");

    const banshee = actor("SC_BANSHEE", 3);
    for (const active of [true, false])
    {
        context.SC_setGhostCloak(banshee, active, map);
        const effect = effects.shift();
        assert.equal(effect.duration, 1150);
        effect.start();
        expectPose(active ? "banshee+cloak" : "banshee+reveal");
        effect.end();
        expectPose("banshee");
    }
});

test("Immortal absorbs one spell hit per unit across Storm and Zerg damage", () =>
{
    const {context, add, b, map, point, action, ability} = fixture();
    const caster = add("SC_HIGH_TEMPLAR", 1, 1);
    let refreshes = 0;
    const options = {owner: b, updateSprites() { refreshes++; }};
    const first = add("SC_IMMORTAL", 3, 1, options);
    const second = add("SC_IMMORTAL", 4, 1, options);
    context.SC_zergDamage(first);
    assert.equal(first.hp, 10);
    assert.equal(context.SC_hasBarrier(second), true);
    ability("PSIONIC_STORM").perform(action(caster, point(2, 1), first.position), map);
    assert.deepEqual([first.hp, second.hp, refreshes], [7, 10, 2]);
    context.SC_zergDamage(second);
    assert.equal(second.hp, 9);
});

test("Storm queues one target-centered overlay after walking and keeps the caster callback", () =>
{
    const { context, a, add, map, point, action, ability } = fixture();
    const unit = add("SC_HIGH_TEMPLAR", 1, 1);
    const storm = ability("PSIONIC_STORM");
    const calls = [], sprites = [], queued = [], payload = [];
    const effect = { addSprite: (...args) => sprites.push(args) };
    const walk = {
        writeDataInt32: n => payload.push(n),
        setEndOfAnimationCall: (...args) => payload.push(...args),
        queueAnimation: animation => queued.push(animation),
    };
    context.Global.SC_HIGH_TEMPLAR = { doWalkingAnimation: () => walk };
    map.getCurrentViewPlayer = () => a;
    context.GameAnimationFactory = { createAnimation(m, ...args) {
        assert.equal(m, map);
        calls.push(args);
        return effect;
    }};
    storm.perform(action(unit, point(2,1), point(6,1)), map);
    assert.deepEqual(calls, []);
    storm.perform(action(unit, point(2,1), point(4,1)), map);
    assert.deepEqual(payload, [2, 1, "SC_HIGH_TEMPLAR", "cast"]);
    assert.deepEqual(calls, [[4, 1, 80]]);
    assert.deepEqual(queued, [effect]);
    assert.deepEqual(sprites, [["core",0,0],["north",0,-32],["east",32,0],["south",0,32],["west",-32,0]]
        .map(([id,x,y]) => ["sc_storm_" + id, x, y, 0, 0.5, 240, 1]));
    assert.equal(context.SC_getEnergy(unit), 0);
    storm.perform(action(unit, unit.position, point(4,1)), map);
    assert.equal(calls.length, 1);
});

test("Storm queues a lethal self-hit after walking and discharging", () =>
{
    const { context, a, add, map, point, action, ability } = fixture();
    const caster = add("SC_HIGH_TEMPLAR", 1, 1, { hp: 3 });
    const queued = [];
    const walk = {
        writeDataInt32() {}, setEndOfAnimationCall() {},
        queueAnimation: animation => queued.push(["walk", animation]),
    };
    const effect = {
        addSprite() {},
        queueAnimation: animation => queued.push(["storm", animation]),
    };
    const death = {};
    caster.killUnit = () => death;
    context.Global.SC_HIGH_TEMPLAR = { doWalkingAnimation: () => walk };
    context.GameAnimationFactory = { createAnimation: () => effect };
    map.getCurrentViewPlayer = () => a;
    ability("PSIONIC_STORM").perform(action(caster, point(2, 1), point(3, 1)), map);
    assert.deepEqual(queued, [["walk", effect], ["storm", death]]);
    assert.deepEqual([caster.hp, caster.moved, context.SC_getEnergy(caster)], [0, true, 0]);
});

test("Storm clips individual arms to terrain visibility and map edges without reading occupants", () =>
{
    const { context, map, point, ability } = fixture();
    let effects = 0;
    const sprites = [];
    context.GameAnimationFactory = { createAnimation() {
        ++effects;
        return { addSprite: id => sprites.push(id) };
    }};
    map.getTerrain = () => assert.fail("Storm presentation must not inspect units");
    const storm = ability("PSIONIC_STORM");
    for (let mask = 0; mask < 32; ++mask)
    {
        const names = ["core", "north", "east", "south", "west"];
        const fields = ["3,3", "3,2", "4,3", "3,4", "2,3"];
        map.getCurrentViewPlayer = () => ({getFieldVisibleType: (x,y) =>
            mask & (1 << fields.indexOf(x + "," + y)) ? context.GameEnums.VisionType_Clear : 0});
        const before = effects;
        storm.showCross(point(3,3), map, null);
        assert.equal(effects - before, mask === 0 ? 0 : 1);
        assert.deepEqual(sprites.splice(0), names.filter((_,i) => mask & (1 << i)).map(n => "sc_storm_" + n));
    }
    map.getCurrentViewPlayer = () => ({getFieldVisibleType(x,y) {
        assert.ok(map.onMap(x,y));
        return context.GameEnums.VisionType_Clear;
    }});
    for (const x of [0, 1, 7]) for (const y of [0, 1, 7])
    {
        storm.showCross(point(x,y), map, null);
        assert.equal(sprites.splice(0).length, 3 + Number(x === 1) + Number(y === 1));
    }
});
