// Loaded as init.js by the official client. The runner injects SC_AUDIT first.
var scAuditMap;
var scAuditCurrent;
var scAuditIndex = 0;
var scAuditRunning = false;
var scAuditDone = false;
var scAuditMapReady = false;

function scAuditLog(kind, result)
{
    GameConsole.print("SC_AUDIT " + kind + " " + JSON.stringify(result), 1);
}

function scAuditProbe(test)
{
    var map = scAuditMap;
    var player = map.getCurrentPlayer();
    var other = map.getPlayer(1 - player.getPlayerID());
    if (test.rangeResearch)
    {
        var commander = test.attacker === "SC_GOLIATH" ? "CO_SC_RAYNOR" :
            test.attacker === "SC_DRAGOON" ? "CO_SC_ARTANIS" : "CO_SC_KERRIGAN";
        player.setCO(commander, 0);
        player.getVariables().createVariable(test.rangeResearch).writeDataInt32(1);
    }
    var from = Qt.point(test.moved ? 7 : 8, 14);
    var to = Qt.point(8, 14);
    var tile = Qt.point(8 + test.distance, 14);
    var attacker = map.spawnUnit(from.x, from.y, test.attacker, player, 0, true);
    var defender = map.spawnUnit(tile.x, tile.y, test.defender, other, 0, true);
    var detector = test.revealed ?
        map.spawnUnit(tile.x, tile.y + 1, "SC_MEDIC", player, 0, true) : null;
    if (!attacker || !defender || (test.revealed && !detector))
    {
        throw new Error("Could not place fixture units for " + JSON.stringify(test));
    }
    attacker.setHasMoved(false);
    if (test.exhausted)
    {
        attacker.setAmmo1(0);
    }
    if (test.counterExhausted)
    {
        defender.setAmmo1(0);
    }
    if (test.missilesEmpty)
    {
        attacker.setAmmo2(0);
    }
    if (test.counterMissilesEmpty)
    {
        defender.setAmmo2(0);
    }
    if (test.damagedCounter)
    {
        attacker.setHp(1);
        defender.setHp(4.5);
        defender.setHasMoved(true);
    }
    if (test.counterExpected !== undefined)
    {
        attacker.setHp(test.attackerHpBefore);
        defender.setHp(test.defenderHpBefore);
        defender.setAmmo1(test.counterAmmo);
        defender.setHasMoved(test.defenderSpent);
    }
    player.updatePlayerVision(false, true);
    other.updatePlayerVision(false, true);
    scAuditCurrent = {
        test: test, attacker: attacker, defender: defender, detector: detector, tile: tile, to: to,
        result: {
            id: test.id,
            baseDamage: attacker.getBaseDamage(defender),
            attackerDamageId: attacker.getUnitDamageID(),
            defenderDamageId: defender.getUnitDamageID(),
            weapon: attacker.getWeapon1ID(),
            secondaryWeapon: attacker.getWeapon2ID(),
            attackerType: attacker.getUnitType(),
            defenderType: defender.getUnitType(),
            visible: !defender.isStealthed(player),
            nativeEligible: attacker.isAttackableFromPosition(defender, to),
            fireChecked: false,
            fire: false,
            executed: false,
            ammoBefore: attacker.getAmmo1(),
            counterAmmoBefore: defender.getAmmo1()
        }
    };
    if (test.counterExpected !== undefined)
    {
        Object.assign(scAuditCurrent.result, {
            attackerHpBefore: attacker.getHp(),
            defenderHpBefore: defender.getHp(),
            defenderSpentBefore: defender.getHasMoved(),
            maxAmmo: attacker.getMaxAmmo1(),
            counterWeapon: defender.getWeapon1ID(),
            counterSecondaryWeapon: defender.getWeapon2ID(),
            counterMaxAmmo: defender.getMaxAmmo1(),
            hasCounterAmmo: defender.hasAmmo1(),
            reverseBaseDamage: defender.getBaseDamage(attacker),
            reverseEligible: defender.isAttackable(attacker, true, to, true)
        });
    }
    if (test.v08)
    {
        scAuditCurrent.result.ammo2Before = attacker.getAmmo2();
        scAuditCurrent.result.counterAmmo2Before = defender.getAmmo2();
    }
    var input = player.getBaseGameInput();
    input.cursorMoved(from.x, from.y);
    input.leftClick(from.x, from.y);
    input.cursorMoved(to.x, to.y);
    input.leftClick(to.x, to.y);
    if (scAuditCurrent.result.fire)
    {
        input.menuItemSelected(test.attacker === "SC_BANELING" ? "ACTION_SC_DETONATE" : "ACTION_FIRE", 0);
        input.cursorMoved(tile.x, tile.y);
        input.leftClick(tile.x, tile.y);
        scAuditCurrent.submitted = Date.now();
    }
    else
    {
        input.rightClickDown(to.x, to.y);
        input.rightClickDown(-1, -1);
    }
}

