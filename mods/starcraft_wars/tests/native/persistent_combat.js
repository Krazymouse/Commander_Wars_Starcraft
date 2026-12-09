// Driven by the official client's init.js hook in a disposable profile.
var combatMenu;
var combatStage = 0;
var combatTickAfter = 0;
var combatDeadline;
var combatMapReady = false;
var combatBefore;
var combatLastFire;
var combatMenuUnit;
var combatMenuFire;
var controlBefore;

function persistentLog(kind, value)
{
    GameConsole.print("SC_PERSIST " + kind + " " + JSON.stringify(value), 1);
}

function persistentAssert(label, ok)
{
    if (!ok)
    {
        throw new Error(label);
    }
    persistentLog("pass", label);
}

function combatUnit(x, y)
{
    return combatMenu.getMap().getTerrain(x, y).getUnit();
}

function combatState(unit)
{
    return [unit.getUnitID(), unit.getUniqueID(), unit.getUnitDamageID(), unit.getWeapon1ID(),
            unit.getWeapon2ID(), unit.getAmmo1(), unit.getMaxAmmo1(), unit.hasAmmo1(), unit.getHp(),
            unit.getHasMoved(), unit.getFuel(), unit.getOwner().getPlayerID()];
}

var affectedTiles = [[4, 4], [13, 4], [4, 11]];

function persistentSnapshot()
{
    var map = combatMenu.getMap();
    return [map.getCurrentDay(), map.getCurrentPlayer().getPlayerID(), [map.getPlayer(0).getFunds(),
            map.getPlayer(1).getFunds()], affectedTiles.map(function(tile)
    {
        var unit = combatUnit(tile[0], tile[1]);
        return unit ? combatState(unit) : null;
    })];
}

function combatBuy(input, x, y, id, cost)
{
    input.cursorMoved(x, y);
    input.leftClick(x, y);
    input.menuItemSelected(id, cost);
}

function combatFire(input, x, y, targetX, targetY)
{
    combatLastFire = null;
    combatMenuUnit = combatUnit(x, y);
    combatMenuFire = false;
    input.cursorMoved(x, y);
    input.leftClick(x, y);
    input.leftClick(x, y);
    if (!combatMenuFire)
    {
        throw new Error("Native menu withheld Fire at " + x + "," + y);
    }
    input.menuItemSelected("ACTION_FIRE", 0);
    input.cursorMoved(targetX, targetY);
    input.leftClick(targetX, targetY);
}

function checkPersistentFire(attacker, defender, counter)
{
    persistentAssert(attacker + " fired at " + defender, combatLastFire &&
        combatLastFire.attacker === attacker && combatLastFire.defender === defender &&
        combatLastFire.attackSlot === 0 && combatLastFire.attackDamage >= 0 &&
        (!counter || (combatLastFire.counterSlot === 0 && combatLastFire.counterDamage >= 0)));
}

function confirmAffectedWeapons()
{
    var ids = ["SC_VULTURE", "SC_ZEALOT", "SC_VIKING_FIGHTER"];
    affectedTiles.forEach(function(tile, i)
    {
        var unit = combatUnit(tile[0], tile[1]);
        var max = i === 2 ? 6 : -1;
        persistentAssert(ids[i] + " saved weapon and ammunition", unit &&
            unit.getUnitID() === ids[i] && unit.getUnitDamageID() === ids[i] &&
            unit.getWeapon1ID() === "WEAPON_" + ids[i] && !unit.getWeapon2ID() &&
            unit.getMaxAmmo1() === max && unit.hasAmmo1());
    });
}

function sharedEligibility()
{
    var targets = [[5, 4], [12, 4], [5, 11]];
    return affectedTiles.map(function(tile, i)
    {
        var unit = combatUnit(tile[0], tile[1]);
        var target = combatUnit(targets[i][0], targets[i][1]);
        return [unit.getWeapon1ID(), unit.getAmmo1(), unit.getMaxAmmo1(), unit.getBaseDamage(target),
                unit.isAttackableFromPosition(target, unit.getPosition()),
                unit.isAttackable(target, true, target.getPosition(), true)];
    });
}

