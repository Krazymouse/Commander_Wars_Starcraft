const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "../scripts");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../../..");

function variables()
{
    const values = new Map();
    const variable = key => ({readDataInt32: () => values.get(key), writeDataInt32: value => values.set(key, value)});
    return {getVariable: key => values.has(key) ? variable(key) : null, createVariable: variable,
        deleteVariable: key => values.delete(key)};
}

function fixture()
{
    const point = (x, y) => ({x, y});
    const owner = {
        funds: 30000, vars: variables(), buildList: [], getVariables() { return this.vars; }, getFunds() { return this.funds; }, addFunds(n) { this.funds += n; },
        getBuildList() { return this.buildList; }, getCosts: id => context[id].getBaseCost(),
        getPlayerID: () => 0, getBaseGameInput: () => ({getAiType: () => 0}),
        getUnitCount: () => units.filter(u => u.owner === owner && u.pos).length,
        buildedUnit(u) { u.produced = true; }
    };
    const enemy = {};
    const units = [], records = [], tiles = new Map();
    for (let y = 0; y < 6; ++y) for (let x = 0; x < 6; ++x)
    {
        tiles.set(x + "," + y, {blocked: false, getUnit: () => units.find(u => u.pos?.x === x && u.pos?.y === y) || null,
            getID: () => "PLAINS"});
    }
    const map = {
        limit: 0, current: owner, getCurrentPlayer() { return this.current; }, onMap: (x,y) => tiles.has(x + "," + y),
        getTerrain: (x,y) => tiles.get(x + "," + y),
        getUnits: p => { const list = units.filter(u => u.pos && u.owner === p); return {size: () => list.length, at: i => list[i]}; },
        getGameRules: () => ({getUnitLimit: () => map.limit, getMoveVision: () => false}),
        getGameRecorder: () => ({buildUnit: (...args) => records.push(args)}),
        spawnUnit(x,y,id,p) { return this.rejectSpawn ? null : add(id,x,y,{owner:p}); }
    };
    const context = vm.createContext({
        qsTr: x => x, Qt: {point}, GameEnums: {AiTypes_Human: 1, PowerMode_Off: 0, PowerMode_Power: 1, PowerMode_Superpower: 2},
        ACTION: {}, CO: {isActive: co => co.active},
        SC_loadUnitArtwork() {}, SC_walkUnitArtwork() {}, SC_installArbiterUnloadHook() {},
        SC_refreshEnergyIcon() {}, SC_restoreUnitEnergy(u) { u.energyRestored = true; },
        SC_NYDUS_IDS: ["SC_NYDUS_NETWORK", "SC_NYDUS_WORM"],
        MOVE_AIR: {getMovementpoints: () => 1},
        MOVE_FEET: {getMovementpoints: terrain => terrain.blocked ? -1 : 1},
        LIGHT_TANK: {}, TRANSPORTPLANE: {getUnitType: () => "air"}, audio: {playSound() {}},
        UNIT: {
            moveUnit(u, action) { u.pos = action.getActionTarget(); },
            getActions(u) { return context[u.id].actionList; }
        },
        SC_isInStasis: u => !!u.stasis,
        SC_zergState: u => u.neural || 0, SC_NEURAL: "neural",
    });
    context.Global = context;
    function load(file) { vm.runInContext(fs.readFileSync(file, "utf8"), context, {filename: file}); }
    load(path.join(repo,"resources/scripts/general/action.js"));
    load(path.join(repo,"resources/scripts/actions/ACTION_LOAD.js"));
    load(path.join(repo,"resources/scripts/actions/ACTION_BUILD_UNITS.js"));
    for (const file of ["general/sc_production","general/sc_unit_action","general/sc_targets","general/sc_armed_unit",
        "general/sc_unit_artwork", "general/sc_nydus_travel", "general/sc_research", "cos/co_sc_artanis", "units/sc_warp_prism", "actions/ACTION_SC_PRISM_PHASE",
        "actions/ACTION_SC_PRISM_TRANSPORT", "actions/ACTION_SC_WARP_IN",
        "actions/ACTION_SC_NYDUS_TRAVEL", "actions/ACTION_SC_NYDUS_UNLOAD"])
        load(path.join(mod, file + ".js"));

    for (const id of context.SC_PROTOSS_GROUND_ROSTER)
        context[id] = {getName: () => id, getMovementType: () => "MOVE_FEET", getBaseCost: () => 4000,
            actionList: ["ACTION_WAIT", "ACTION_LOAD"]};
    owner.buildList = Array.from(context.SC_PROTOSS_GROUND_ROSTER);
    context.SC_ZERGLING = {actionList: ["ACTION_LOAD"]};
    function add(id,x,y,opts = {})
    {
        const u = {
            id, pos: point(x,y), owner, hp: 7.5, energy: 50, fuel: 72, moved: false, movement: 7,
            cargo: [], vars: variables(), ...opts,
            getUnitID() { return this.id; }, getOwner() { return this.owner; },
            getPosition() { return this.pos; },
            setBaseMovementPoints(n) { this.movement = n; },
            getHasMoved() { return this.moved; }, setHasMoved(n) { this.moved = n; },
            getLoadedUnitCount() { return this.cargo.length; }, getLoadedUnit(i) { return this.cargo[i] || null; },
            getLoadingPlace: () => 1, getTransportUnits: () => ["SC_ZERGLING"],
            getBaseMovementCosts(x,y) { return map.onMap(x,y) && !map.getTerrain(x,y).blocked ? 1 : -1; },
            setCapturePoints(n) { this.capture = n; }, setUnitVisible() {},
            getVariables() { return this.vars; },
            setFuel(n) { this.fuel = n; }, getMaxFuel: () => 99,
            loadUnit(unit) { this.cargo.push(unit); unit.pos = null; },
            unloadUnit(unit, tile) { this.cargo.splice(this.cargo.indexOf(unit), 1); unit.pos = tile; }
        };
        units.push(u);
        return u;
    }
    let queued;
    context.SC_WARP_PRISM.doWalkingAnimation = context.SC_ZERGLING.doWalkingAnimation = () => ({
        setEndOfAnimationCall(id, fn) { queued = () => context[id][fn](null, map); }
    });
    function action(u, to = u.pos, payload = [], cost = 0)
    {
        const from = u.pos;
        let index = 0;
        return {getTargetUnit: () => u, getTarget: () => from, getActionTarget: () => to,
            getMovementTarget: () => map.getTerrain(to.x,to.y).getUnit(),
            getMovementTerrain: () => map.getTerrain(to.x,to.y), getInputStep: () => payload.length === 0 ? 0 :
                typeof payload[0] === "string" ? payload.length === 1 ? 1 : 2 : payload.length / 2,
            startReading() { index = 0; }, readDataString: () => payload[index++], readDataInt32: () => payload[index++],
            getCosts: () => cost};
    }
    function selections(script, a)
    {
        const out = [];
        script.getStepData(a, {setColor() {}, addPoint: p => out.push(p), addData: (...data) => out.push(data)}, map);
        return out;
    }
    return {context, map, owner, enemy, records, point, add, action, selections,
        finish: () => { const cb = queued; queued = null; cb(); }};
}

