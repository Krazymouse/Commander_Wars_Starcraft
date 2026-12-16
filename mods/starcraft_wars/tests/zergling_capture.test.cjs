const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function loadZergling()
{
    const context = vm.createContext({ qsTr: text => text, INFANTRY: {}, SC_createZergUnit: spec => spec });
    const filename = path.join(__dirname, "../scripts/units/sc_zergling.js");
    vm.runInContext(fs.readFileSync(filename, "utf8"), context, { filename });
    return context.SC_ZERGLING;
}

// Unit::getCaptureRate adds the scripted bonus to rounded HP and any CO bonuses.
function captureRate(script, hp, coBonus = 0)
{
    return hp + script.getCaptureBonus({ getHpRounded: () => hp }) + coBonus;
}

test("Zergling captures at 75 percent of rounded HP, rounded down with a one-point minimum", () =>
{
    const zergling = loadZergling();
    assert.equal(zergling.cost, 500);
    assert.equal(zergling.capture, true);
    assert.deepEqual(Array.from({ length: 10 }, (_, index) => captureRate(zergling, index + 1)),
        [1, 1, 2, 3, 3, 4, 5, 6, 6, 7]);
    assert.equal(captureRate(zergling, 10, 2), 9);
});

test("a full-health Zergling needs three capture actions for a standard property", () =>
{
    const zergling = loadZergling();
    const rate = captureRate(zergling, 10);
    assert.equal(rate, 7);
    assert.equal(rate * 2, 14);
    assert.ok(rate * 3 >= 20);
    assert.equal(Math.ceil(20 / rate), 3);
});
