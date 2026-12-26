// Disposable official-client fixture. The launcher prepends SC_AUDIT paths.
var qaMenu, qaBuilt = false, qaStep = 0, qaAfter = 0, qaDeadline, qaEnding = null;
var qaGroundDefense = [], qaSnapshot, qaAmmoBefore;

function qaLog(text) { GameConsole.print("SC09 " + text, 1); }
function qaAssert(text, pass)
{
    if (!pass) { throw new Error(text); }
    qaLog("PASS " + text);
}
function qaMap() { return qaMenu.getMap(); }
function qaPlayer(i) { return qaMap().getPlayer(i); }
function qaAt(x, y) { return qaMap().getTerrain(x, y).getUnit(); }
function qaInput() { return qaMap().getCurrentPlayer().getBaseGameInput(); }
function qaMP(unit) { return unit.getMovementpoints(unit.getPosition()); }
function qaClick(x, y)
{
    qaInput().cursorMoved(x, y);
    qaInput().leftClick(x, y);
}
function qaAction(id, from, to, target)
{
    qaClick(from[0], from[1]);
    qaClick(to[0], to[1]);
    var script = Global[qaAt(from[0], from[1]).getUnitID()];
    if (script.abilities && script.abilities.indexOf(id) >= 0)
    {
        qaInput().menuItemSelected("ACTION_SC_ABILITIES", 0);
    }
    qaInput().menuItemSelected(id, 0);
    if (target) { qaClick(target[0], target[1]); }
}
function qaProbe(x, y)
{
    var point = Qt.point(x, y);
    return {getTargetUnit: function() { return qaAt(x, y); },
        getTarget: function() { return point; }, getActionTarget: function() { return point; }};
}
function qaGrant(player, ids)
{
    ids.forEach(function(key)
    {
        var upgrade = SC_RESEARCH_BY_ID["SC_RESEARCH_" + key];
        SC_completeResearch(player, upgrade, qaMap());
    });
}
function qaEnd()
{
    qaEnding = qaMap().getCurrentPlayer().getPlayerID();
    qaInput().nextTurn();
}
function qaAttack(unit, target) { return unit.isAttackable(target, true, unit.getPosition()); }
function qaDefense(target, attacker)
{
    return target.getBonusDefensive(null, target.getPosition(), attacker,
        attacker.getPosition(), false, GameEnums.LuckDamageMode_Off);
}
function qaForecast(target, attacker)
{
    return ACTION_FIRE.calcBattleDamage2(qaMap(), null, attacker, attacker.getPosition(),
        target.getX(), target.getY(), GameEnums.LuckDamageMode_Off).x;
}
function qaSaveState()
{
    var ship = qaAt(13, 13), enemy = qaAt(7, 9);
    return JSON.stringify([ship.getUniqueID(), ship.getHp(), ship.getHidden(), ship.getHasMoved(),
        SC_isJumpingIn(ship), enemy.getHp(), qaMP(enemy),
        enemy.getVariables().getVariable(SC_CONCUSSIVE).readDataInt32(),
        qaAt(16, 16).getUnitID(), qaAt(16, 16).getHidden()]);
}
var qaSteps = [
    [0, function()
    {
        var p = qaPlayer(0), q = qaPlayer(1), ship = qaAt(5, 5);
        qaAssert("seven Raynor and eight Artanis upgrades", SC_researchFor(p).length === 7 &&
            SC_researchFor(q).length === 8);
        qaAssert("Observer stays deployed, hidden and absent from Airport construction",
            qaAt(16, 16).getHidden() && !qaMap().getTerrain(17, 4).getBuilding().getConstructionList().includes("SC_OBSERVER"));
        qaAssert("Ghost and Banshee cloak require research",
            !ACTION_SC_CLOAK.canBePerformed(qaProbe(4, 6), qaMap()) &&
            !ACTION_SC_CLOAK.canBePerformed(qaProbe(4, 7), qaMap()));
        qaAssert("Jump requires research", !ACTION_SC_TACTICAL_JUMP.canBePerformed(qaProbe(5, 5), qaMap()));
        qaAssert("Goliath ground range stays one and missiles start at two",
            qaAt(4, 10).getMaxRange(Qt.point(4, 10)) === 2 &&
            !qaAttack(qaAt(4, 10), qaAt(7, 10)) && !qaAttack(qaAt(4, 10), qaAt(6, 10)));
        var goliath = qaAt(4, 10);
        goliath.setMaxRange(3);
        qaAssert("Raynor applies the new missile cap to a pre-v0.9 serialized base range",
            goliath.getMaxRange(Qt.point(4, 10)) === 2);
        p.setFunds(100000);
        qaClick(4, 4);
        qaInput().menuItemSelected("SC_RESEARCH_TACTICAL_JUMP", 13000);
    }],
    [0, function()
    {
        var p = qaPlayer(0), q = qaPlayer(1);
        qaAssert("native Tactical Jump purchase debits 13000", p.getFunds() === 87000);
        qaGrant(p, ["ARES", "CONCUSSIVE", "COMBAT_DRUGS", "RAPID_DEPLOYMENT", "MERCENARY", "CLOAKING"]);
        qaAssert("upgraded Goliath hits air at three but ground remains adjacent",
            qaAttack(qaAt(4, 10), qaAt(7, 10)) && !qaAttack(qaAt(4, 10), qaAt(6, 10)) &&
            qaAt(4, 10).getMaxAmmo2() === 6 && qaAt(4, 10).getMaxAmmo1() < 0);
        qaAssert("Ghost and Banshee can cloak with research",
            ACTION_SC_CLOAK.canBePerformed(qaProbe(4, 6), qaMap()) &&
            ACTION_SC_CLOAK.canBePerformed(qaProbe(4, 7), qaMap()));
        qaAssert("native firepower applies to named infantry and excludes Battlecruiser",
            qaAt(6, 9).getBonusOffensive(null, Qt.point(6, 9), qaAt(7, 9), Qt.point(7, 9),
                false, GameEnums.LuckDamageMode_Off) === 15 &&
            qaAt(5, 5).getBonusOffensive(null, Qt.point(5, 5), qaAt(7, 9), Qt.point(7, 9),
                false, GameEnums.LuckDamageMode_Off) === 0);
        qaMap().getGameRules().setFogMode(GameEnums.Fog_OfWar);
        p.updatePlayerVision(false, true);
        q.updatePlayerVision(false, true);
        var points = [];
        ACTION_SC_TACTICAL_JUMP.getStepData(qaProbe(5, 5), {
            setColor: function() {}, addPoint: function(point) { points.push(point); }
        }, qaMap());
        qaAssert("Jump preview excludes fog-hidden and occupied destinations",
            !points.some(function(pt) { return pt.x === 13 && pt.y === 13; }) &&
            !points.some(function(pt) { return pt.x === 4 && pt.y === 6; }));
        p.getCO(0).setPowerFilled(3);
        qaClick(0, 0);
        qaInput().menuItemSelected("ACTION_ACTIVATE_POWER_CO_0", 0);
    }],
    [0, function()
    {
        var p = qaPlayer(0);
        if (p.getFieldVisibleType(13, 13) !== GameEnums.VisionType_Clear) { return false; }
        qaAssert("Orbital scan reveals Observer and distant vacant Jump tile", !qaAt(16, 16).isStealthed(p));
    }],
    [0, function() { qaAction("ACTION_SC_CLOAK", [4, 7], [4, 7]); }],
    [0, function()
    {
        qaAssert("Banshee cloaks through the native action and pays 50 energy",
            qaAt(4, 7).getHidden() && qaAt(4, 7).getHasMoved() && SC_getEnergy(qaAt(4, 7)) === 75);
    }],
    [0, function() { qaAction("ACTION_SC_TACTICAL_JUMP", [5, 5], [6, 5], [13, 13]); }],
    [0, function()
    {
        var ship = qaAt(13, 13);
        if (!ship || !SC_isJumpingIn(ship)) { return false; }
        qaAssert("move and Jump consumes action and stays visible", ship.getHasMoved() &&
            !ship.getHidden() && !ship.isStealthed(qaPlayer(1)) && !qaAt(6, 5));
        qaAssert("protected Battlecruiser keeps its ID, cannot be targeted and cannot fire",
            ship.getUnitDamageID() === "SC_BATTLECRUISER" &&
            WEAPON.getDamageFromTable(ship, [["SC_BATTLECRUISER", 55]], "FIXTURE") === -1 &&
            !qaAttack(qaAt(14, 13), ship) && !qaAttack(ship, qaAt(14, 13)));
        qaAmmoBefore = qaAt(6, 9).getAmmo1();
    }],
    [0, function() { qaAction("ACTION_FIRE", [6, 9], [6, 9], [7, 9]); }],
    [0, function()
    {
        var target = qaAt(7, 9);
        if (!target || !target.getVariables().getVariable(SC_CONCUSSIVE)) { return false; }
        qaAssert("Marauder attack queues Concussive Shells and consumes only one round",
            qaAt(6, 9).getAmmo1() === qaAmmoBefore - 1 && qaMP(target) === 3);
        var carrier = qaAt(5, 11), cargo = qaAt(4, 11);
        cargo.setHasMoved(true);
        carrier.loadUnit(cargo);
    }],
    [0, function() { qaAction("ACTION_UNLOAD", [5, 11], [5, 11], [4, 11]); }],
    [0, function()
    {
        qaAssert("Rapid Deployment readies previously acted infantry while carrier spends its action",
            qaAt(4, 11) && !qaAt(4, 11).getHasMoved() && qaAt(5, 11).getHasMoved());
        qaSnapshot = qaSaveState();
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
        qaAssert("save/load retains Jump, queued Shells and the predeployed Observer", qaSaveState() === qaSnapshot);
        qaEnd();
    }],
    [1, function()
    {
        qaAssert("Shells reduce next owner turn movement once", qaMP(qaAt(7, 9)) === 2);
        qaAssert("Jumping In survives enemy turn transition", SC_isJumpingIn(qaAt(13, 13)));
        SC_setEnergy(qaAt(13, 15), 200);
        var stasisTargets = [];
        ACTION_SC_STASIS_FIELD.getStepData(qaProbe(13, 15), {
            setColor: function() {}, addPoint: function(point) { stasisTargets.push(point); }
        }, qaMap());
        qaAssert("Stasis can target a nearby Scout but excludes the jumping Battlecruiser",
            stasisTargets.some(function(pt) { return pt.x === 14 && pt.y === 13; }) &&
            !stasisTargets.some(function(pt) { return pt.x === 13 && pt.y === 13; }));
        var map = qaMap(), p = qaPlayer(0), q = qaPlayer(1);
        var tempest = qaAt(11, 2) || map.spawnUnit(11, 2, "SC_TEMPEST", q, 0, true);
        qaGroundDefense = [[13, 2], [14, 2], [15, 2], [13, 3]].map(function(point)
        {
            var aircraft = point[1] === 3;
            var target = qaAt(point[0], point[1]) ||
                map.spawnUnit(point[0], point[1], aircraft ? "SC_BANSHEE" : "SC_MARINE", p, 0, true);
            if (!target || !tempest) { throw new Error("Cannot stage terrain forecast at " + point); }
            target.addDefensiveBonus(20, 1);
            return [target, qaDefense(target, tempest), qaForecast(target, tempest)];
        });
        var reaver = qaAt(17, 8);
        var templar = qaAt(12, 15), arbiter = qaAt(13, 15);
        SC_setEnergy(templar, 75);
        SC_setEnergy(arbiter, 100);
        reaver.setAmmo1(1);
        qaGrant(qaPlayer(1), ["TECTONIC", "AMULET", "CORE", "REAVER_CAPACITY", "APIAL", "ANION", "SINGULARITY"]);
        qaAssert("energy upgrades leave existing energy untouched", SC_getEnergy(templar) === 75 &&
            SC_getEnergy(arbiter) === 100);
        qaAssert("Reaver capacity increases without filling existing ammo",
            reaver.getMaxAmmo1() === 3 && reaver.getAmmo1() === 1);
        qaAssert("Scout vision increases to five", qaAt(14, 13).getVision(Qt.point(14, 13)) === 5);
        qaAssert("upgraded Dragoon can fire at two", qaAttack(qaAt(8, 4), qaAt(10, 4)));
        qaGroundDefense.forEach(function(row)
        {
            var target = row[0], rules = qaMap().getGameRules();
            var terrain = target.getTerrainDefense() * rules.getTerrainDefense();
            qaAssert("Tempest inverts terrain only at " + target.getX() + "," + target.getY(),
                qaDefense(target, tempest) === row[1] - 2 * terrain &&
                (terrain === 0 ? qaForecast(target, tempest) === row[2] : qaForecast(target, tempest) > row[2]));
        });
        var rules = qaMap().getGameRules(), terrainScale = rules.getTerrainDefense();
        var hpReduction = rules.getHpDefenseReduction(), forestTarget = qaGroundDefense[0][0];
        var hp = forestTarget.getHp();
        forestTarget.setHp(5.5);
        rules.setHpDefenseReduction(true);
        rules.setTerrainDefense(0);
        var regular = qaDefense(forestTarget, tempest);
        rules.setTerrainDefense(3);
        var fraction = forestTarget.getTerrainDefense() * 3 * forestTarget.getHpRounded() / 10;
        qaAssert("native signed terrain defense retains fractional HP scaling",
            qaDefense(forestTarget, tempest) === Math.trunc(regular - fraction));
        rules.setTerrainDefense(terrainScale);
        rules.setHpDefenseReduction(hpReduction);
        forestTarget.setHp(hp);
        SC_setEnergy(qaAt(12, 15), 200);
    }],
    [1, function() { qaAction("ACTION_SC_PSIONIC_STORM", [12, 15], [12, 15], [13, 13]); }],
    [1, function()
    {
        qaAssert("Storm skips jumping Battlecruiser and hurts its adjacent Scout",
            qaAt(13, 13).getHp() === 10 && qaAt(14, 13).getHp() === 7 &&
            qaAt(12, 15).getHasMoved() && SC_getEnergy(qaAt(12, 15)) === 100);
    }],
    [1, function() { qaAction("ACTION_FIRE", [10, 16], [10, 16], [11, 16]); }],
    [1, function()
    {
        var attacker = qaAt(10, 16);
        if (!attacker || !attacker.getVariables().getVariable(SC_CONCUSSIVE)) { return false; }
        qaAssert("Marauder counterattack queues slow without affecting current movement", qaMP(attacker) === 3);
        qaEnd();
    }],
    [0, function()
    {
        var ship = qaAt(13, 13);
        qaAssert("Jump expires on owner turn and restores conventional eligibility",
            !SC_isJumpingIn(ship) && !ship.getHasMoved() && qaAttack(qaAt(14, 13), ship));
        qaAssert("Concussive effect expires after target owner turn", qaMP(qaAt(7, 9)) === 3);
        qaAssert("Combat Drugs heals one HP on the Reaper owner turn", qaAt(5, 16).getHp() === 7);
        qaAssert("Banshee stays cloaked and pays upkeep after regeneration",
            qaAt(4, 7).getHidden() && SC_getEnergy(qaAt(4, 7)) === 50);
        qaEnd();
    }],
    [1, function()
    {
        qaAssert("Templar and Arbiter each regenerate 50 energy on their next owner turn",
            SC_getEnergy(qaAt(12, 15)) === 150 && SC_getEnergy(qaAt(13, 15)) === 150);
        qaAssert("counterattack slow applies on the target's next owner turn", qaMP(qaAt(10, 16)) === 2);
        qaAssert("owned Factory resupplies the upgraded Reaver to three Scarabs",
            qaAt(17, 8).getMaxAmmo1() === 3 && qaAt(17, 8).getAmmo1() === 3);
        qaPlayer(1).setFunds(50000);
        qaInput().cursorMoved(17, 4);
        qaInput().leftClick(17, 4);
        qaInput().menuItemSelected("SC_ARBITER", 20000);
    }],
    [1, function()
    {
        var unit = qaAt(17, 4);
        qaAssert("purchased Arbiter starts with full energy and spent under Guardian Shield",
            unit && unit.getUnitID() === "SC_ARBITER" && SC_getEnergy(unit) === 200 && unit.getHasMoved());
        var map = qaMap(), owner = qaPlayer(1);
        map.getGameRules().setUnitLimit(0);
        // Exercise the native build action body for these extra unit types.
        [["SC_HIGH_TEMPLAR", 8000, 9], ["SC_REAVER", 13000, 10]].forEach(function(row)
        {
            var occupant = qaAt(17, row[2]);
            if (occupant) { occupant.removeUnit(false); }
            map.replaceBuilding("FACTORY", 17, row[2]);
            var building = map.getTerrain(17, row[2]).getBuilding();
            building.setOwner(owner);
            ACTION_BUILD_UNITS.perform({
                startReading: function() {},
                readDataString: function() { return row[0]; },
                getTargetBuilding: function() { return building; },
                getTarget: function() { return Qt.point(17, row[2]); },
                getCosts: function() { return row[1]; }
            }, map);
        });
        var templar = qaAt(17, 9), reaver = qaAt(17, 10);
        qaAssert("purchased High Templar starts with full energy and spent",
            templar && templar.getUnitID() === "SC_HIGH_TEMPLAR" && SC_getEnergy(templar) === 200 && templar.getHasMoved());
        qaAssert("purchased Reaver starts with three Scarabs and spent",
            reaver && reaver.getUnitID() === "SC_REAVER" && reaver.getAmmo1() === 3 && reaver.getHasMoved());
        reaver.setAmmo1(2);
        // Explicitly ready the QA unit to isolate the Scarab ability test.
        reaver.setHasMoved(false);
    }],
    [1, function() { qaAction("ACTION_SC_CREATE_SCARAB", [17, 10], [17, 10]); }],
    [1, function()
    {
        qaAssert("third Scarab costs 250 and spends the unit action",
            qaAt(17, 10).getAmmo1() === 3 && qaAt(17, 10).getHasMoved() && qaPlayer(1).getFunds() === 8750);
        qaLog("DONE");
        return null;
    }]
];

