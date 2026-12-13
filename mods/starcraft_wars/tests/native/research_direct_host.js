// Prefix with isHost and netPath for each disposable Direct Host profile.
var hostScreen, netBuilt = false, netStarting = false;
var netMapName = "ResearchDirectHostQA.map";

function netLog(tag, value) { GameConsole.print("SC081_NET " + tag + " " + JSON.stringify(value), 1); }
function netState(map)
{
    return [0, 1].map(function(i)
    {
        var player = map.getPlayer(i);
        var unit = map.getTerrain(i === 0 ? 7 : 14, 14).getUnit();
        return [player.getFunds(), SC_hasResearch(player, SC_RESEARCH_BY_ID.SC_RESEARCH_CHARGE), unit.getMovementpoints(unit.getPosition()),
            unit.getHasMoved()];
    });
}
function netWaitForGuest()
{
    var timer = GameAnimationFactory.createGlobalAnimation(hostScreen.getCurrentMap(), 0, 0, 50, false);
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
        function own(id, x, y, player)
        {
            map.replaceBuilding(id, x, y);
            map.getTerrain(x, y).getBuilding().setOwner(player);
        }
        own("HQ", 1, 2, host);
        own("HQ", 17, 2, guest);
        own("HARBOUR", 7, 12, host);
        for (var x = 2; x < 8; ++x) { own("TOWN", x, 2, host); }
        host.setCO("CO_SC_ARTANIS", 0);
        guest.setCO("CO_SC_ARTANIS", 0);
        map.spawnUnit(7, 14, "SC_ZEALOT", host, 0, true);
        map.spawnUnit(14, 14, "SC_ZEALOT", guest, 0, true);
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
            hostScreen = menu;
            menu.selectMap(netPath, netMapName);
            menu.buttonNext();
            menu.buttonNext();
            menu.getPlayerSelection().playerCO1Changed("CO_SC_ARTANIS", 0);
            netLog("host_ready", true);
            netWaitForGuest();
        }
        else
        {
            netLog("guest_menu", !!menu.getCurrentMap());
            menu.startGame();
        }
    },
    waitReady: function()
    {
        if (!netStarting && hostScreen.getPlayerSelection().getReady(1))
        {
            netStarting = true;
            hostScreen.startGame();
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
        var original = ACTION_SC_RESEARCH.perform;
        ACTION_SC_RESEARCH.perform = function(action, gameMap)
        {
            original.call(this, action, gameMap);
            netLog("purchase", netState(gameMap));
        };
        if (isHost)
        {
            var input = map.getCurrentPlayer().getBaseGameInput();
            input.cursorMoved(7, 12);
            input.leftClick(7, 12);
            input.menuItemSelected("SC_RESEARCH_CHARGE", 5000);
        }
    }
};