function persistentStep(input, side)
{
    switch (combatStage)
    {
    case 0:
        combatBuy(input, 4, 4, "SC_VULTURE", 4000);
        break;
    case 1:
        persistentAssert("purchased Vulture", combatUnit(4, 4) && combatUnit(4, 4).getUnitID() === "SC_VULTURE");
        combatBuy(input, 4, 11, "SC_VIKING_FIGHTER", 16000);
        break;
    case 2:
        persistentAssert("purchased Viking Fighter", combatUnit(4, 11) &&
            combatUnit(4, 11).getUnitID() === "SC_VIKING_FIGHTER");
        input.nextTurn();
        break;
    case 3:
        if (side !== 1) { return false; }
        combatBuy(input, 13, 4, "SC_ZEALOT", 1500);
        break;
    case 4:
        persistentAssert("purchased Zealot", combatUnit(13, 4) && combatUnit(13, 4).getUnitID() === "SC_ZEALOT");
        combatFire(input, 5, 4, 4, 4);
        break;
    case 5:
        checkPersistentFire("SC_ARCHON", "SC_VULTURE", true);
        combatFire(input, 5, 11, 4, 11);
        break;
    case 6:
        checkPersistentFire("SC_PHOENIX", "SC_VIKING_FIGHTER", true);
        confirmAffectedWeapons();
        persistentAssert("damage and spent counter round before saving", combatUnit(4, 4).getHp() < 10 &&
            combatUnit(4, 11).getHp() < 10 && combatUnit(4, 11).getAmmo1() === 5);
        combatBefore = persistentSnapshot();
        persistentLog("before_save", combatBefore);
        combatMenu.saveMap(SC_AUDIT.saveName);
        break;
    case 7:
        if (settings.getLastSaveGame() !== SC_AUDIT.saveName) { return false; }
        ++combatStage;
        combatMenu.loadSaveGame(SC_AUDIT.saveName);
        return null;
    case 8:
        persistentLog("after_load", persistentSnapshot());
        persistentAssert("saved unit state survives reload", JSON.stringify(combatBefore) === JSON.stringify(persistentSnapshot()));
        confirmAffectedWeapons();
        input.nextTurn();
        break;
    case 9:
        if (side !== 0) { return false; }
        combatFire(input, 4, 4, 5, 4);
        break;
    case 10:
        checkPersistentFire("SC_VULTURE", "SC_ARCHON", false);
        combatFire(input, 4, 11, 5, 11);
        break;
    case 11:
        checkPersistentFire("SC_VIKING_FIGHTER", "SC_PHOENIX", false);
        combatFire(input, 12, 4, 13, 4);
        break;
    case 12:
        checkPersistentFire("SC_MARINE", "SC_ZEALOT", true);
        input.nextTurn();
        break;
    case 13:
        if (side !== 1) { return false; }
        combatFire(input, 13, 4, 12, 4);
        break;
    case 14:
        checkPersistentFire("SC_ZEALOT", "SC_MARINE", false);
        if (SC_AUDIT.controlSaveName)
        {
            ++combatStage;
            combatMenu.loadSaveGame(SC_AUDIT.saveName);
            return null;
        }
        persistentLog("done", true);
        return null;
    case 15:
        // Deliberate negative controls in a separate test save.
        persistentAssert("normal saved weapon state allows both directions of the eligibility check",
            sharedEligibility().every(function(entry) { return entry[4] && entry[5]; }));
        combatUnit(4, 4).setWeapon1ID("WEAPON_SC_UNREGISTERED");
        combatUnit(13, 4).setMaxAmmo1(0);
        combatUnit(13, 4).setAmmo1(0);
        combatUnit(4, 11).setAmmo1(0);
        controlBefore = sharedEligibility();
        persistentLog("control_before_save", controlBefore);
        combatMenu.saveMap(SC_AUDIT.controlSaveName);
        break;
    case 16:
        if (settings.getLastSaveGame() !== SC_AUDIT.controlSaveName) { return false; }
        ++combatStage;
        combatMenu.loadSaveGame(SC_AUDIT.controlSaveName);
        return null;
    case 17:
        var state = sharedEligibility();
        persistentLog("control_after_load", state);
        persistentAssert("synthetic weapon and ammo states survive reload",
            JSON.stringify(controlBefore) === JSON.stringify(state));
        persistentAssert("unresolved weapon and exhausted ammo block attack and counter checks",
            state[0][3] === -1 && state[1][3] > 0 && state[2][3] > 0 &&
            state.every(function(entry) { return !entry[4] && !entry[5]; }));
        persistentLog("done", true);
        return null;
    }
    return true;
}

