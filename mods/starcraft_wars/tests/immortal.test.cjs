const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mod = path.resolve(__dirname, "..");
const repo = process.env.STARCRAFT_WARS_SOURCE || path.resolve(mod, "../..");

function fighter(id)
{
    const vars = new Map();
    return {
        getUnitID: () => id, getVariables: () => ({
            getVariable: key => vars.get(key),
            createVariable: key => ({writeDataInt32: value => vars.set(key, value)})
        }),
        updateSprites() { this.refreshed = true; },
        getWeapon1ID: () => "gun", hasAmmo1: () => true,
        getWeapon2ID: () => "", hasAmmo2: () => false,
        canAttackWithWeapon: () => true, isAttackable: () => true,
        canCounterAttack: () => true, getFirstStrike: () => false,
        getPosition: () => ({x:1, y:1}), getVirtualHp: () => 10
    };
}

function duel(attacker, defender)
{
    const ctx = vm.createContext({
        ACTION: {}, globals: {roundUp: Math.ceil},
        Global: {gun: {getBaseDamage: () => 150}},
        Qt: {point: (x,y) => ({x,y}), rect: (x,y,width,height) => ({x,y,width,height})}
    });
    for (const file of [path.join(repo, "resources/scripts/actions/ACTION_FIRE.js"),
                        path.join(mod, "scripts/general/sc_immortal_barrier.js")])
    {
        vm.runInContext(fs.readFileSync(file, "utf8"), ctx);
    }
    const map = {onMap: () => true, getTerrain: () => ({getUnit: () => defender, getBuilding: () => null})};
    const fire = ctx.ACTION_FIRE;
    // Keep native weapon selection, attack ordering and remaining-HP calculation.
    fire.calcDamage = (action, unit, weapon, pos, hp) => hp <= 0 ? -1 : hp * 15;
    fire.battle = (map, unit, damage, weapon, x, y, retaliation) => [damage, retaliation];
    ctx.SC_installBarrierHooks();
    ctx.SC_installBarrierHooks();
    return {
        preview: () => fire.calcBattleDamage2(map, null, attacker, {x:0,y:1}, 1, 1, 0),
        resolve: (r, simulate = false) => fire.battle(map, attacker, r.x, r.y, 1, 1, r.width, r.height, false, simulate),
        shield: ctx.SC_hasBarrier
    };
}

test("a lethal hit is blocked and the Immortal returns fire at full HP", () =>
{
    const d = fighter("SC_IMMORTAL");
    const fight = duel(fighter("SC_MARINE"), d);
    const r = fight.preview();
    assert.deepEqual([r.x, r.y, r.width, r.height], [0, 0, 150, 0]);
    fight.resolve(r, true);
    assert.ok(fight.shield(d));
    assert.deepEqual(fight.resolve(fight.preview()), [0, 150]);
    assert.ok(d.refreshed);
    assert.equal(fight.shield(d), false);
    assert.deepEqual(fight.resolve(fight.preview()), [150, -1]);
});

test("only actual return fire spends the attacking Immortal's bubble", () =>
{
    const a = fighter("SC_IMMORTAL"), d = fighter("SC_IMMORTAL");
    const fight = duel(a, d);
    d.canCounterAttack = () => false;
    assert.deepEqual(fight.resolve(fight.preview()), [0, -1]);
    assert.ok(fight.shield(a));
    assert.equal(fight.shield(d), false);
    d.canCounterAttack = d.getFirstStrike = () => true;
    assert.deepEqual(fight.resolve(fight.preview()), [150, 0]);
    assert.equal(fight.shield(a), false);
});
