// Append after artanis_v1115.js. Prefix the combined init.js with SC_PROFILE and isHost.
var qaNetworkStep = 0, qaNetworkNext = 0;
function qaNetworkLog(tag, map)
{
    var owner = map.getPlayer(0), co = owner.getCO(0);
    var units = [[3, 4], [3, 6], [3, 8], [7, 8], [8, 8], [15, 7]].map(function(point)
    {
        var unit = map.getTerrain(point[0], point[1]).getUnit();
        return unit && [unit.getUniqueID(), unit.getUnitID(), unit.getOwner().getPlayerID(), unit.getHp(),
            unit.getHasMoved(), unit.getUnitID() === "SC_HIGH_TEMPLAR" ? SC_getEnergy(unit) : null];
    });
    GameConsole.print("SC1115_NET " + tag + " " + JSON.stringify([
        map.getCurrentDay(), map.getCurrentPlayer().getPlayerID(), owner.getFunds(),
        co.getPowerMode(), co.getPowerFilled(), SC_hasResearch(owner, SC_RESEARCH_BY_ID.SC_RESEARCH_AMULET), units
    ]), 2);
}

function qaSchedule(map, callback)
{
    var timer = GameAnimationFactory.createGlobalAnimation(map, 0, 0, 50, false);
    timer.addTweenWait(800);
    timer.setEndOfAnimationCall("Init", callback);
    timer.sigStart();
}

Init.main = function(menu)
{
    if (isHost && !qaBuilt) { menu.enterEditor(); }
    else { menu.enterMultiplayer(); }
};
Init.lobbyMenu = function(menu)
{
    if (isHost) { menu.hostLocal(); }
    else { menu.join("127.0.0.1", ""); }
};
Init.mapsSelection = function(menu)
{
    if (!isHost) { menu.startGame(); return; }
    menu.selectMap(qaDirectory, qaMapName);
    menu.buttonNext();
    menu.buttonNext();
    var selection = menu.getPlayerSelection();
    selection.playerCO1Changed("CO_SC_ARTANIS", 0);
    selection.playerCO1Changed("CO_SC_RAYNOR", 1);
    GameConsole.print("SC1115_NET host_ready", 2);
};
Init.gameMenu = function(menu)
{
    qaMenu = menu;
    var map = qaMap();
    settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
    settings.setMovementAnimations(false);
    settings.setOverworldAnimations(false);
    settings.setAnimationSpeed(100);
    settings.setDialogAnimation(false);
    qaPlayer().setFunds(60000);
    qaCO().setPowerFilled(7);
    qaNetworkLog("start", map);
    [[ACTION_SC_RESEARCH, "research"], [ACTION_BUILD_UNITS, "purchase"],
     [ACTION_ACTIVATE_SUPERPOWER_CO_0, "strikes"], [ACTION_SC_WARP_IN, "warp"],
     [ACTION_NEXT_PLAYER, "turn"]].forEach(function(entry)
    {
        var previous = entry[0].perform;
        entry[0].perform = function(action, currentMap)
        {
            previous.call(this, action, currentMap);
            qaNetworkLog(entry[1], currentMap);
        };
    });
    if (isHost) { qaNetworkNext = Date.now() + 1800; qaSchedule(map, "playHost"); }
};
Init.playHost = function()
{
    var actions = [
        function() { qaClick(4, 4); qaInput().menuItemSelected("SC_RESEARCH_AMULET", 7000); },
        function() { qaBuy(3, 4, "SC_ZEALOT"); },
        function() { qaClick(0, 0); qaInput().menuItemSelected("ACTION_ACTIVATE_SUPERPOWER_CO_0", 0); },
        function() { qaBuy(3, 6, "SC_PHOENIX"); },
        function() { qaBuy(3, 8, "SC_HIGH_TEMPLAR"); },
        function() { qaWarp(7, 8, "SC_HIGH_TEMPLAR"); },
        function() { qaInput().nextTurn(); },
    ];
    if (qaNetworkStep < actions.length)
    {
        if (Date.now() >= qaNetworkNext)
        {
            if (qaLanding) { qaSelectLanding(); qaNetworkNext = Date.now() + 1800; }
            else if (qaInput().inputAllowed())
            {
                actions[qaNetworkStep++]();
                qaNetworkNext = Date.now() + 1800;
            }
        }
        qaSchedule(qaMap(), "playHost");
    }
};
