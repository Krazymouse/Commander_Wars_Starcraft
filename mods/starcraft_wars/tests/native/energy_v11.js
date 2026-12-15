var qaMenu, qaBuilt = false, qaStep = 0, qaNext = 0, qaStop = 0, qaSnapshot;
var qaCoords = [[5,8],[7,8],[9,8],[11,8],[13,8],[5,10],[7,10],[9,10],[11,10]];
var qaMapName = SC_AUDIT.mapName;
var qaSave = SC_AUDIT.saveName;
var qaCloakTurns = [100, 75, 50, 25, 0, 25];

function qaLog(message) { GameConsole.print("SC11_ENERGY " + message, 1); }
function qaCheck(value, message)
{
    if (!value) { throw new Error(message); }
    qaLog("PASS " + message);
}
function qaMap() { return qaMenu.getMap(); }
function qaAt(x, y) { return qaMap().getTerrain(x, y).getUnit(); }
function qaInput() { return qaMap().getCurrentPlayer().getBaseGameInput(); }
function qaClick(x, y)
{
    qaInput().cursorMoved(x, y);
    qaInput().leftClick(x, y);
}
function qaLevels() { return qaCoords.map(function(point) { return SC_getEnergy(qaAt(point[0], point[1])); }); }
function qaForeground() { qaMap().centerMap(8, 9); }
function qaFrame(name) { qaLog("FRAME " + name + " zoom=" + qaMap().getZoom()); }
function qaPhase()
{
    try
    {
        if (Date.now() > qaStop) { throw new Error("Timeout at phase " + qaStep); }
        if (Date.now() >= qaNext && qaInput().inputAllowed())
        {
            var phase = qaStep;
            if (qaPhases[phase]() === true) { qaStep = phase + 1; }
            if (qaStep >= qaPhases.length) { return; }
        }
        if (qaStep !== 9 || qaMenu) { GameConsole.sigExecuteCommand("qaPhase()"); }
    }
    catch (error) { qaLog("FAIL " + error + " " + error.stack); }
}
function qaWait(ms) { qaNext = Date.now() + ms; return true; }

