const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function loadZergling()
{
    const nativeUnit = { getCaptureBonus: () => 0 };
    const context = vm.createContext({ qsTr: text => text, INFANTRY: {}, SC_createZergUnit: spec => Object.assign(Object.create(nativeUnit), spec) });
    const filename = path.join(__dirname, "../scripts/units/sc_zergling.js");
    vm.runInContext(fs.readFileSync(filename, "utf8"), context, { filename });
    return context.SC_ZERGLING;
}

// Model the native additive capture calculation using the inherited zero modifier.
function captureRate(script, hp, coBonus = 0)
{
    return hp + script.getCaptureBonus({ getHpRounded: () => hp }) + coBonus;
}

test("Zergling retains normal capture speed and its 500-fund cost", () =>
{
    const zergling = loadZergling();
    assert.equal(zergling.cost, 500);
    assert.equal(zergling.capture, true);
    assert.equal(Object.hasOwn(zergling, "getCaptureBonus"), false);
    assert.deepEqual(Array.from({ length: 10 }, (_, index) => captureRate(zergling, index + 1)),
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.equal(captureRate(zergling, 10, 2), 12);
});

test("a full-health Zergling captures a standard property in two actions", () =>
{
    const rate = captureRate(loadZergling(), 10);
    assert.equal(rate, 10);
    assert.equal(Math.ceil(20 / rate), 2);
});
