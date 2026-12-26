const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function scripts(values, files) {
    const env = vm.createContext({ qsTr: (text) => text, ...values });
    env.Global = env;
    for (const file of files) {
        const filename = path.join(__dirname, "../scripts", file + ".js");
        vm.runInContext(fs.readFileSync(filename, "utf8"), env, { filename });
    }
    return env;
}

test("All paid morph menu labels follow the charged price, including a changed configuration", () => {
    const cases = [
        ["ZERGLING", "BANELING", "Baneling", 1500],
        ["OVERLORD", "OVERSEER", "Overseer", 3000],
        ["ROACH", "RAVAGER", "Ravager", 5000],
        ["HYDRALISK", "LURKER", "Lurker", 7000],
        ["CORRUPTOR", "BROOD_LORD", "Brood Lord", 8000],
    ];
    const c = scripts(
        {
            ACTION: {},
            SC_actionUnit: (a) => a.unit,
            SC_moveForAction() {},
            SC_refreshZergIcons() {},
            SC_castArtwork() {},
            LAND: { getMovementpoints: () => 1 },
        },
        ["general/sc_zerg_morph", ...cases.map((a) => "actions/ACTION_SC_MORPH_" + a[1])],
    );
    for (const [from, id, title, cost] of cases) {
        const dest = "SC_" + (id === "LURKER" ? "LURKER_UNBURROWED" : id);
        c[dest] = { getMovementType: () => "LAND" };
        let funds = cost - 1;
        const owner = {
            getFunds: () => funds,
            addFunds: (n) => {
                funds += n;
            },
        };
        const unit = {
            getOwner: () => owner,
            getLoadedUnitCount: () => 0,
            getCapturePoints: () => 0,
            getHp: () => 8,
            setHp() {},
            setCapturePoints() {},
            setHidden() {},
            transformUnit(name) {
                this.name = name;
            },
            setHasMoved(v) {
                this.spent = v;
            },
        };
        const a = { unit, getActionTarget: () => ({ x: 0, y: 0 }) };
        const map = { getTerrain: () => ({}) };
        const morph = c["ACTION_SC_MORPH_" + id];
        assert.equal(morph.getActionText(), "Morph " + title + " (" + cost.toLocaleString("en-US") + ")");
        assert.equal(morph.canBePerformed(a, map), false);
        morph.perform(a, map);
        assert.deepEqual([funds, unit.spent], [cost - 1, undefined]);
        funds++;
        assert.ok(morph.canBePerformed(a, map));
        morph.perform(a, map);
        assert.deepEqual([funds, unit.name, unit.spent], [0, dest, true]);
        assert.equal(c.SC_zergMorph(from, dest, "Alternate", 12500).getName(), "Alternate (12,500)");
    }
    assert.equal(c.SC_zergMorph("A", "B", "Burrow", 0).getActionText(), "Burrow");
});

test("Immobilization Wave preserves the native strike and recharges only Kerrigan's own existing Network", () => {
    const enemy = {},
        ally = {},
        owner = { getPlayerID: () => 0, isEnemy: (p) => p === enemy };
    const units = [];
    const co = { getOwner: () => owner };
    const map = {
        getMapWidth: () => units.length,
        getMapHeight: () => 1,
        getTerrain: (x) => ({ getUnit: () => units[x] }),
    };
    const c = scripts(
        {
            CO: {},
            SC_researchBuildingActions() {},
            SC_isGroundOrAir: () => true,
            SC_isJumpingIn: () => false,
            SC_blockHit: () => false,
            DIALOG_ANIMATION_BUILDER: function () {
                this.displayAnimation = () => {};
            },
        },
        ["general/sc_energy", "general/sc_zerg_status", "cos/co_sc_kerrigan"],
    );
    c.SC_setZergUnitStatus = (unit, key, value) => {
        unit[key] = value;
    };
    function add(id, p, spent, hp = 10) {
        const vars = new Map();
        const unit = {
            spent,
            hp,
            getUnitID: () => "SC_" + id,
            getOwner: () => p,
            getMap: () => null,
            getVariables: () => ({
                getVariable: (k) => vars.get(k),
                deleteVariable: (k) => vars.delete(k),
                createVariable(k) {
                    const v = {
                        writeDataInt32(n) {
                            this.n = n;
                        },
                        readDataInt32() {
                            return this.n;
                        },
                    };
                    vars.set(k, v);
                    return v;
                },
            }),
            getHp() {
                return this.hp;
            },
            setHp(n) {
                this.hp = n;
            },
        };
        c.SC_setEnergy(unit, 25);
        units.push(unit);
        return unit;
    }
    const wave = () => c.CO_SC_KERRIGAN.activateSuperpower(co, 2, map);
    const worm = add("NYDUS_WORM", owner, false);
    const foreign = add("NYDUS_NETWORK", enemy, true);
    const other = add("NYDUS_NETWORK", ally, true);
    const weak = add("MARINE", enemy, false, 1);
    wave();
    assert.equal(units.length, 4);
    assert.deepEqual([foreign.hp, weak.hp, foreign[c.SC_WAVE], weak[c.SC_WAVE]], [9, 1, 1, 1]);
    const n = add("NYDUS_NETWORK", owner, true);
    for (const spent of [true, false]) {
        n.spent = spent;
        c.SC_setEnergy(n, 0);
        wave();
        assert.equal(c.SC_getEnergy(n), 200);
        assert.equal(n.spent, spent);
        assert.deepEqual([worm, other, foreign].map(c.SC_getEnergy), [25, 25, 25]);
        assert.equal(n.hp, 10);
    }
});
