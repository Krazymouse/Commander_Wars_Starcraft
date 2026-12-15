// Prefix with isHost and netPath. Start Game manually once the guest is ready.
var built = false;
var mapName = "SC11DirectHost.map";
var preloadCargo = typeof SC_NET_SEED_CARGO !== "undefined" && SC_NET_SEED_CARGO;

function sc11Net(tag, map)
{
    function snapshot(u)
    {
        return u && [u.getUnitID(), u.getUniqueID(), u.getOwner().getPlayerID(), u.getHp(), u.getHasMoved(),
            SC_ENERGY_UNITS.indexOf(u.getUnitID()) >= 0 ? SC_getEnergy(u) : null, SC_zergState(u, SC_NEURAL)];
    }
    function unit(x, y) { return snapshot(map.getTerrain(x, y).getUnit()); }
    var player = map.getPlayer(0);
    var state = [map.getCurrentDay(), map.getCurrentPlayer().getPlayerID(), player.getFunds(),
        SC_hasResearch(player, SC_RESEARCH_BY_ID.SC_RESEARCH_METABOLIC), player.getCO(0).getPowerFilled(),
        unit(9, 9), unit(10, 9), unit(8, 9), unit(9, 8), unit(10, 8), unit(11, 9)];
    if (preloadCargo)
    {
        var network = map.getTerrain(9, 8).getUnit();
        state.push(network.getLoadedUnitCount() ? snapshot(network.getLoadedUnit(0)) : null,
            unit(10, 7));
    }
    GameConsole.print("SC11_NET " + tag + " " + JSON.stringify(state), 1);
}

var Init = {
    main: function(menu)
    {
        if (isHost && !built) { menu.enterEditor(); }
        else { menu.enterMultiplayer(); }
    },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap(), host = map.getPlayer(0), guest = map.getPlayer(1);
        [["HQ", 1, 2, host], ["HQ", 17, 2, guest], ["HARBOUR", 8, 7, host]].forEach(function(row)
        {
            map.replaceBuilding(row[0], row[1], row[2]);
            map.getTerrain(row[1], row[2]).getBuilding().setOwner(row[3]);
        });
        host.setCO("CO_SC_KERRIGAN", 0);
        guest.setCO("CO_SC_RAYNOR", 0);
        SC_setEnergy(map.spawnUnit(9, 9, "SC_INFESTOR", host, 0, true), 200);
        map.spawnUnit(10, 9, "SC_QUEEN", guest, 0, true);
        map.spawnUnit(8, 9, "SC_ZERGLING", host, 0, true);
        SC_setEnergy(map.spawnUnit(9, 8, "SC_NYDUS_NETWORK", host, 0, true), 0);
        SC_setEnergy(map.spawnUnit(11, 9, "SC_GHOST", guest, 0, true), 200);
        guest.getVariables().createVariable("SC_RESEARCH_CLOAKING").writeDataInt32(1);
        map.optimizePlayers();
        menu.saveMap(netPath + mapName);
        built = true;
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
        menu.selectMap(netPath, mapName);
        menu.buttonNext();
        menu.buttonNext();
        menu.getPlayerSelection().playerCO1Changed("CO_SC_KERRIGAN", 0);
        menu.getPlayerSelection().playerCO1Changed("CO_SC_RAYNOR", 1);
        GameConsole.print("SC11_NET lobby", 1);
    },
    gameMenu: function(menu)
    {
        var map = menu.getMap();
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setMovementAnimations(false);
        settings.setOverworldAnimations(false);
        map.centerMap(9, 9);
        // Seed identical starting funds and a charged meter so a new lobby can exercise the power.
        map.getPlayer(0).setFunds(15000);
        map.getPlayer(0).getCO(0).setPowerFilled(4);
        if (preloadCargo)
        {
            var cargo = map.spawnUnit(7, 7, "SC_QUEEN", map.getPlayer(0), 0, true);
            SC_setEnergy(cargo, 50);
            cargo.setHp(7);
            map.getTerrain(9, 8).getUnit().loadUnit(cargo);
        }
        sc11Net("start", map);
        [[ACTION_SC_RESEARCH, "research"], [ACTION_SC_ABILITIES, "ability"],
         [ACTION_SC_MORPH_BANELING, "morph"], [ACTION_NEXT_PLAYER, "turn"],
         [ACTION_ACTIVATE_POWER_CO_0, "power"]].forEach(function(row)
        {
            var previous = row[0].perform;
            row[0].perform = function(action, gameMap)
            {
                previous.call(this, action, gameMap);
                sc11Net(row[1], gameMap);
            };
        });
    }
};
