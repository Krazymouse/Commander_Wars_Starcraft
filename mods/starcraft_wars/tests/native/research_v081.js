// Native Beta 40.1 fixture. The launcher injects paths as SC_AUDIT.
var qaMenu, qaBuilt = false, qaStep = 0, qaNext = 0, qaDeadline;
var qaOptions = [], qaEnding = null, qaHandoffAt = 0;

function qaLog(text) { GameConsole.print("SC081 " + text, 1); }
function qaAssert(text, value)
{
    if (!value) { throw new Error(text); }
    qaLog("PASS " + text);
}
function qaMap() { return qaMenu.getMap(); }
function qaPlayer(i) { return qaMap().getPlayer(i); }
function qaAt(x, y) { return qaMap().getTerrain(x, y).getUnit(); }
function qaBuilding(x, y) { return qaMap().getTerrain(x, y).getBuilding(); }
function qaInput() { return qaMap().getCurrentPlayer().getBaseGameInput(); }
function qaClick(x, y)
{
    var input = qaInput();
    input.cursorMoved(x, y);
    input.leftClick(x, y);
}
function qaBuy(x, y, id, cost)
{
    qaClick(x, y);
    qaInput().menuItemSelected(id, cost);
}
function qaAction(id, x, y, dx, dy, tx, ty)
{
    qaClick(x, y);
    qaClick(dx, dy);
    qaInput().menuItemSelected(id, 0);
    if (tx !== undefined) { qaClick(tx, ty); }
}
function qaEnd()
{
    qaEnding = qaMap().getCurrentPlayer().getPlayerID();
    qaHandoffAt = Date.now() + 2500;
    qaInput().nextTurn();
}
function qaMP(unit) { return unit.getMovementpoints(unit.getPosition()); }

