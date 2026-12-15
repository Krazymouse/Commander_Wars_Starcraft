// Prefix with isHost and netPath. Both clients must use the same standalone build.
var netBuilt = false;
var netMapName = "KerriganDirectHostQA.map";

function netLog(tag, value) { GameConsole.print("SC10_NET " + tag + " " + JSON.stringify(value), 1); }
function netState(map)
{
    function state(x, y)
    {
        var unit = map.getTerrain(x, y).getUnit();
        return unit && [unit.getUniqueID(), unit.getUnitID(), unit.getOwner().getPlayerID(), x, y,
            unit.getHp(), unit.getAmmo1(), SC_getEnergy(unit), unit.getHasMoved(), SC_zergState(unit, SC_NEURAL)];
    }
    var host = map.getPlayer(0);
    return [map.getCurrentDay(), map.getCurrentPlayer().getPlayerID(), host.getFunds(), map.getPlayer(1).getFunds(),
        SC_hasResearch(host, SC_RESEARCH_BY_ID.SC_RESEARCH_METABOLIC),
        state(7, 13), state(8, 13), state(10, 13), state(10, 14), map.getTerrain(1, 2).getBuilding().getOwner().getPlayerID()];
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
        for (var x = 2; x < 13; ++x) { own("TOWN", x, 2, host); }
        host.setCO("CO_SC_KERRIGAN", 0);
        guest.setCO("CO_SC_RAYNOR", 0);
        map.spawnUnit(7, 13, "SC_ZERGLING", host, 0, true).setHp(7);
        SC_setEnergy(map.spawnUnit(10, 13, "SC_INFESTOR", host, 0, true), 100);
        map.spawnUnit(10, 14, "SC_MARINE", guest, 0, true);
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
        if (!isHost) { menu.startGame(); return; }
        menu.selectMap(netPath, netMapName);
        menu.buttonNext();
        menu.buttonNext();
        var selection = menu.getPlayerSelection();
        selection.playerCO1Changed("CO_SC_KERRIGAN", 0);
        selection.playerCO1Changed("CO_SC_RAYNOR", 1);
        netLog("host_ready", true);
        // The host clicks Start Game after the guest is ready.
    },
    gameMenu: function(menu)
    {
        var map = menu.getMap();
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setMovementAnimations(false);
        settings.setOverworldAnimations(false);
        GameConsole.setDeveloperMode(true);
        netLog("start", netState(map));
        [[ACTION_SC_RESEARCH, "research"], [ACTION_SC_MORPH_BANELING, "morph"],
         [ACTION_SC_NEURAL_PARASITE, "neural"], [ACTION_NEXT_PLAYER, "turn"]].forEach(function(row)
        {
            var original = row[0].perform;
            row[0].perform = function(action, map)
            {
                original.call(this, action, map);
                netLog(row[1], netState(map));
            };
        });
    }
};