function persistentTick()
{
    var now = Date.now();
    var map = combatMenu.getMap();
    var player = map.getCurrentPlayer();
    var input = player.getBaseGameInput();
    try
    {
        if (now > combatDeadline)
        {
            throw new Error("Timed out in stage " + combatStage);
        }
        if (now >= combatTickAfter && input.inputAllowed())
        {
            var result = persistentStep(input, player.getPlayerID());
            if (result === null) { return; }
            if (result)
            {
                ++combatStage;
                combatTickAfter = now + 1200;
            }
        }
    }
    catch (error)
    {
        persistentLog("error", String(error));
        return;
    }
    GameConsole.sigExecuteCommand("persistentTick()");
}

function persistentProperty(map, id, x, y, owner)
{
    map.replaceBuilding(id, x, y);
    map.getTerrain(x, y).getBuilding().setOwner(owner);
}

var Init = {
    main: function(menu)
    {
        if (combatMapReady) { menu.enterSingleplayer([".map"]); }
        else { menu.enterEditor(); }
    },
    mapEditorMenu: function(menu)
    {
        var map = menu.getMap();
        var p = map.getPlayer(0), q = map.getPlayer(1);
        persistentProperty(map, "HQ", 1, 1, p);
        persistentProperty(map, "HQ", 17, 1, q);
        persistentProperty(map, "FACTORY", 4, 4, p);
        persistentProperty(map, "AIRPORT", 4, 11, p);
        persistentProperty(map, "FACTORY", 13, 4, q);
        map.spawnUnit(5, 4, "SC_ARCHON", q, 0, true);
        map.spawnUnit(5, 11, "SC_PHOENIX", q, 0, true);
        map.spawnUnit(12, 4, "SC_MARINE", p, 0, true);
        // Keep the match alive even if every combat participant is defeated.
        map.spawnUnit(1, 2, "SC_MARINE", p, 0, true);
        map.spawnUnit(17, 2, "SC_ZEALOT", q, 0, true);
        map.optimizePlayers();
        menu.saveMap(SC_AUDIT.mapDirectory + SC_AUDIT.mapName);
        combatMapReady = true;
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
        selection.allPlayerStartFundsChanged(40000);
        menu.startGame();
    },
    gameMenu: function(menu)
    {
        combatMenu = menu;
        if (combatStage === 0)
        {
            var stockAvailability = ACTION_FIRE.canBePerformed;
            ACTION_FIRE.canBePerformed = function(action, map)
            {
                var available = stockAvailability.call(this, action, map);
                if (combatMenuUnit && action.getTargetUnit() === combatMenuUnit)
                {
                    combatMenuFire = available;
                }
                return available;
            };
            var stockPerform = ACTION_FIRE.perform;
            ACTION_FIRE.perform = function(action, map)
            {
                action.startReading();
                var targetX = action.readDataInt32();
                var targetY = action.readDataInt32();
                var attacker = action.getTargetUnit();
                var defender = map.getTerrain(targetX, targetY).getUnit();
                combatLastFire = {attacker: attacker.getUnitID(), defender: defender.getUnitID(),
                    attackDamage: action.readDataInt32(), attackSlot: action.readDataInt32(),
                    counterDamage: action.readDataInt32(), counterSlot: action.readDataInt32()};
                persistentLog("fire", combatLastFire);
                stockPerform.call(this, action, map);
            };
        }
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setOverworldAnimations(false);
        settings.setMovementAnimations(false);
        GameConsole.setDeveloperMode(true);
        combatDeadline = Date.now() + 90000;
        combatTickAfter = Date.now() + 1200;
        GameConsole.sigExecuteCommand("persistentTick()");
    }
};