test("Warp Prism mode changes consume a turn, retain cargo/HP/air stats and lock movement", () =>
{
    const {context:c, map, add, point, action} = fixture();
    const prism = add("SC_WARP_PRISM",1,1), cargo = add("SC_ZEALOT",0,0);
    prism.loadUnit(cargo);
    c.SC_installPrismMovementHook();
    const phase = c.ACTION_SC_PRISM_PHASE, transport = c.ACTION_SC_PRISM_TRANSPORT;
    phase.perform(action(prism, point(2,1)), map);
    assert.deepEqual([prism.pos, prism.movement, prism.moved, prism.hp, prism.getLoadedUnit(0)],
        [point(2,1), 0, true, 7.5, cargo]);
    assert.equal(c.SC_WARP_PRISM.getUnitType(), "air");
    assert.match(c.SC_WARP_PRISM.getName(prism), /Phase Mode/);
    assert.equal(c.SC_WARP_PRISM.getLoadingPlace(), 2);
    assert.ok(c.SC_WARP_PRISM.actionList.includes("ACTION_UNLOAD"));
    assert.equal(c.MOVE_AIR.getMovementpoints(map.getTerrain(2,2), prism, map.getTerrain(2,1)), -1);
    assert.equal(transport.canBePerformed(action(prism),map),false);
    prism.moved = false;
    assert.equal(transport.canBePerformed(action(prism, point(2,2)),map),false);
    transport.perform(action(prism),map);
    assert.deepEqual([prism.movement, prism.moved, prism.hp, prism.cargo.length], [7,true,7.5,1]);
    assert.equal(c.SC_WARP_PRISM.getName(prism),"Warp Prism");
    assert.equal(c.SC_WARP_PRISM.getName("SC_WARP_PRISM"), "Warp Prism");
});

