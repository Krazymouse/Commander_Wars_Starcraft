// Disposable official-client fixture. The launcher prepends SC_AUDIT paths.
var qaMenu, qaBuilt = false, qaStep = 0, qaAfter, qaDeadline, qaSnapshot;
function qaLog(text) { GameConsole.print("SC10 " + text, 1); }
function qaAssert(text, pass)
{
    if (!pass) { throw new Error(text); }
    qaLog("PASS " + text);
}
function qaMap() { return qaMenu.getMap(); }
function qaPlayer(i) { return qaMap().getPlayer(i); }
function qaAt(x, y) { return qaMap().getTerrain(x, y).getUnit(); }
function qaBuilding(x, y) { return qaMap().getTerrain(x, y).getBuilding(); }
function qaInput() { return qaMap().getCurrentPlayer().getBaseGameInput(); }
function qaMP(unit) { return unit.getMovementpoints(unit.getPosition()); }
function qaClick(x, y)
{
    qaInput().cursorMoved(x, y);
    qaInput().leftClick(x, y);
}
function qaAction(id, x, y, to, target, landing)
{
    qaClick(x, y);
    if (to) { qaClick(to[0], to[1]); }
    else { qaClick(x, y); }
    var script = Global[qaAt(x, y).getUnitID()];
    if (script.abilities && script.abilities.indexOf(id) >= 0)
    {
        qaInput().menuItemSelected("ACTION_SC_ABILITIES", 0);
    }
    qaInput().menuItemSelected(id, 0);
    if (target) { qaClick(target[0], target[1]); }
    if (landing) { qaClick(landing[0], landing[1]); }
}
function qaBorrowedState()
{
    var unit = qaAt(7, 8), target = qaAt(12, 12), building = qaBuilding(10, 3);
    var cargo = qaAt(1, 2).getLoadedUnit(0);
    return JSON.stringify([
        unit.getUniqueID(), unit.getOwner().getPlayerID(), SC_zergState(unit, SC_NEURAL),
        SC_zergState(target, SC_CLOUD), SC_zergState(target, SC_FUNGAL), SC_isContaminated(building),
        cargo.getUniqueID(), cargo.getHp(), qaPlayer(0).getFunds(),
        SC_unitResearch(qaAt(6, 16), "METABOLIC")
    ]);
}