var qaPhases = [
    function()
    {
        qaMap().getGameRules().setFogMode(GameEnums.Fog_Off);
        qaMap().setZoom(-1);
        qaForeground();
        qaCoords.forEach(function(point, state)
        {
            SC_setEnergy(qaAt(point[0], point[1]), state * 25);
        });
        var infest = qaAt(13, 8);
        qaMap().getPlayer(0).getVariables().createVariable("SC_RESEARCH_CONSUMPTION").writeDataInt32(1);
        qaAt(7, 8).setHp(6);
        qaAt(7, 8).loadIcon("sc_blinding_cloud", 16, 16);
        qaAt(7, 8).loadIcon("sc_immobilization_wave", 16, 16);
        qaCheck(JSON.stringify(qaLevels()) === "[0,25,50,75,100,125,150,175,200]", "all nine stored energy states");
        qaCheck(SC_getEnergy(qaAt(5, 12)) === 200, "unified 200-energy Nydus capacity");
        qaCheck(infest.getDescription().indexOf("100/200") >= 0 && infest.getDescription().indexOf("+25") >= 0,
            "unit description has current energy, maximum and regeneration");
        qaFrame("overview");
        return qaWait(9500);
    },
    function()
    {
        qaMap().setZoom(-1);
        qaForeground();
        qaFrame("zoom-out");
        return qaWait(4500);
    },
    function()
    {
        qaMap().setZoom(1);
        qaForeground();
        var nativeData = ACTION_SC_ABILITIES.getStepData;
        ACTION_SC_ABILITIES.getStepData = function(action, data, map)
        {
            if (!action.getInputStep())
            {
                var rows = [];
                nativeData.call(this, action, {addData: function(label, id, icon, cost, enabled)
                {
                    rows.push([label, enabled]);
                    data.addData(label, id, icon, cost, enabled);
                }}, map);
                if (qaStep <= 3) qaCheck(JSON.stringify(rows) === '[["Fungal Growth (100)",true],["Neural Parasite (200)",false],["Consumption (0)",true]]',
                    "native submenu lists all costs and disables unaffordable Neural Parasite");
            }
            else { nativeData.call(this, action, data, map); }
        };
        qaClick(13, 8);
        qaClick(13, 8);
        qaInput().menuItemSelected("ACTION_SC_ABILITIES", 0);
        var caster = qaAt(13, 8);
        qaInput().menuItemSelected("ACTION_SC_FUNGAL_GROWTH", 0);
        qaInput().rightClickDown(13, 8);
        qaCheck(!caster.getHasMoved() && SC_getEnergy(caster) === 100,
            "native cancellation goes back without moving the unit or spending energy");
        qaClick(13, 8);
        qaInput().menuItemSelected("ACTION_SC_ABILITIES", 0);
        qaFrame("menu");
        // The input is in a pending menu and inputAllowed() is false by design.
        GameConsole.sigExecuteCommand("qaCastWhenReady(" + (Date.now() + 8500) + ")");
        qaStep = 3;
        return false;
    },
    function()
    {
        qaCheck(SC_getEnergy(qaAt(13, 8)) === 0 && qaAt(13, 8).getHasMoved() && qaAt(14, 8).getHp() === 9,
            "native Fungal cast spends 100 energy and causes native action state and ability damage");
        qaFrame("cast");
        return qaWait(4000);
    },
    function() { qaInput().nextTurn(); return qaWait(1200); },
    function()
    {
        if (qaMap().getCurrentPlayer().getPlayerID() !== 1) { return false; }
        qaInput().nextTurn();
        return qaWait(1200);
    },
    function()
    {
        if (qaMap().getCurrentPlayer().getPlayerID() !== 0) { return false; }
        qaCheck(SC_getEnergy(qaAt(13, 8)) === 25 && SC_getEnergy(qaAt(5, 8)) === 25 &&
            SC_getEnergy(qaAt(11, 10)) === 200, "native turn regeneration increments, updates caster and caps at 200");
        qaCheck(SC_getEnergy(qaAt(6, 12)) === 75, "upgraded Templar regenerates 50");
        qaSnapshot = JSON.stringify(qaLevels());
        qaForeground();
        qaFrame("regenerated");
        return qaWait(4000);
    },
    function() { qaMenu.saveMap(qaSave); return qaWait(1000); },
    function()
    {
        if (settings.getLastSaveGame() !== qaSave) { return false; }
        var oldMenu = qaMenu;
        qaStep = 9;
        qaMenu = null;
        oldMenu.loadSaveGame(qaSave);
        return false;
    },
    function()
    {
        qaCheck(JSON.stringify(qaLevels()) === qaSnapshot && SC_getEnergy(qaAt(5, 12)) === 200,
            "save/reload preserves exact discrete values and Nydus energy");
        qaForeground();
        qaFrame("reloaded");
        return qaWait(4000);
    },
    function()
    {
        var map = qaMap();
        map.getGameRules().setFogMode(GameEnums.Fog_OfWar);
        map.getPlayer(0).updatePlayerVision(false, true);
        map.getGameRules().createFogVision();
        qaForeground();
        var view = map.getCurrentViewPlayer();
        qaCheck(view.getFieldVisibleType(14, 8) === GameEnums.VisionType_Clear &&
            view.getFieldVisibleType(16, 5) !== GameEnums.VisionType_Clear,
            "clear adjacent enemy and remote enemy outside current vision");
        qaFrame("fog");
        return qaWait(4800);
    },
    function()
    {
        var map = qaMap(), own = map.getPlayer(0), enemy = map.getPlayer(1);
        var overlord = map.spawnUnit(2, 6, "SC_OVERLORD", own, 0, true);
        overlord.transformUnit("SC_OVERSEER");
        qaCheck(SC_getEnergy(overlord) === 100, "newly morphed Overseer starts at 100");
        var queen = qaAt(5, 8), level = SC_getEnergy(queen);
        queen.setOwner(enemy);
        qaCheck(SC_getEnergy(queen) === level, "native ownership change preserves energy");
        queen.setOwner(own);
        var cargo = qaAt(5, 10), carrier = qaAt(7, 8), cargoLevel = SC_getEnergy(cargo);
        carrier.loadUnit(cargo);
        qaCheck(carrier.getLoadedUnitCount() === 1 && SC_getEnergy(carrier.getLoadedUnit(0)) === cargoLevel,
            "native transport retains the serialized cargo energy");
        carrier.unloadUnit(cargo, Qt.point(5,10));
        qaCheck(qaAt(5, 10) === cargo && SC_getEnergy(cargo) === cargoLevel,
            "native unload restores the same energy-bearing unit");
        var templar = map.spawnUnit(2, 7, "SC_HIGH_TEMPLAR", own, 0, true);
        SC_researchProduced(templar);
        qaCheck(SC_getEnergy(templar) === 200, "production research callback grants 200 to a new Templar");
        var arbiter = qaAt(9, 10), arbiterLevel = SC_getEnergy(arbiter);
        own.getVariables().createVariable("SC_RESEARCH_CORE").writeDataInt32(1);
        var newArbiter = map.spawnUnit(2, 8, "SC_ARBITER", own, 0, true);
        SC_researchProduced(newArbiter);
        qaCheck(SC_getEnergy(arbiter) === arbiterLevel && SC_energyRegeneration(arbiter) === 50 &&
            SC_getEnergy(newArbiter) === 200, "Core upgrades regeneration and new production without refilling existing Arbiter");
        own.getVariables().createVariable("SC_RESEARCH_CLOAKING").writeDataInt32(1);
        qaClick(11, 10);
        qaClick(11, 10);
        qaInput().menuItemSelected("ACTION_SC_ABILITIES", 0);
        qaInput().menuItemSelected("ACTION_SC_CLOAK", 0);
        return qaWait(1200);
    },
    function()
    {
        qaCheck(qaAt(11, 10).getHidden() && SC_getEnergy(qaAt(11, 10)) === 150,
            "native Cloak spends 50 energy");
        qaInput().nextTurn();
        return qaWait(1500);
    },
    function()
    {
        if (qaMap().getCurrentPlayer().getPlayerID() !== 1) { return false; }
        qaInput().nextTurn();
        return qaWait(1500);
    },
    function()
    {
        if (qaMap().getCurrentPlayer().getPlayerID() !== 0) { return false; }
        qaCheck(qaAt(11, 10).getHidden() && SC_getEnergy(qaAt(11, 10)) === 125,
            "Cloak upkeep follows regeneration, 150 + 25 - 50 = 125");
        qaClick(13, 8);
        qaClick(13, 8);
        qaInput().menuItemSelected("ACTION_SC_ABILITIES", 0);
        qaInput().menuItemSelected("ACTION_SC_CONSUMPTION", 0);
        qaClick(12, 8);
        return qaWait(1500);
    },
    function()
    {
        qaCheck(!qaAt(12, 8) && SC_getEnergy(qaAt(13, 8)) === 200,
            "native Consumption sacrifices its target and refills to 200");
        qaInput().nextTurn();
        return qaWait(1000);
    },
    function()
    {
        if (qaMap().getCurrentPlayer().getPlayerID() === 0)
        {
            var expected = qaCloakTurns.shift();
            var ghost = qaAt(11, 10);
            qaCheck(SC_getEnergy(ghost) === expected && ghost.getHidden() === (qaCloakTurns.length > 0),
                "native Cloak owner turn reaches " + expected + " energy, hidden=" + ghost.getHidden());
            if (qaCloakTurns.length === 0)
            {
                qaLog("DONE");
                return true;
            }
        }
        qaInput().nextTurn();
        qaNext = Date.now() + 1000;
        return false;
    }
];