test("Warp In restricts purchases to eight allowed ground units, correct cost and valid adjacent tiles", () =>
{
    const {context:c, map, owner, records, add, point, action, selections} = fixture();
    const prism = add("SC_WARP_PRISM",2,2), warp = c.ACTION_SC_WARP_IN;
    assert.equal(warp.canBePerformed(action(prism),map),false);
    c.ACTION_SC_PRISM_PHASE.perform(action(prism),map);
    assert.equal(warp.canBePerformed(action(prism),map),false);
    prism.moved = false;
    add("SC_ZEALOT",3,2);
    map.getTerrain(2,1).blocked = true;
    assert.equal(selections(warp, action(prism)).length,8);
    assert.deepEqual(selections(warp, action(prism,prism.pos,["SC_ZEALOT"])),[point(1,2),point(2,3)]);
    for (const [id,x,y,cost] of [["SC_ZEALOT",3,2,4000],["SC_ZEALOT",2,1,4000],
        ["SC_ZEALOT",3,3,4000],["SC_ZEALOT",2,3,1],["SC_PHOENIX",2,3,4000]])
        warp.perform(action(prism,prism.pos,[id,x,y],cost),map);
    assert.equal(owner.funds,30000);
    assert.equal(prism.moved,false);
    map.limit = owner.getUnitCount();
    assert.equal(warp.canBePerformed(action(prism),map),false);
    map.limit = 0;
    map.rejectSpawn = true;
    warp.perform(action(prism,prism.pos,["SC_ZEALOT",2,3],4000),map);
    assert.equal(owner.funds,30000);
    map.rejectSpawn = false;
    warp.perform(action(prism,prism.pos,["SC_ZEALOT",2,3],4000),map);
    const unit = map.getTerrain(2,3).getUnit();
    assert.deepEqual([unit.id,unit.moved,unit.produced,owner.funds,prism.moved],["SC_ZEALOT",true,true,26000,true]);
    assert.equal(records.length,1);
    assert.equal(warp.canBePerformed(action(prism),map),false);
});

