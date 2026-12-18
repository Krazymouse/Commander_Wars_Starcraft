// Official Beta 40.1 Build 1 fixture. Prefix with SC_PROFILE, the absolute path to a disposable profile.
var qaBuilt = false, qaMenu, qaStep = 0, qaNext, qaDeadline, qaLanding;
var qaEnding = null, qaHandoffAt;
var qaDirectory = SC_PROFILE + "/maps/2_player/";
var qaSave = SC_PROFILE + "/savegames/artanis-active.sav";
var qaMapName = "ArtanisProductionQA.map";
function qaLog(text) { GameConsole.print("SC1115 " + text, 2); }
function qaAssert(text, result)
{
    if (!result) { throw new Error(text); }
    qaLog("PASS " + text);
}
function qaMap() { return qaMenu.getMap(); }
function qaPlayer() { return qaMap().getPlayer(0); }
function qaCO() { return qaPlayer().getCO(0); }
function qaInput() { return qaMap().getCurrentPlayer().getBaseGameInput(); }
function qaAt(x, y) { return qaMap().getTerrain(x, y).getUnit(); }
function qaClick(x, y)
{
    var input = qaInput();
    input.cursorMoved(x, y);
    input.leftClick(x, y);
}
function qaBuy(x, y, id)
{
    var building = qaMap().getTerrain(x, y).getBuilding();
    if (!building || building.getConstructionList().indexOf(id) < 0)
    {
        throw new Error("Unavailable " + id + " at " + x + "," + y + " " +
            (building ? building.getBuildingID() + " " + building.getConstructionList() : "no building"));
    }
    qaMap().centerMap(x, y);
    qaClick(x, y);
    qaInput().menuItemSelected(id, qaPlayer().getCosts(id, Qt.point(x, y)));
}
function qaWarp(x, y, id)
{
    if (!SC_isPrismPhased(qaAt(x, y))) { throw new Error("Expected Phase Mode at " + x + "," + y); }
    qaMap().centerMap(x, y);
    qaClick(x, y);
    qaClick(x, y);
    qaInput().menuItemSelected("ACTION_SC_WARP_IN", 0);
    qaInput().menuItemSelected(id, qaPlayer().getCosts(id, Qt.point(x, y)));
    qaLanding = Qt.point(x + 1, y);
}
function qaSelectLanding()
{
    qaClick(qaLanding.x, qaLanding.y);
    qaLanding = null;
}
function qaActivate(superpower)
{
    var co = qaCO(), stars = superpower ? 7 : 4;
    co.setPowerFilled(stars - 0.01);
    qaAssert("below native " + stars + "-star threshold",
        superpower ? !co.canUseSuperpower() : !co.canUsePower());
    co.setPowerFilled(stars);
    qaAssert("at native " + stars + "-star threshold",
        superpower ? co.canUseSuperpower() : co.canUsePower());
    qaClick(0, 0);
    qaInput().menuItemSelected(superpower ? "ACTION_ACTIVATE_SUPERPOWER_CO_0" : "ACTION_ACTIVATE_POWER_CO_0", 0);
}
function qaEndTurn()
{
    qaEnding = qaMap().getCurrentPlayer().getPlayerID();
    qaHandoffAt = Date.now() + 3500;
    qaInput().nextTurn();
}
function qaUnit(x, y, id, spent)
{
    var unit = qaAt(x, y);
    return unit && unit.getUnitID() === id && unit.getHasMoved() === spent;
}
var qaCases = [
    [0, function()
    {
        qaPlayer().setFunds(200000);
        qaAssert("4 normal stars plus 3 superpower stars",
            qaCO().getPowerStars() === 4 && qaCO().getSuperpowerStars() === 3);
        qaClick(4, 4);
        qaInput().menuItemSelected("SC_RESEARCH_AMULET", 7000);
    }],
    [0, function()
    {
        qaAssert("native Harbour purchase pays revised Amulet cost",
            qaPlayer().getFunds() === 193000 && SC_hasResearch(qaPlayer(), SC_RESEARCH_BY_ID.SC_RESEARCH_AMULET));
        qaBuy(3, 4, "SC_ZEALOT");
    }],
    [0, function()
    {
        qaAssert("pre-power Factory purchase is spent", qaUnit(3, 4, "SC_ZEALOT", true));
        qaClick(7, 6);
        qaClick(7, 6);
        qaInput().menuItemSelected("ACTION_WAIT", 0);
    }],
    [0, function() { qaActivate(false); }],
    [0, function()
    {
        qaAssert("COP activated and existing spent units stay spent",
            qaCO().getPowerMode() === GameEnums.PowerMode_Power && qaUnit(3, 4, "SC_ZEALOT", true) &&
            qaUnit(7, 6, "SC_ZEALOT", true) && qaAt(15, 7).getHp() === 10);
        qaBuy(3, 6, "SC_PHOENIX");
    }],
    [0, function()
    {
        if (!qaAt(3, 6)) { qaBuy(3, 6, "SC_PHOENIX"); return false; }
        qaAssert("COP Airport purchase is ready", qaUnit(3, 6, "SC_PHOENIX", false));
        qaBuy(3, 8, "SC_ZEALOT");
    }],
    [0, function()
    {
        qaAssert("COP Factory purchase is ready", qaUnit(3, 8, "SC_ZEALOT", false));
        qaClick(3, 8);
        qaClick(4, 8);
        qaInput().menuItemSelected("ACTION_CAPTURE", 0);
    }],
    [0, function()
    {
        qaAssert("COP Factory purchase can move and capture immediately",
            qaUnit(4, 8, "SC_ZEALOT", true) && qaAt(4, 8).getCapturePoints() === 10);
        qaWarp(7, 8, "SC_HIGH_TEMPLAR");
    }],
    [0, function()
    {
        qaAssert("COP Warp In is ready with upgraded starting energy and spends the Prism",
            qaUnit(8, 8, "SC_HIGH_TEMPLAR", false) && SC_getEnergy(qaAt(8, 8)) === 200 &&
            qaUnit(7, 8, "SC_WARP_PRISM", true));
        qaMenu.saveMap(qaSave);
    }],
    [0, function()
    {
        if (settings.getLastSaveGame() !== qaSave) { return false; }
        ++qaStep;
        qaMenu.loadSaveGame(qaSave);
        return null;
    }],
    [0, function()
    {
        qaAssert("save/reload retains active COP, readiness, spent Prism, research and thresholds",
            qaCO().getPowerMode() === GameEnums.PowerMode_Power && qaCO().getPowerStars() === 4 &&
            qaCO().getSuperpowerStars() === 3 && qaUnit(8, 8, "SC_HIGH_TEMPLAR", false) &&
            SC_getEnergy(qaAt(8, 8)) === 200 && qaUnit(7, 8, "SC_WARP_PRISM", true));
        qaEndTurn();
    }],
    [1, qaEndTurn],
    [0, function()
    {
        qaAssert("power mode expires by the next Artanis turn", qaCO().getPowerMode() === GameEnums.PowerMode_Off);
        qaBuy(3, 10, "SC_ZEALOT");
    }],
    [0, function()
    {
        qaAssert("post-COP Factory purchase is spent", qaUnit(3, 10, "SC_ZEALOT", true));
        qaActivate(true);
    }],
    [0, function()
    {
        qaAssert("SCOP does nonlethal damage and leaves pre-activation purchase spent",
            qaCO().getPowerMode() === GameEnums.PowerMode_Superpower &&
            qaAt(15, 7).getHp() > 0 && qaAt(15, 7).getHp() < 10 && qaUnit(3, 10, "SC_ZEALOT", true));
        qaBuy(3, 8, "SC_HIGH_TEMPLAR");
    }],
    [0, function()
    {
        qaAssert("SCOP Factory purchase is ready with upgraded starting energy",
            qaUnit(3, 8, "SC_HIGH_TEMPLAR", false) && SC_getEnergy(qaAt(3, 8)) === 200);
        qaBuy(3, 12, "SC_PHOENIX");
    }],
    [0, function()
    {
        qaAssert("SCOP Airport purchase is ready", qaUnit(3, 12, "SC_PHOENIX", false));
        qaWarp(7, 10, "SC_HIGH_TEMPLAR");
    }],
    [0, function()
    {
        qaAssert("SCOP Warp In readies the unit, preserves research and spends the Prism",
            qaUnit(8, 10, "SC_HIGH_TEMPLAR", false) && SC_getEnergy(qaAt(8, 10)) === 200 &&
            qaUnit(7, 10, "SC_WARP_PRISM", true));
        qaEndTurn();
    }],
    [1, qaEndTurn],
    [0, function()
    {
        qaAssert("superpower expires by the next Artanis turn", qaCO().getPowerMode() === GameEnums.PowerMode_Off);
        qaBuy(3, 14, "SC_PHOENIX");
    }],
    [0, function()
    {
        if (!qaAt(3, 14)) { qaBuy(3, 14, "SC_PHOENIX"); return false; }
        qaAssert("post-SCOP Airport purchase is spent", qaUnit(3, 14, "SC_PHOENIX", true));
        qaLog("DONE");
        return null;
    }],
];
function qaTick()
{
    try
    {
        if (Date.now() >= qaDeadline) { throw new Error("Timeout"); }
        if (qaLanding && Date.now() >= qaNext)
        {
            qaSelectLanding();
            qaNext = Date.now() + 1450;
        }
        if (qaEnding !== null)
        {
            if (qaMap().getCurrentPlayer().getPlayerID() !== qaEnding)
            {
                qaEnding = null;
                qaNext = Date.now() + 2200;
            }
            else if (Date.now() >= qaHandoffAt && qaInput().inputAllowed()) { qaEndTurn(); }
        }
        if (qaEnding === null && Date.now() >= qaNext &&
            qaMap().getCurrentPlayer().getPlayerID() === qaCases[qaStep][0] &&
            qaInput().inputAllowed())
        {
            var result = qaCases[qaStep][1]();
            if (result === null) { return; }
            if (result !== false) { ++qaStep; qaNext = Date.now() + 1450; }
        }
        GameConsole.sigExecuteCommand("qaTick()");
    }
    catch (error) { qaLog("FAIL step " + qaStep + " " + error + " " + error.stack); }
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
        [["HQ", 1, 1, p], ["HQ", 18, 18, q], ["FACTORY", 3, 4, p], ["HARBOUR", 4, 4, p],
         ["AIRPORT", 3, 6, p], ["FACTORY", 3, 8, p], ["TOWN", 4, 8, null], ["FACTORY", 3, 10, p],
         ["AIRPORT", 3, 12, p], ["AIRPORT", 3, 14, p]].forEach(function(row)
        {
            map.replaceBuilding(row[0], row[1], row[2]);
            if (row[3]) { map.getTerrain(row[1], row[2]).getBuilding().setOwner(row[3]); }
        });
        map.spawnUnit(7, 6, "SC_ZEALOT", p, 0, true);
        SC_setPrismMode(map.spawnUnit(7, 8, "SC_WARP_PRISM", p, 0, true), true);
        SC_setPrismMode(map.spawnUnit(7, 10, "SC_WARP_PRISM", p, 0, true), true);
        map.spawnUnit(15, 7, "SC_BATTLECRUISER", q, 0, true);
        map.optimizePlayers();
        menu.saveMap(qaDirectory + qaMapName);
        qaBuilt = true;
        menu.exitEditor();
    },
    mapsSelection: function(menu)
    {
        menu.selectMap(qaDirectory, qaMapName);
        menu.buttonNext();
        menu.buttonNext();
        var selection = menu.getPlayerSelection();
        selection.selectPlayerAi(0, 0);
        selection.selectPlayerAi(1, 0);
        selection.playerCO1Changed("CO_SC_ARTANIS", 0);
        selection.playerCO1Changed("CO_SC_RAYNOR", 1);
        menu.startGame();
    },
    gameMenu: function(menu)
    {
        qaMenu = menu;
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setMovementAnimations(false);
        settings.setOverworldAnimations(false);
        settings.setAnimationSpeed(100);
        settings.setDialogAnimation(false);
        GameConsole.setDeveloperMode(true);
        qaNext = Date.now() + 2300;
        qaDeadline = Date.now() + 95000;
        GameConsole.sigExecuteCommand("qaTick()");
    },
};