var qaSteps = [
    [0, function()
    {
        qaPlayer(0).setFunds(4999);
        qaAssert("only Artanis Harbour exposes Research",
            qaBuilding(4, 4).getActionList().includes("ACTION_SC_RESEARCH") &&
            !qaBuilding(4, 6).getActionList().includes("ACTION_SC_RESEARCH") &&
            !qaBuilding(4, 8).getActionList().includes("ACTION_SC_RESEARCH"));
        qaClick(4, 4);
        qaAssert("native menu displays unaffordable Charge as disabled",
            qaOptions.length === 5 && qaOptions[0].includes("+1 movement") &&
            qaOptions[1] === "SC_RESEARCH_CHARGE" && qaOptions[3] === 5000 &&
            !qaOptions[4] && qaOptions[0].includes("Insufficient funds"));
        qaInput().menuItemSelected("SC_RESEARCH_CHARGE", 5000);
    }],
    [0, function()
    {
        qaAssert("unaffordable purchase leaves funds and movement unchanged",
            qaPlayer(0).getFunds() === 4999 && qaMP(qaAt(7, 7)) === 3);
        qaPlayer(0).setFunds(28000);
        qaAction("ACTION_WAIT", 7, 7, 7, 7);
    }],
    [0, function() { qaBuy(3, 4, "SC_ZEALOT", 1500); }],
    [0, function()
    {
        var zealot = qaAt(3, 4);
        qaAssert("native Factory purchase is ready and costs 1500", zealot &&
            zealot.getUnitID() === "SC_ZEALOT" && !zealot.getHasMoved() &&
            qaMP(zealot) === 3 && qaPlayer(0).getFunds() === 26500);
        qaAction("ACTION_CAPTURE", 3, 4, 3, 5);
    }],
    [0, function()
    {
        var zealot = qaAt(3, 5);
        if (!zealot || zealot.getCapturePoints() !== 10 || !zealot.getHasMoved()) { return false; }
        qaAssert("newly purchased Zealot can capture on its purchase turn", !qaAt(3, 4));
    }],
    [0, function() { qaBuy(4, 4, "SC_RESEARCH_CHARGE", 5000); }],
    [0, function()
    {
        qaAssert("Charge transaction pays exactly 5000 and preserves spent state",
            qaPlayer(0).getFunds() === 21500 && qaMP(qaAt(7, 7)) === 4 &&
            qaMP(qaAt(3, 5)) === 4 && qaAt(7, 7).getHasMoved() && qaAt(3, 5).getHasMoved());
        qaAssert("enemy Artanis remains at three movement", qaMP(qaAt(17, 7)) === 3);
        qaClick(4, 4);
        qaAssert("native menu displays Completed as disabled",
            qaOptions[0].includes("Completed") && !qaOptions[4]);
        qaInput().menuItemSelected("SC_RESEARCH_CHARGE", 5000);
    }],
    [0, function()
    {
        qaAssert("duplicate transaction rejects another debit", qaPlayer(0).getFunds() === 21500);
        qaBuy(3, 4, "SC_ZEALOT", 1500);
    }],
    [0, function()
    {
        var zealot = qaAt(3, 4);
        qaAssert("same Factory can produce again and the new Zealot has Charge",
            zealot && !zealot.getHasMoved() && qaMP(zealot) === 4 && qaPlayer(0).getFunds() === 20000);
        qaBuy(3, 6, "SC_WARP_PRISM", 7000);
    }],
    [0, function()
    {
        qaAssert("Airport purchase is ready", qaAt(3, 6) && !qaAt(3, 6).getHasMoved() &&
            qaPlayer(0).getFunds() === 13000);
        qaAction("ACTION_WAIT", 3, 6, 2, 6);
    }],
    [0, function() { qaBuy(3, 6, "SC_WARP_PRISM", 7000); }],
    [0, function()
    {
        qaAssert("same Airport can produce again", qaAt(3, 6) && qaAt(2, 6) &&
            !qaAt(3, 6).getHasMoved() && qaPlayer(0).getFunds() === 6000);
        qaMap().getGameRules().setUnitLimit(qaPlayer(0).getUnitCount());
        qaAssert("native Factory and Airport purchases honor the unit limit",
            !ACTION_BUILD_UNITS.canBePerformed({
                getTargetUnit: function() { return null; },
                getTargetBuilding: function() { return qaBuilding(3, 9); }
            }, qaMap()) && !ACTION_BUILD_UNITS.canBePerformed({
                getTargetUnit: function() { return null; },
                getTargetBuilding: function() { return qaBuilding(3, 10); }
            }, qaMap()));
        qaMap().getGameRules().setUnitLimit(0);
        qaBuy(9, 9, "SC_ADEPT", 3000);
    }],
    [0, function()
    {
        qaAssert("purchased Adept is ready and costs 3000",
            qaAt(9, 9) && !qaAt(9, 9).getHasMoved() && qaPlayer(0).getFunds() === 3000);
        qaAction("ACTION_SC_TRANSFER", 9, 9, 9, 8, 11, 8);
    }],
    [0, function()
    {
        var adept = qaAt(11, 8);
        if (!adept || adept.getCapturePoints() !== 10 || !adept.getHasMoved()) { return false; }
        qaAssert("move, Transfer and begin neutral capture as a single action", !qaAt(9, 8) && !qaAt(9, 9));
    }],
    [0, function() { qaAction("ACTION_SC_TRANSFER", 9, 12, 9, 12, 11, 12); }],
    [0, function()
    {
        var adept = qaAt(11, 12);
        if (!adept || !adept.getHasMoved()) { return false; }
        qaAssert("damaged Adept applies native rounded HP capture against enemy property",
            adept.getCapturePoints() === adept.getHpRounded() && adept.getCapturePoints() === 5 &&
            qaBuilding(11, 12).getOwner() === qaPlayer(1));
    }],
    [0, function() { qaAction("ACTION_SC_TRANSFER", 9, 15, 9, 15, 11, 15); }],
    [0, function()
    {
        qaAssert("Transfer onto owned town spends the action without capturing",
            qaAt(11, 15) && qaAt(11, 15).getHasMoved() && qaAt(11, 15).getCapturePoints() === 0);
        // Transfer ownership directly in the fixture, then test the resulting live state.
        qaBuilding(4, 4).setOwner(qaPlayer(1));
        qaAssert("losing the last Harbour does not remove Charge or transfer it to its captor",
            qaMP(qaAt(7, 7)) === 4 && qaMP(qaAt(17, 7)) === 3);
        qaMenu.saveMap(SC_AUDIT.saveName);
    }],
    [0, function()
    {
        if (settings.getLastSaveGame() !== SC_AUDIT.saveName) { return false; }
        ++qaStep;
        qaMenu.loadSaveGame(SC_AUDIT.saveName);
        return null;
    }],
    [0, function()
    {
        qaAssert("save and reload preserve player research, spent flag and capture progress",
            qaMP(qaAt(7, 7)) === 4 && qaMP(qaAt(17, 7)) === 3 && qaAt(7, 7).getHasMoved() &&
            qaAt(11, 8).getCapturePoints() === 10 && qaAt(11, 12).getCapturePoints() === 5 &&
            qaBuilding(4, 4).getOwner() === qaPlayer(1));
        qaEnd();
    }],
    [1, function()
    {
        qaAssert("captor's Research menu offers its own independent Charge",
            qaBuilding(4, 4).getActionList().includes("ACTION_SC_RESEARCH") && qaMP(qaAt(17, 7)) === 3);
        qaEnd();
    }],
    [0, function() { qaAction("ACTION_CAPTURE", 11, 8, 11, 8); }],
    [0, function()
    {
        if (qaBuilding(11, 8).getOwner() !== qaPlayer(0)) { return false; }
        qaAssert("ordinary capture completes the progress started by Transfer",
            qaAt(11, 8).getCapturePoints() === 0 && qaAt(11, 8).getHasMoved());
    }],
    [0, function() { qaEnd(); }],
    [1, function()
    {
        qaPlayer(1).setCO("CO_ANDY", 0);
        qaAssert("vanilla commander has no Research on a Harbour",
            !qaBuilding(4, 4).getActionList().includes("ACTION_SC_RESEARCH"));
        qaBuy(16, 17, "INFANTRY", 1000);
    }],
    [1, function()
    {
        qaAssert("Andy's native purchase starts spent",
            qaAt(16, 17) && qaAt(16, 17).getUnitID() === "INFANTRY" && qaAt(16, 17).getHasMoved());
        qaLog("DONE");
        return null;
    }]
];