test("native building and Warp In scripts share Artanis readiness and spend the Prism", () =>
{
    const {context: c, map, owner, enemy, add, action} = fixture();
    const co = {mode: 0, active: true, getPowerMode() { return this.mode; },
        getOwner: () => owner, getMap: () => map};
    owner.buildedUnit = (unit) => c.CO_SC_ARTANIS.buildedUnit(co, unit);
    owner.vars.createVariable("SC_RESEARCH_REAVER_CAPACITY").writeDataInt32(1);
    const spawn = map.spawnUnit.bind(map);
    map.spawnUnit = (...args) => Object.assign(spawn(...args), {
        setMaxAmmo1(value) { this.maxAmmo = value; }, setAmmo1(value) { this.ammo = value; },
    });
    const existing = add("SC_ZEALOT", 0, 0, {moved: true});

    for (const [mode, current, active, spent] of [[0, owner, true, true], [1, owner, true, false],
        [2, owner, true, false], [2, enemy, true, true], [1, owner, false, true], [0, owner, true, true]])
    {
        co.mode = mode;
        co.active = active;
        map.current = owner;
        owner.funds = 30000;
        const prism = add("SC_WARP_PRISM", 2, 2);
        c.SC_setPrismMode(prism, true);

        // Exercise the ordinary purchase handler for a Factory and an Airport.
        map.current = current;
        for (const [id, x, kind] of [["SC_ZEALOT", 0, "FACTORY"], ["SC_PHOENIX", 1, "AIRPORT"]])
        {
            const target = {x, y: 4};
            c.ACTION_BUILD_UNITS.perform({
                startReading() {}, readDataString: () => id, getTarget: () => target, getCosts: () => 4000,
                getTargetBuilding: () => ({getOwner: () => owner, getBuildingID: () => kind}),
            }, map);
            const purchased = map.getTerrain(x, 4).getUnit();
            assert.equal(purchased.moved, spent);
            purchased.pos = null;
        }

        map.current = owner; // Warp In itself rejects actions taken after the turn has ended.
        const warp = c.ACTION_SC_WARP_IN;
        const purchase = action(prism, prism.pos, ["SC_REAVER", 2, 3], 4000);
        warp.perform(purchase, map);
        const reaver = map.getTerrain(2, 3).getUnit();
        assert.deepEqual([reaver.moved, reaver.ammo, reaver.maxAmmo, prism.moved, owner.funds, existing.moved],
            [mode === 0 || !active, 3, 3, true, 18000, true]);
        assert.equal(warp.canBePerformed(action(prism), map), false);
        reaver.pos = prism.pos = null;
    }
});

test("Nydus Travel repeatedly uses already-spent entrance and exit without spending either or holding cargo", () =>
{
    const {context:c, map, add, enemy, point, action, selections, finish} = fixture();
    const entrance = add("SC_NYDUS_NETWORK",1,1,{moved:true}), exit = add("SC_NYDUS_WORM",4,4,{moved:true});
    add("SC_NYDUS_WORM",0,5,{owner:enemy});
    const a = add("SC_ZERGLING",1,2), b = add("SC_ZERGLING",2,1);
    c.SC_installNydusLoadHook();
    assert.ok(c.UNIT.getActions(a,map).includes("ACTION_SC_NYDUS_TRAVEL"));
    assert.ok(c.UNIT.getActions(a,map).includes("ACTION_LOAD"));
    const travel = c.ACTION_SC_NYDUS_TRAVEL;
    for (const [u,tile] of [[a,point(4,3)],[b,point(5,4)]])
    {
        const start = action(u,entrance.pos);
        assert.equal(travel.canBePerformed(start,map),true);
        assert.deepEqual(selections(travel,start),[exit.pos]);
        travel.perform(action(u,entrance.pos,[0,5,tile.x,tile.y]),map);
        assert.equal(u.moved,false);
        travel.perform(action(u,entrance.pos,[4,4,tile.x,tile.y]),map);
        finish();
        assert.deepEqual([u.pos,u.moved,u.hp,u.energy,u.energyRestored,entrance.cargo.length,entrance.moved,exit.moved],
            [tile,true,7.5,50,true,0,true,true]);
    }
});

test("Ordinary stored Nydus cargo unloads without spending the source or destination", () =>
{
    const {context:c, map, add, point, action} = fixture();
    const entrance = add("SC_NYDUS_NETWORK",1,1), exit = add("SC_NYDUS_WORM",4,4);
    const cargo = add("SC_ZERGLING",1,2);
    entrance.loadUnit(cargo);
    c.ACTION_SC_NYDUS_UNLOAD.perform(action(entrance,entrance.pos,[4,4,5,4]),map);
    assert.deepEqual([cargo.pos,cargo.moved,entrance.moved,exit.moved,entrance.cargo.length],[point(5,4),true,false,false,0]);
});

