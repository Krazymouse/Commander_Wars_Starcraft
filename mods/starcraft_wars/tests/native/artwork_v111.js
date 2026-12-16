// Prefix with SC_ART_PROFILE containing the absolute test-profile path.
var scArtMapName = "SC111_Rosters.map";
var scArtBuilt = false;
var scArtGroups = [Object.keys(SC_UNIT_ARTWORK).slice(0, 15),
    Object.keys(SC_UNIT_ARTWORK).slice(15, 30), Object.keys(SC_UNIT_ARTWORK).slice(30)];
var scArtNames = ["terran", "protoss", "zerg"];
var scArtColors = ["#f00008", "#6038a0", "#bf901c"];
var scArtMenu, scArtPhase = 0, scArtWhen = 0, scArtOwners = [];
var scArtSave = SC_ART_PROFILE + "/savegames/SC111_Rosters.sav";
var scArtMoves = [["SC_BANELING", 2, 6, 3, 6], ["SC_ROACH", 2, 10, 2, 9],
    ["SC_QUEEN", 15, 9, 14, 9], ["SC_ARBITER", 15, 8, 15, 9]];
var scArtTransforms = [[0, 11, "SC_VIKING_ASSAULT", "SC_VIKING_FIGHTER"],
    [0, 8, "SC_SIEGE_TANK_TANK", "SC_SIEGE_TANK_SIEGE"], [2, 6, "SC_LURKER_UNBURROWED", "SC_LURKER_BURROWED"],
    [2, 0, "SC_ZERGLING", "SC_BANELING"], [2, 2, "SC_ROACH", "SC_RAVAGER"],
    [2, 5, "SC_HYDRALISK", "SC_LURKER_UNBURROWED"], [2, 10, "SC_OVERLORD", "SC_OVERSEER"],
    [2, 13, "SC_CORRUPTOR", "SC_BROOD_LORD"]];