var qaSteps = [
    [0, function()
    {
        var p = qaPlayer(0), factory = qaBuilding(3, 2), airport = qaBuilding(4, 2);
        qaAssert("Kerrigan is selectable with eight research upgrades", p.getCO(0).getCoID() === "CO_SC_KERRIGAN" &&
            SC_researchFor(p).length === 8);
        qaAssert("only intended Factory and Airport units are listed", factory.getConstructionList().length === 7 &&
            factory.getConstructionList().includes("SC_OVERLORD") && airport.getConstructionList().length === 3 &&
            !airport.getConstructionList().includes("SC_OVERLORD"));
        qaAssert("Creep grants movement on an owned property", qaMP(qaAt(6, 16)) === 4);
        qaAssert("Marine deals the approved base damage to Zergling", qaAt(12, 12).getBaseDamage(qaAt(6, 16)) === 70);
        p.setFunds(100000);
        qaClick(5, 2);
        qaInput().menuItemSelected("SC_RESEARCH_METABOLIC", 8000);
    }],
    [0, function()
    {
        qaAssert("native Harbour purchase charges funds and stacks movement with Creep",
            qaPlayer(0).getFunds() === 92000 && qaMP(qaAt(6, 16)) === 6);
        qaClick(3, 2);
        qaInput().menuItemSelected("SC_OVERLORD", 2000);
    }],
    [0, function()
    {
        qaAssert("Factory builds a native Air Overlord and spends its purchase funds",
            qaAt(3, 2).getUnitID() === "SC_OVERLORD" &&
            qaAt(3, 2).getUnitType() === GameEnums.UnitType_Air && qaPlayer(0).getFunds() === 90000);
        var unit = qaAt(5, 7);
        qaSnapshot = unit.getUniqueID();
        unit.setHp(6.5);
        qaAction("ACTION_SC_MORPH_BANELING", 5, 7, [5, 8]);
    }],
    [0, function()
    {
        var unit = qaAt(5, 8);
        qaAssert("move-and-morph preserves identity and HP and spends funds and readiness",
            unit && unit.getUnitID() === "SC_BANELING" && unit.getUniqueID() === qaSnapshot &&
            unit.getHp() === 6.5 && unit.getHasMoved() && qaPlayer(0).getFunds() === 86500);
        qaAt(6, 6).setHp(6);
        qaAction("ACTION_SC_TRANSFUSION", 5, 6, null, [6, 6]);
    }],
    [0, function()
    {
        qaAssert("Transfusion heals two HP and spends 50 energy", qaAt(6, 6).getHp() === 8 &&
            SC_getEnergy(qaAt(5, 6)) === 50 && qaAt(5, 6).getHasMoved());
        qaAction("ACTION_SC_NEURAL_PARASITE", 7, 7, null, [7, 8]);
    }],
    [0, function()
    {
        qaAssert("Neural changes ownership, refreshes readiness and spends 200 energy",
            qaAt(7, 8).getOwner() === qaPlayer(0) && !qaAt(7, 8).getHasMoved() && SC_getEnergy(qaAt(7, 7)) === 0);
        qaAction("ACTION_SC_BLINDING_CLOUD", 10, 12, null, [12, 12]);
    }],
    [0, function()
    {
        qaAssert("Cloud disables native attack eligibility", SC_zergState(qaAt(12, 12), SC_CLOUD) === 1 &&
            !qaAt(12, 12).isAttackableFromPosition(qaAt(13, 12), Qt.point(12, 12)));
        qaAction("ACTION_SC_ABDUCT", 9, 7, [10, 7], [12, 7], [10, 8]);
    }],
    [0, function()
    {
        qaAssert("move-and-Abduct uses the chosen adjacent tile and preserves state",
            qaAt(10, 8) && qaAt(10, 8).getUnitID() === "SC_SCOUT" && qaAt(10, 8).getHp() === 7 &&
            !qaAt(12, 7) && qaAt(10, 7).getHasMoved() && SC_getEnergy(qaAt(10, 7)) === 0);
        qaAction("ACTION_SC_FUNGAL_GROWTH", 10, 10, null, [12, 12 - 1]);
    }],
    [0, function()
    {
        qaAssert("Fungal applies nonlethal damage and a pending movement cap",
            qaAt(12, 12).getHp() === 9 && SC_zergState(qaAt(12, 12), SC_FUNGAL) === 1);
        qaAction("ACTION_SC_CONTAMINATE", 9, 3, null, [10, 3]);
    }],
    [0, function()
    {
        qaAssert("Contaminate disables native property income", SC_isContaminated(qaBuilding(10, 3)) &&
            qaBuilding(10, 3).getIncome() === 0 && SC_getEnergy(qaAt(9, 3)) === 0);
        var co = qaPlayer(0).getCO(0);
        co.setPowerFilled(2);
        qaAssert("Kerrigan power is ready at two stars", co.canUsePower());
        co.activatePower();
    }],
    [0, function()
    {
        var network = qaAt(1, 2);
        qaAssert("Nydus Power creates a ready Network on HQ with 200 energy", network &&
            network.getUnitID() === "SC_NYDUS_NETWORK" && !network.getHasMoved() && SC_getEnergy(network) === 200);
        qaAction("ACTION_SC_SPAWN_NYDUS_WORM", 1, 2, null, [4, 4]);
    }],
    [0, function()
    {
        qaAssert("Network creates a Worm through the native action and spends energy",
            qaAt(4, 4) && qaAt(4, 4).getUnitID() === "SC_NYDUS_WORM" && SC_getEnergy(qaAt(1, 2)) === 0);
        qaAction("ACTION_LOAD", 1, 3, [1, 2]);
    }],
    [0, function()
    {
        qaAssert("Network loads an Ultralisk into native cargo", qaAt(1, 2).getLoadedUnitCount() === 1 &&
            qaAt(1, 2).getLoadedUnit(0).getUnitID() === "SC_ULTRALISK");
        qaSnapshot = qaBorrowedState();
        qaMenu.saveMap(SC_AUDIT.saveName);
    }],
    [0, function()
    {
        if (settings.getLastSaveGame() !== SC_AUDIT.saveName) { return false; }
        qaMenu.loadSaveGame(SC_AUDIT.saveName);
        return null;
    }],
    [0, function()
    {
        qaAssert("save/load preserves Neural, Cloud, Fungal, Contaminate, research, and Nydus cargo", qaBorrowedState() === qaSnapshot);
        qaAction("ACTION_SC_SPAWN_BROODLING", 14, 4, [14, 5], [15, 4]);
    }],
    [0, function()
    {
        qaAssert("Broodling spawns after movement, ready with full HP and no movement",
            qaAt(15, 4).getUnitID() === "SC_BROODLING" && !qaAt(15, 4).getHasMoved() &&
            qaAt(15, 4).getHp() === 10 && qaMP(qaAt(15, 4)) === 0);
        qaInput().nextTurn();
    }],
    [1, function()
    {
        qaAssert("Neural restores ownership and Fungal caps the affected owner turn",
            qaAt(7, 8).getOwner() === qaPlayer(1) && qaMP(qaAt(12, 12)) === 1 &&
            SC_zergState(qaAt(12, 12), SC_CLOUD) === 2);
        qaInput().nextTurn();
    }],
    [0, function()
    {
        qaAssert("statuses expire independently and Broodling gains movement and loses five HP",
            !SC_zergState(qaAt(12, 12), SC_CLOUD) && !SC_zergState(qaAt(12, 12), SC_FUNGAL) &&
            !SC_isContaminated(qaBuilding(10, 3)) && qaAt(15, 4).getHp() === 5 && qaMP(qaAt(15, 4)) === 4);
        var network = qaAt(1, 2);
        qaAssert("Network never passively regenerates", SC_getEnergy(network) === 0);
        qaAssert("depleted Network cannot spawn a second Worm",
            !ACTION_SC_SPAWN_NYDUS_WORM.canBePerformed({
                getTargetUnit: function() { return network; },
                getTarget: function() { return Qt.point(1, 2); },
                getActionTarget: function() { return Qt.point(1, 2); }
            }, qaMap()));
        CO_SC_KERRIGAN.activatePower(qaPlayer(0).getCO(0), qaMap());
        CO_SC_KERRIGAN.activatePower(qaPlayer(0).getCO(0), qaMap());
        qaAssert("repeated Nydus recharge caps at 200 and preserves the existing Network and cargo",
            qaAt(1, 2) === network && SC_getEnergy(network) === 200 && network.getLoadedUnitCount() === 1);
    }],
    [0, function()
    {
        qaAction("ACTION_SC_NYDUS_UNLOAD", 1, 2, null, [4, 4], [5, 4]);
    }],
    [0, function()
    {
        qaAssert("Nydus unloads across the map and preserves cargo state",
            qaAt(5, 4).getUnitID() === "SC_ULTRALISK" && qaAt(5, 4).getHasMoved() &&
            qaAt(1, 2).getLoadedUnitCount() === 0 && !qaAt(1, 2).getHasMoved());
        var co = qaPlayer(0).getCO(0);
        co.setPowerFilled(5);
        qaAssert("Kerrigan super power is ready at five total stars", co.canUseSuperpower());
        co.activateSuperpower(GameEnums.PowerMode_Superpower);
    }],
    [0, function()
    {
        qaAssert("Immobilization Wave damages and suppresses both ground and air enemy counters",
            qaAt(12, 12).getHp() === 8 && qaAt(10, 8).getHp() === 6 &&
            SC_zergState(qaAt(12, 12), SC_WAVE) === 1 && SC_zergState(qaAt(10, 8), SC_WAVE) === 1);
        qaAction("ACTION_SC_MORPH_RAVAGER", 2, 16, [3, 16]);
    }],
    [0, function()
    {
        qaAssert("Roach pays 5,000 to morph into mobile range 3–5 Ravager",
            qaAt(3, 16).getUnitID() === "SC_RAVAGER" &&
            qaAt(3, 16).getMinRange(Qt.point(3, 16)) === 3 && qaAt(3, 16).getMaxRange(Qt.point(3, 16)) === 5);
        qaAction("ACTION_SC_MORPH_LURKER", 4, 16, [4, 15]);
    }],
    [0, function()
    {
        qaAssert("Hydralisk morphs to an unarmed spent Lurker", qaAt(4, 15).getUnitID() === "SC_LURKER_UNBURROWED" &&
            qaAt(4, 15).getHasMoved() && !qaAt(4, 15).getWeapon1ID());
        qaAction("ACTION_SC_MORPH_BROOD_LORD", 2, 13, [2, 14]);
    }],
    [0, function()
    {
        qaAssert("Corruptor morphs into an unarmed Brood Lord", qaAt(2, 14).getUnitID() === "SC_BROOD_LORD" &&
            qaAt(2, 14).getHasMoved() && !qaAt(2, 14).getWeapon1ID());
        qaAction("ACTION_SC_MORPH_OVERSEER", 3, 2, [3, 3]);
    }],
    [0, function()
    {
        qaAssert("Overlord morphs into a spent Overseer with 100 energy", qaAt(3, 3).getUnitID() === "SC_OVERSEER" &&
            qaAt(3, 3).getHasMoved() && SC_getEnergy(qaAt(3, 3)) === 100);
        qaInput().nextTurn();
    }],
    [1, function() { qaInput().nextTurn(); }],
    [0, function()
    {
        qaAssert("Wave clears and Broodling dies on its second subsequent turn",
            !SC_zergState(qaAt(12, 12), SC_WAVE) && !qaAt(15, 4));
        qaAction("ACTION_SC_BURROW", 4, 15, [5, 15]);
    }],
    [0, function()
    {
        var lurker = qaAt(5, 15);
        qaAssert("move-and-Burrow is spent, hidden and stationary", lurker.getUnitID() === "SC_LURKER_BURROWED" &&
            lurker.getHasMoved() && lurker.getHidden() && qaMP(lurker) === 0);
        qaInput().nextTurn();
    }],
    [1, function() { qaInput().nextTurn(); }],
    [0, function() { qaAction("ACTION_SC_UNBURROW", 5, 15); }],
    [0, function()
    {
        qaAssert("Unburrow restores the visible mobile form and spends its action",
            qaAt(5, 15).getUnitID() === "SC_LURKER_UNBURROWED" && qaAt(5, 15).getHasMoved() &&
            !qaAt(5, 15).getHidden() && qaMP(qaAt(5, 15)) === 3);
        var enemies = [];
        var units = qaMap().getUnits(qaPlayer(1));
        for (var i = 0; i < units.size(); ++i)
        {
            if (units.at(i) !== qaAt(7, 8)) { enemies.push(units.at(i)); }
        }
        enemies.forEach(function(unit) { unit.removeUnit(false); });
        SC_setEnergy(qaAt(7, 7), 200);
        qaAction("ACTION_SC_NEURAL_PARASITE", 7, 7, null, [7, 8]);
    }],
    [0, function()
    {
        qaAssert("borrowing the last enemy unit keeps its original owner in the game",
            qaAt(7, 8).getOwner() === qaPlayer(0) && !qaPlayer(1).getIsDefeated());
        qaInput().nextTurn();
    }],
    [1, function()
    {
        qaAssert("the only enemy unit returns when the caster ends its turn",
            qaAt(7, 8).getOwner() === qaPlayer(1) && !qaPlayer(1).getIsDefeated());
        qaLog("DONE");
        return null;
    }]
];