test("A spent Nydus carrier can unload at a legal corner without reactivating other actions", () =>
{
    for (const id of ["SC_NYDUS_NETWORK", "SC_NYDUS_WORM"])
    {
        const {context:c, map, add, point, action, selections} = fixture();
        for (const script of ["ACTION_SC_ABILITIES", "ACTION_SC_SPAWN_NYDUS_WORM"])
            vm.runInContext(fs.readFileSync(path.join(mod, "actions", script + ".js"), "utf8"), c);
        c.SC_getEnergy = u => u.energy;
        c[id] = {abilities: ["ACTION_SC_NYDUS_UNLOAD"]};
        if (id === "SC_NYDUS_NETWORK") c[id].abilities.unshift("ACTION_SC_SPAWN_NYDUS_WORM");
        const n = add(id, 0, 0, {moved:true, energy:200});
        const cargo = add("SC_ZERGLING", 1, 0);
        const unload = c.ACTION_SC_NYDUS_UNLOAD, menu = c.ACTION_SC_ABILITIES;
        assert.equal(menu.canBePerformed(action(n), map), false);
        n.loadUnit(cargo);
        assert.equal(menu.canBePerformed(action(n), map), true);
        assert.equal(c.ACTION_SC_SPAWN_NYDUS_WORM.canBePerformed(action(n), map), false);
        assert.equal(unload.canBePerformed(action(n, point(1, 0)), map), false);
        assert.deepEqual(selections(unload, action(n)), [n.pos]);
        assert.deepEqual(selections(unload, action(n, n.pos, [0, 0])), [point(1, 0), point(0, 1)]);
        assert.equal(c.SC_castTarget(action(n), map, n.pos), null);
        for (const invalid of [[0,0,-1,0], [0,0,1,1], [0,0,0,0], [0,0,0,2]])
        {
            unload.perform(action(n, n.pos, invalid), map);
            assert.equal(n.getLoadedUnit(0), cargo);
        }
        const a = action(n,n.pos,["ACTION_SC_NYDUS_UNLOAD",0,0,1,0]);
        a.getInputStep = () => 3;
        menu.perform(a,map);
        assert.deepEqual([n.moved,n.energy,n.cargo.length,cargo.pos,cargo.moved], [true,200,0,point(1,0),true]);
        assert.equal(menu.canBePerformed(action(n), map), false);
    }
});

test("Nydus exit eligibility is checked again at execution and failed orders keep cargo", () =>
{
    const {context:c, map, add, point, enemy, action, selections} = fixture();
    const n = add("SC_NYDUS_WORM",0,0,{moved:true});
    const exit = add("SC_NYDUS_NETWORK",4,4,{energy:0});
    const cargo = add("SC_ZERGLING",0,1);
    n.loadUnit(cargo);
    add("SC_ZERGLING",1,0);
    map.getTerrain(0,1).blocked = true;
    const unload = c.ACTION_SC_NYDUS_UNLOAD;
    const order = action(n,n.pos,[4,4,3,4]);
    assert.deepEqual(selections(unload,action(n)), [exit.pos]);
    for (const [u,key,bad] of [[exit,"owner",enemy],[exit,"neural",1],[n,"neural",1],[n,"stasis",true]])
    {
        const prev = u[key];
        u[key] = bad;
        assert.equal(unload.canBePerformed(action(n),map),false);
        unload.perform(order,map);
        assert.equal(n.getLoadedUnit(0),cargo);
        u[key] = prev;
    }
    map.getTerrain(3,4).blocked = true;
    unload.perform(order,map);
    assert.equal(n.getLoadedUnit(0),cargo);
    map.getTerrain(3,4).blocked = false;
    unload.perform(order,map);
    assert.deepEqual([cargo.pos,cargo.moved,n.moved,exit.moved,exit.energy], [point(3,4),true,true,false,0]);
});