function qaTick()
{
    try
    {
        var now = Date.now(), current = qaMap().getCurrentPlayer().getPlayerID();
        if (now > qaDeadline) { throw new Error("Timeout"); }
        if (qaEnding !== null && now >= qaAfter)
        {
            if (current !== qaEnding)
            {
                qaEnding = null;
                qaAfter = now + 1800;
            }
            else if (qaInput().inputAllowed())
            {
                qaEnd();
                qaAfter = now + 2500;
            }
        }
        if (qaEnding === null && now >= qaAfter && current === qaSteps[qaStep][0] && qaInput().inputAllowed())
        {
            var result = qaSteps[qaStep][1]();
            if (result === null) { return; }
            if (result !== false)
            {
                ++qaStep;
                qaAfter = now + 2200;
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
    main: function(menu) { if (qaBuilt) { menu.enterSingleplayer([".map"]); } else { menu.enterEditor(); } },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap(), p = map.getPlayer(0), q = map.getPlayer(1);
        [["HQ", 1, 1, p], ["HQ", 18, 18, q], ["HARBOUR", 4, 4, p],
         ["HARBOUR", 17, 5, q], ["AIRPORT", 17, 4, q], ["FACTORY", 17, 8, q],
         ["FACTORY", 17, 9, q], ["FACTORY", 17, 10, q]].forEach(function(row)
        {
            map.replaceBuilding(row[0], row[1], row[2]);
            map.getTerrain(row[1], row[2]).getBuilding().setOwner(row[3]);
        });
        [["FOREST", 13, 2], ["MOUNTAIN", 14, 2], ["ROAD", 15, 2]].forEach(function(row)
        {
            map.replaceTerrain(row[0], row[1], row[2], false, true, false);
        });
        [["SC_BATTLECRUISER", 5, 5, p], ["SC_GHOST", 4, 6, p], ["SC_BANSHEE", 4, 7, p],
         ["SC_GOLIATH", 4, 10, p], ["SC_MARAUDER", 6, 9, p], ["SC_REAPER", 5, 16, p],
         ["SC_MEDIVAC", 5, 11, p], ["SC_MARINE", 4, 11, p], ["SC_ZEALOT", 7, 9, q], ["SC_ZEALOT", 6, 10, q],
         ["SC_SCOUT", 7, 10, q], ["SC_SCOUT", 14, 13, q], ["SC_OBSERVER", 16, 16, q],
         ["SC_ARBITER", 13, 15, q], ["SC_HIGH_TEMPLAR", 12, 15, q], ["SC_TEMPEST", 11, 2, q],
         ["SC_MARINE", 13, 2, p], ["SC_MARINE", 14, 2, p], ["SC_MARINE", 15, 2, p], ["SC_BANSHEE", 13, 3, p],
         ["SC_DRAGOON", 8, 4, q], ["SC_MARINE", 10, 4, p], ["SC_REAVER", 17, 8, q],
         ["SC_ZEALOT", 10, 16, q], ["SC_MARAUDER", 11, 16, p]].forEach(function(row)
        {
            var unit = map.spawnUnit(row[1], row[2], row[0], row[3], 0, true);
            if (row[0] === "SC_REAPER") { unit.setHp(6); }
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
        selection.playerCO1Changed("CO_SC_RAYNOR", 0);
        selection.playerCO1Changed("CO_SC_ARTANIS", 1);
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
        qaDeadline = Date.now() + 105000;
        qaAfter = Date.now() + 1800;
        GameConsole.sigExecuteCommand("qaTick()");
    }
};
