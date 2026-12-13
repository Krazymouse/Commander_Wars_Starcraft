// Prefix with isHost and netPath for each disposable Direct Host profile.
var netSetup, netBuilt = false, netStarting = false;
var netMapName = "JumpDirectHostQA.map";

function netLog(tag, value) { GameConsole.print("SC09_NET " + tag + " " + JSON.stringify(value), 1); }
function netState(map)
{
    var ship = map.getTerrain(8, 14).getUnit();
    return [map.getCurrentDay(), map.getCurrentPlayer().getPlayerID(),
        ship && [ship.getUniqueID(), ship.getX(), ship.getY(), ship.getHp(), ship.getHasMoved(),
                 ship.getHidden(), SC_isJumpingIn(ship)]];
}
function netWaitForGuest()
{
    var timer = GameAnimationFactory.createGlobalAnimation(netSetup.getCurrentMap(), 0, 0, 50, false);
    timer.addTweenWait(300);
    timer.setEndOfAnimationCall("Init", "waitReady");
    timer.sigStart();
}
var Init = {
    main: function(menu)
    {
        if (isHost && !netBuilt) { menu.enterEditor(); }
        else { menu.enterMultiplayer(); }
    },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap(), host = map.getPlayer(0), guest = map.getPlayer(1);
        map.replaceBuilding("HQ", 1, 2);
        map.getTerrain(1, 2).getBuilding().setOwner(host);
        map.replaceBuilding("HQ", 17, 2);
        map.getTerrain(17, 2).getBuilding().setOwner(guest);
        host.setCO("CO_SC_RAYNOR", 0);
        guest.setCO("CO_SC_ARTANIS", 0);
        host.getVariables().createVariable("SC_RESEARCH_TACTICAL_JUMP").writeDataInt32(1);
        map.spawnUnit(7, 14, "SC_BATTLECRUISER", host, 0, true);
        map.spawnUnit(9, 14, "SC_SCOUT", guest, 0, true);
        map.optimizePlayers();
        menu.saveMap(netPath + netMapName);
        netBuilt = true;
        menu.exitEditor();
    },
    lobbyMenu: function(menu)
    {
        if (isHost) { menu.hostLocal(); }
        else { menu.join("127.0.0.1", ""); }
    },
    mapsSelection: function(menu)
    {
        if (isHost)
        {
            netSetup = menu;
            menu.selectMap(netPath, netMapName);
            menu.buttonNext();
            menu.buttonNext();
            menu.getPlayerSelection().playerCO1Changed("CO_SC_RAYNOR", 0);
            netLog("host_ready", true);
            netWaitForGuest();
        }
        else
        {
            menu.startGame();
        }
    },
    waitReady: function()
    {
        if (!netStarting && netSetup.getPlayerSelection().getReady(1))
        {
            netStarting = true;
            netSetup.startGame();
        }
        else if (!netStarting)
        {
            netWaitForGuest();
        }
    },
    gameMenu: function(menu)
    {
        var map = menu.getMap();
        netLog("start", netState(map));
        var jump = ACTION_SC_TACTICAL_JUMP.perform;
        ACTION_SC_TACTICAL_JUMP.perform = function(action, gameMap)
        {
            jump.call(this, action, gameMap);
            netLog("jump", netState(gameMap));
        };
        var next = ACTION_NEXT_PLAYER.perform;
        ACTION_NEXT_PLAYER.perform = function(action, gameMap)
        {
            next.call(this, action, gameMap);
            netLog("handoff", netState(gameMap));
        };
        if (isHost)
        {
            var input = map.getCurrentPlayer().getBaseGameInput();
            input.cursorMoved(7, 14);
            input.leftClick(7, 14);
            input.leftClick(7, 14);
            input.menuItemSelected("ACTION_SC_TACTICAL_JUMP", 0);
            input.cursorMoved(8, 14);
            input.leftClick(8, 14);
        }
    }
};
