const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const scripts = path.join(__dirname, "../scripts");

function fixture()
{
    const context = vm.createContext({ACTION: {}, CO: {}, qsTr: (text) => text});
    for (const name of ["general/sc_research", "actions/ACTION_SC_RESEARCH", "cos/co_sc_artanis"])
    {
        const file = path.join(scripts, name + ".js");
        vm.runInContext(fs.readFileSync(file, "utf8"), context, {filename: file});
    }
    function player(commander)
    {
        const data = new Map();
        const result = {
            funds: 10000,
            slots: [],
            getCO(slot) { return this.slots[slot] ?? null; },
            getFunds() { return this.funds; },
            addFunds(amount) { this.funds += amount; },
            getVariables() { return {
                getVariable: (id) => data.has(id) ? {readDataInt32: () => data.get(id)} : null,
                createVariable: (id) => ({writeDataInt32: (value) => data.set(id, value)}),
            }; },
        };
        result.slots.push({getCoID: () => commander, getOwner: () => result});
        return result;
    }
    const own = player("CO_SC_ARTANIS");
    const rival = player("CO_SC_ARTANIS");
    const raynor = player("CO_SC_RAYNOR");
    const map = {current: own, getCurrentPlayer() { return this.current; }};
    const building = {id: "HARBOUR", owner: own, getOwner() { return this.owner; },
        getBuildingID() { return this.id; }};
    const action = {
        target: null, step: 1, id: "SC_RESEARCH_CHARGE", cost: 5000,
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
            setHasMoved(value) { this.moved = value; }};
    }
    function options()
    {
        const items = [];
        context.ACTION_SC_RESEARCH.getStepData(action, {addData: (...item) => items.push(item)}, map);
        return items;
    }
    return {own, rival, raynor, map, building, action, unit, options,
        research: context.ACTION_SC_RESEARCH, artanis: context.CO_SC_ARTANIS};
}

test("Harbour Research advertises the effect, affordability and completion", () =>
{
    const {own, rival, map, building, action, options, artanis, research} = fixture();
    assert.deepEqual(Array.from(artanis.getAdditionalBuildingActions(own.getCO(0), building)), ["ACTION_SC_RESEARCH"]);
    assert.equal(artanis.getAdditionalBuildingActions(rival.getCO(0), building).length, 0);
    assert.ok(research.canBePerformed(action, map));
    own.funds = 4999;
    assert.deepEqual(options(), [[
        "Charge (5000 funds) · Owned Zealots gain +1 movement. Insufficient funds",
        "SC_RESEARCH_CHARGE", "repair", 5000, false,
    ]]);
    own.funds = 5000;
    assert.equal(options()[0][4], true);
    research.perform(action, map);
    assert.match(options()[0][0], /Completed/);
    assert.equal(options()[0][4], false);
});

test("Research rejects wrong ownership, commander, target, cost, step, ID and duplicate", () =>
{
    const {own, rival, raynor, map, building, action, research} = fixture();
    for (const state of [{target: {}}, {step: 0}, {cost: 4999}, {id: "UNKNOWN"}])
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
    own.funds = 4999;
    research.perform(action, map);
    assert.equal(own.funds, 4999);
    own.funds = 10000;
    research.perform(action, map);
    research.perform(action, map);
    assert.equal(own.funds, 5000);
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

test("Swift Retribution readies purchases by this Artanis through the native purchase hook", () =>
{
    const {own, rival, unit, artanis} = fixture();
    const purchases = [unit(own), unit(own, "SC_OBSERVER")];
    const foreign = unit(rival);
    for (const entry of [...purchases, foreign])
    {
        artanis.buildedUnit(own.getCO(0), entry);
    }
    assert.deepEqual([...purchases, foreign].map((entry) => entry.moved), [false, false, true]);
});