function qaCastWhenReady(time)
{
    if (Date.now() < time)
    {
        GameConsole.sigExecuteCommand("qaCastWhenReady(" + time + ")");
        return;
    }
    qaInput().menuItemSelected("ACTION_SC_FUNGAL_GROWTH", 0);
    qaClick(14, 8);
    qaNext = Date.now() + 2200;
}

var Init = {
    main: function(menu) { if (qaBuilt) { menu.enterSingleplayer([".map"]); } else { menu.enterEditor(); } },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap(), own = map.getPlayer(0), enemy = map.getPlayer(1);
        [[2,2,own],[18,2,enemy]].forEach(function(row)
        {
            map.replaceBuilding("HQ", row[0], row[1]);
            map.getTerrain(row[0], row[1]).getBuilding().setOwner(row[2]);
        });
        var ids = ["SC_QUEEN","SC_MEDIVAC","SC_VIPER","SC_SENTRY","SC_INFESTOR",
                   "SC_MEDIC","SC_HIGH_TEMPLAR","SC_ARBITER","SC_GHOST"];
        qaCoords.forEach(function(point, i) { map.spawnUnit(point[0], point[1], ids[i], own, 0, true); });
        map.spawnUnit(5, 12, "SC_NYDUS_NETWORK", own, 0, true);
        map.spawnUnit(6, 12, "SC_HIGH_TEMPLAR", own, 0, true);
        map.spawnUnit(12, 8, "SC_ZERGLING", own, 0, true);
        map.spawnUnit(14, 8, "SC_QUEEN", enemy, 0, true);
        map.spawnUnit(16, 5, "SC_INFESTOR", enemy, 0, true);
        map.optimizePlayers();
        menu.saveMap(SC_AUDIT.profile + "/maps/2_player/" + qaMapName);
        qaBuilt = true;
        menu.exitEditor();
    },
    mapsSelection: function(menu)
    {
        menu.selectMap(SC_AUDIT.profile + "/maps/2_player/", qaMapName);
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
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setMovementAnimations(false);
        settings.setOverworldAnimations(false);
        settings.setAnimationSpeed(100);
        GameConsole.setDeveloperMode(true);
        if (qaStep === 0)
        {
            var player = qaMap().getPlayer(0);
            player.setCO("CO_SC_ARTANIS", 1);
            player.getVariables().createVariable("SC_RESEARCH_AMULET").writeDataInt32(1);
            SC_setEnergy(qaAt(6, 12), 25);
        }
        qaStop = Date.now() + 120000;
        qaNext = Date.now() + 1500;
        GameConsole.sigExecuteCommand("qaPhase()");
    }
};