function qaTick()
{
    try
    {
        var now = Date.now(), current = qaMap().getCurrentPlayer().getPlayerID();
        if (now > qaDeadline) { throw new Error("Timeout at step " + qaStep); }
        if (now >= qaAfter && current === qaSteps[qaStep][0] && qaInput().inputAllowed())
        {
            var step = qaStep++;
            var result = qaSteps[step][1]();
            if (result === false) { qaStep = step; }
            qaAfter = now + 850;
            if (result === null) { return; }
        }
        GameConsole.sigExecuteCommand("qaTick()");
    }
    catch (error) { qaLog("ERROR " + error + " " + error.stack); }
}

var Init = {
    main: function(menu) { if (qaBuilt) { menu.enterSingleplayer([".map"]); } else { menu.enterEditor(); } },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap(), p = map.getPlayer(0), q = map.getPlayer(1);
        [["HQ", 1, 2, p], ["HQ", 17, 2, q], ["FACTORY", 3, 2, p], ["AIRPORT", 4, 2, p],
         ["HARBOUR", 5, 2, p], ["FACTORY", 10, 3, q], ["TOWN", 6, 16, p]].forEach(function(row)
        {
            map.replaceBuilding(row[0], row[1], row[2]);
            map.getTerrain(row[1], row[2]).getBuilding().setOwner(row[3]);
        });
        [["SC_ZERGLING", 6, 16, p], ["SC_ZERGLING", 5, 7, p], ["SC_QUEEN", 5, 6, p],
         ["SC_ROACH", 6, 6, p], ["SC_INFESTOR", 7, 7, p], ["SC_MARINE", 7, 8, q],
         ["SC_VIPER", 10, 12, p], ["SC_MARINE", 12, 12, q], ["SC_ZERGLING", 13, 12, p],
         ["SC_VIPER", 9, 7, p], ["SC_SCOUT", 12, 7, q], ["SC_INFESTOR", 10, 10, p],
         ["SC_OVERSEER", 9, 3, p], ["SC_ROACH", 2, 16, p], ["SC_HYDRALISK", 4, 16, p],
         ["SC_CORRUPTOR", 2, 13, p], ["SC_ULTRALISK", 1, 3, p], ["SC_BROOD_LORD", 14, 4, p]].forEach(function(row)
        {
            map.spawnUnit(row[1], row[2], row[0], row[3], 0, true);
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
        selection.playerCO1Changed("CO_SC_KERRIGAN", 0);
        selection.playerCO1Changed("CO_SC_RAYNOR", 1);
        menu.startGame();
    },
    gameMenu: function(menu)
    {
        qaMenu = menu;
        if (qaStep)
        {
            qaAfter = Date.now() + 1800;
            GameConsole.sigExecuteCommand("qaTick()");
            return;
        }
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setMovementAnimations(false);
        settings.setOverworldAnimations(false);
        settings.setAnimationSpeed(100);
        GameConsole.setDeveloperMode(true);
        qaMap().getGameRules().setFogMode(GameEnums.Fog_Off);
        SC_setEnergy(qaAt(5, 6), 100);
        SC_setEnergy(qaAt(9, 7), 100);
        SC_setEnergy(qaAt(7, 7), 200);
        SC_setEnergy(qaAt(10, 12), 200);
        SC_setEnergy(qaAt(9, 3), 150);
        SC_setEnergy(qaAt(10, 10), 100);
        qaAt(12, 7).setHp(7);
        qaDeadline = Date.now() + 150000;
        qaAfter = Date.now() + 1800;
        GameConsole.sigExecuteCommand("qaTick()");
    }
};