function scAuditComplete()
{
    var probe = scAuditCurrent;
    var map = scAuditMap;
    var result = probe.result;
    // Look up survivors on the map. A defeated QObject can be disposed after battle.
    var a = map.getTerrain(probe.to.x, probe.to.y).getUnit();
    var d = map.getTerrain(probe.tile.x, probe.tile.y).getUnit();
    if (result.executed)
    {
        result.attackerHp = a ? a.getHp() : 0;
        result.defenderHp = d ? d.getHp() : 0;
        result.ammoAfter = a ? a.getAmmo1() : null;
        result.counterAmmoAfter = d ? d.getAmmo1() : null;
        result.spent = a ? a.getHasMoved() : null;
        if (probe.test.v08)
        {
            result.ammo2After = a ? a.getAmmo2() : null;
            result.counterAmmo2After = d ? d.getAmmo2() : null;
        }
        if (probe.test.counterExpected !== undefined)
        {
            result.defenderSpentAfter = d ? d.getHasMoved() : null;
        }
    }
    scAuditLog("result", result);
    if (probe.test.rangeResearch)
    {
        var player = map.getCurrentPlayer();
        player.getVariables().deleteVariable(probe.test.rangeResearch);
        if (probe.test.attacker !== "SC_GOLIATH") { player.setCO("CO_SC_RAYNOR", 0); }
    }
    var fromX = probe.test.moved ? 7 : 8;
    [map.getTerrain(fromX, 14).getUnit(), a, d, probe.detector].forEach(function(unit, index, units)
    {
        if (unit && units.indexOf(unit) === index)
        {
            unit.removeUnit(false);
        }
    });
    scAuditCurrent = null;
}

function scAuditStep()
{
    if (scAuditRunning || scAuditDone || !scAuditMap.getCurrentPlayer().getBaseGameInput().inputAllowed())
    {
        return;
    }
    scAuditRunning = true;
    try
    {
        if (scAuditCurrent)
        {
            scAuditComplete();
        }
        while (scAuditIndex < SC_AUDIT.cases.length)
        {
            scAuditProbe(SC_AUDIT.cases[scAuditIndex++]);
            if (scAuditCurrent.submitted)
            {
                return;
            }
            scAuditComplete();
        }
        scAuditDone = true;
        scAuditLog("done", scAuditIndex);
    }
    catch (error)
    {
        scAuditDone = true;
        scAuditLog("error", String(error) + " " + error.stack);
    }
    finally
    {
        scAuditRunning = false;
    }
}

function scAuditTick()
{
    if (!scAuditDone)
    {
        if (scAuditCurrent && scAuditCurrent.submitted && Date.now() - scAuditCurrent.submitted > 10000)
        {
            scAuditLog("error", "Fire input did not complete for case " + scAuditCurrent.test.id);
            scAuditDone = true;
            return;
        }
        scAuditStep();
        if (!scAuditDone)
        {
            GameConsole.sigExecuteCommand("scAuditTick()");
        }
    }
}

var Init = {
    main: function(menu)
    {
        if (scAuditMapReady)
        {
            menu.enterSingleplayer([".map"]);
        }
        else
        {
            menu.enterEditor();
        }
    },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap();
        for (var side = 0; side < 2; ++side)
        {
            var x = side === 0 ? 1 : 17;
            var player = map.getPlayer(side);
            map.replaceBuilding("HQ", x, 2);
            map.getTerrain(x, 2).getBuilding().setOwner(player);
            map.spawnUnit(x, 1, "SC_MARINE", player, 0, true);
        }
        map.optimizePlayers();
        menu.saveMap(SC_AUDIT.mapDirectory + SC_AUDIT.mapName);
        scAuditMapReady = true;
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
        scAuditMap = menu.getMap();
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setMovementAnimations(false);
        settings.setOverworldAnimations(false);
        scAuditMap.getGameRules().setMoveVision(false);
        scAuditMap.getGameRules().setFogMode(GameEnums.Fog_Off);
        var nativeDetonate = Global.ACTION_SC_DETONATE;
        if (nativeDetonate)
        {
            var canDetonate = nativeDetonate.canBePerformed;
            nativeDetonate.canBePerformed = function(action, map)
            {
                var result = canDetonate.call(this, action, map);
                if (scAuditCurrent && action.getTargetUnit() === scAuditCurrent.attacker)
                {
                    scAuditCurrent.result.fireChecked = true;
                    scAuditCurrent.result.fire = result;
                }
                return result;
            };
            nativeDetonate.perform = function(action, map) { ACTION_FIRE.perform(action, map); };
        }
        var nativeCanFire = ACTION_FIRE.canBePerformed;
        ACTION_FIRE.canBePerformed = function(action, map)
        {
            var available = nativeCanFire.call(this, action, map);
            if (scAuditCurrent && action.getTargetUnit() === scAuditCurrent.attacker)
            {
                scAuditCurrent.result.fireChecked = true;
                scAuditCurrent.result.fire = available;
            }
            return available;
        };
        var nativePerform = ACTION_FIRE.perform;
        ACTION_FIRE.perform = function(action, map)
        {
            if (scAuditCurrent && action.getTargetUnit() === scAuditCurrent.attacker)
            {
                var result = scAuditCurrent.result;
                result.executed = true;
                action.startReading();
                action.readDataInt32();
                action.readDataInt32();
                result.attackDamage = action.readDataInt32();
                result.attackWeaponSlot = action.readDataInt32();
                result.counterDamage = action.readDataInt32();
                result.counterWeaponSlot = action.readDataInt32();
            }
            nativePerform.call(this, action, map);
        };

        GameConsole.setDeveloperMode(true);
        scAuditLog("start", SC_AUDIT.cases.length);
        scAuditStep();
        GameConsole.sigExecuteCommand("scAuditTick()");
    }
};