function qaTick()
{
    var now = Date.now();
    try
    {
        if (now > qaDeadline) { throw new Error("Timeout at step " + qaStep); }
        var current = qaMap().getCurrentPlayer().getPlayerID();
        if (qaEnding !== null)
        {
            if (current !== qaEnding)
            {
                qaEnding = null;
                qaNext = Math.max(qaNext, now + 2000);
            }
            else if (now >= qaHandoffAt && qaInput().inputAllowed())
            {
                qaEnd();
            }
        }
        if (qaEnding === null && now >= qaNext && current === qaSteps[qaStep][0] && qaInput().inputAllowed())
        {
            var result = qaSteps[qaStep][1]();
            if (result === null) { return; }
            if (result !== false)
            {
                ++qaStep;
                qaNext = now + 1800;
            }
        }
    }
    catch (error)
    {
        qaLog("FAIL step " + qaStep + " " + error + " " + error.stack);
        return;
    }
    GameConsole.sigExecuteCommand("qaTick()");
}

var Init = {
    main: function(menu)
    {
        if (qaBuilt) { menu.enterSingleplayer([".map"]); }
        else { menu.enterEditor(); }
    },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap(), p = map.getPlayer(0), q = map.getPlayer(1);
        [["HQ", 1, 1, p], ["HQ", 18, 18, q], ["FACTORY", 3, 4, p], ["AIRPORT", 3, 6, p],
         ["FACTORY", 3, 9, p], ["AIRPORT", 3, 10, p], ["FACTORY", 9, 9, p],
         ["FACTORY", 16, 17, q], ["HARBOUR", 4, 4, p], ["HARBOUR", 4, 6, null],
         ["TOWN", 4, 8, p], ["TOWN", 3, 5, null], ["TOWN", 11, 8, null], ["TOWN", 11, 12, q],
         ["TOWN", 11, 15, p]].forEach(function(row)
        {
            map.replaceBuilding(row[0], row[1], row[2]);
            if (row[3]) { map.getTerrain(row[1], row[2]).getBuilding().setOwner(row[3]); }
        });
        [["SC_ZEALOT", 7, 7, p], ["SC_ZEALOT", 17, 7, q], ["SC_ADEPT", 9, 12, p], ["SC_ADEPT", 9, 15, p]].forEach(function(row)
        {
            var unit = map.spawnUnit(row[1], row[2], row[0], row[3], 0, true);
            if (row[2] === 12) { unit.setHp(4.5); }
        });
        map.optimizePlayers();
        menu.saveMap(SC_AUDIT.mapDirectory + SC_AUDIT.mapName);
        qaBuilt = true;
        menu.exitEditor();
    },
    mapsSelection: function(menu)
    {
        menu.selectMap(SC_AUDIT.mapDirectory, SC_AUDIT.mapName);
        menu.buttonNext();
        menu.buttonNext();
        var selection = menu.getPlayerSelection();
        selection.selectPlayerAi(0, 0);
        selection.selectPlayerAi(1, 0);
        selection.playerCO1Changed("CO_SC_ARTANIS", 0);
        selection.playerCO1Changed("CO_SC_ARTANIS", 1);
        menu.startGame();
    },
    gameMenu: function(menu)
    {
        qaMenu = menu;
        if (qaStep === 0)
        {
            var nativeStepData = ACTION_SC_RESEARCH.getStepData;
            ACTION_SC_RESEARCH.getStepData = function(action, data, map)
            {
                nativeStepData.call(this, action, {
                    addData: function(label, id, icon, cost, enabled)
                    {
                        if (id === "SC_RESEARCH_CHARGE") { qaOptions = [label, id, icon, cost, enabled]; }
                        data.addData(label, id, icon, cost, enabled);
                    }
                }, map);
            };
        }
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setMovementAnimations(false);
        settings.setOverworldAnimations(false);
        settings.setAnimationSpeed(100);
        GameConsole.setDeveloperMode(true);
        qaDeadline = Date.now() + 110000;
        qaNext = Date.now() + 1800;
        GameConsole.sigExecuteCommand("qaTick()");
    }
};