function scArtLog(message) { GameConsole.print("SC111 " + message, 1); }
function scArtCheck(condition, description)
{
    if (!condition) { throw new Error(description); }
    scArtLog("PASS " + description);
}
function scArtTile(group, i)
{
    return Qt.point(5 + (i % 5) * 2, 2 + group * 6 + Math.floor(i / 5));
}
function scArtUnit(map, group, i)
{
    var point = scArtTile(group, i);
    return map.getTerrain(point.x, point.y).getUnit();
}
function scArtTurn()
{
    try
    {
        if (Date.now() >= scArtWhen)
        {
            var map = scArtMenu.getMap(), own = map.getPlayer(0);
            if (scArtPhase < scArtGroups.length)
            {
                var group = scArtPhase;
                own.setColor(scArtColors[group]);
                scArtGroups[group].forEach(function(id, index)
                {
                    var unit = scArtUnit(map, group, index);
                    if (unit.getUnitID() !== id) { throw new Error("Roster mismatch " + id); }
                    unit.updateSprites(false);
                    // An owned unit can display permanent stealth alongside its assigned sprite.
                    if (id === "SC_NYDUS_NETWORK")
                    {
                        unit.setHp(7);
                        unit.setHasMoved(true);
                    }
                });
                scArtCheck(true, scArtGroups[group].length + " registered forms on the " + scArtNames[group] + " roster");
                map.centerMap(9, 3 + group * 6);
                scArtLog("FRAME " + scArtNames[group]);
                scArtWhen = Date.now() + 4500;
            }
            else if (scArtPhase === 3)
            {
                var marine = map.getTerrain(4, 2).getUnit();
                var infestor = scArtUnit(map, 2, 8);
                var original = marine.getUniqueID();
                var nativeLoader = SC_MARINE.loadSprites;
                SC_MARINE.loadSprites = function(unit, gameMap)
                {
                    if (unit.getUniqueID() === original) { scArtOwners.push(unit.getOwner().getPlayerID()); }
                    nativeLoader(unit, gameMap);
                };
                infestor.moveUnitToField(3, 2);
                SC_setEnergy(infestor, 200);
                var input = own.getBaseGameInput();
                input.cursorMoved(3, 2);
                input.leftClick(3, 2);
                input.leftClick(3, 2);
                input.menuItemSelected("ACTION_SC_ABILITIES", 0);
                input.menuItemSelected("ACTION_SC_NEURAL_PARASITE", 0);
                input.cursorMoved(4, 2);
                input.leftClick(4, 2);
                scArtWhen = Date.now() + 1800;
            }
            else if (scArtPhase === 4)
            {
                var borrowed = map.getTerrain(4, 2).getUnit();
                scArtCheck(borrowed.getOwner() === own && scArtOwners.indexOf(0) !== -1,
                    "Neural redraw uses the temporary owner's palette");
                map.centerMap(8, 3);
                scArtLog("FRAME neural");
                scArtWhen = Date.now() + 3500;
            }
            else if (scArtPhase >= 5 && scArtPhase <= 8)
            {
                if (scArtPhase > 5) { scArtCheckMove(map, scArtMoves[scArtPhase - 6]); }
                var move = scArtMoves[scArtPhase - 5];
                var actor = map.spawnUnit(move[1], move[2], move[0], own, 0, true);
                actor.setHasMoved(false);
                settings.setMovementAnimations(true);
                scArtAction(own, move[1], move[2], move[3], move[4], "ACTION_WAIT");
                scArtWhen = Date.now() + 2600;
            }
            else if (scArtPhase === 9)
            {
                scArtCheckMove(map, scArtMoves[3]);
                scArtTransforms.forEach(function(row, index)
                {
                    var unit = scArtUnit(map, row[0], row[1]);
                    var unitId = unit.getUniqueID();
                    unit.transformUnit(row[3]);
                    scArtCheck(unit.getUnitID() === row[3] && unit.getUniqueID() === unitId,
                        row[2] + " switches immediately to " + row[3]);
                    if (index < 3)
                    {
                        unit.transformUnit(row[2]);
                        scArtCheck(unit.getUnitID() === row[2] && unit.getUniqueID() === unitId,
                            row[3] + " switches immediately back to " + row[2]);
                    }
                });
                scArtMenu.saveMap(scArtSave);
                scArtWhen = Date.now() + 1800;
            }
            else if (scArtPhase === 10)
            {
                if (settings.getLastSaveGame() !== scArtSave)
                {
                    GameConsole.sigExecuteCommand("scArtTurn()");
                    return;
                }
                var previous = scArtMenu;
                scArtPhase = 11;
                previous.loadSaveGame(scArtSave);
                return;
            }
            else if (scArtPhase === 11)
            {
                scArtTransforms.forEach(function(row, i)
                {
                    var expected = i < 3 ? row[2] : row[3];
                    scArtCheck(scArtUnit(map, row[0], row[1]).getUnitID() === expected, expected + " redraws after reload");
                });
                var stockLookup = Global.getArmyNameFromPlayerTable;
                scArtCheck(BATTLEANIMATION_SC_MARINE.getArmyName(scArtUnit(map, 0, 0)) === "os" &&
                    BATTLEANIMATION_SC_ZEALOT.getArmyName(scArtUnit(map, 1, 0)) === "bh" &&
                    Global.getArmyNameFromPlayerTable === stockLookup, "fixed battle variants restore the native lookup");
                var end = map.spawnUnit(14, 4, "SC_ZEALOT", map.getPlayer(1), 0, true);
                end.setHp(10);
                map.spawnUnit(14, 5, "SC_MARINE", own, 0, true).setHasMoved(false);
                settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_All);
                scArtAction(own, 14, 5, 14, 5, "ACTION_FIRE", Qt.point(14, 4));
                scArtLog("FRAME battle");
                scArtWhen = Date.now() + 7500;
            }
            else
            {
                scArtCheck(map.getTerrain(14, 4).getUnit().getHp() < 10, "native animated Marine versus Zealot battle resolves");
                scArtLog("DONE");
                return;
            }
            ++scArtPhase;
        }
        GameConsole.sigExecuteCommand("scArtTurn()");
    }
    catch (error) { scArtLog("FAIL " + error + " " + error.stack); }
}
function scArtCheckMove(map, move)
{
    var unit = map.getTerrain(move[3], move[4]).getUnit();
    scArtCheck(unit && unit.getUnitID() === move[0] && unit.getHasMoved(),
        move[0] + " completes native movement with its assigned sheet");
}

function scArtAction(player, x, y, dx, dy, action, target)
{
    var input = player.getBaseGameInput();
    input.cursorMoved(x, y);
    input.leftClick(x, y);
    input.cursorMoved(dx, dy);
    input.leftClick(dx, dy);
    input.menuItemSelected(action, 0);
    if (target)
    {
        input.cursorMoved(target.x, target.y);
        input.leftClick(target.x, target.y);
    }
}

var Init = {
    main: function(menu) { if (scArtBuilt) { menu.enterSingleplayer([".map"]); } else { menu.enterEditor(); } },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap(), own = map.getPlayer(0), guest = map.getPlayer(1);
        [[1,1,own],[18,18,guest]].forEach(function(row)
        {
            map.replaceBuilding("HQ", row[0], row[1]);
            map.getTerrain(row[0], row[1]).getBuilding().setOwner(row[2]);
        });
        scArtGroups.forEach(function(ids, group)
        {
            ids.forEach(function(id, i)
            {
                var point = scArtTile(group, i);
                map.spawnUnit(point.x, point.y, id, own, 0, true);
            });
        });
        map.spawnUnit(4, 2, "SC_MARINE", guest, 0, true);
        map.optimizePlayers();
        menu.saveMap(SC_ART_PROFILE + "/maps/2_player/" + scArtMapName);
        scArtBuilt = true;
        menu.exitEditor();
    },
    mapsSelection: function(menu)
    {
        menu.selectMap(SC_ART_PROFILE + "/maps/2_player/", scArtMapName);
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
        scArtMenu = menu;
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setOverworldAnimations(true);
        menu.getMap().getGameRules().setFogMode(GameEnums.Fog_Off);
        GameConsole.setDeveloperMode(true);
        scArtWhen = Date.now() + 3500;
        GameConsole.sigExecuteCommand("scArtTurn()");
    }
};
