var ACTION_SC_WARP_IN = Object.create(ACTION);
ACTION_SC_WARP_IN.getName = ACTION_SC_WARP_IN.getActionText = function() { return qsTr("Warp In"); };
ACTION_SC_WARP_IN.getDescription = function() { return qsTr("Purchase a Protoss ground unit at full price and deploy it onto an adjacent passable vacant tile. The Prism spends its action. The new unit can act this turn during Swift Retribution or Orbital Strikes."); };
ACTION_SC_WARP_IN.getIcon = function() { return "build"; };

function SC_warpInPrism(action, map, executing)
{
    var prism = SC_actionUnit(action, map, "SC_WARP_PRISM", executing);
    if (!prism || !SC_isPrismPhased(prism) ||
        SC_distance(action.getTarget(), action.getActionTarget()) !== 0 ||
        SC_zergState(prism, SC_NEURAL)) { return null; }
    var limit = map.getGameRules().getUnitLimit();
    return limit <= 0 || prism.getOwner().getUnitCount() < limit ? prism : null;
}

function SC_warpInRoster(prism)
{
    return SC_PROTOSS_GROUND_ROSTER.filter(function(id)
    {
        return prism.getOwner().getBuildList().indexOf(id) >= 0;
    });
}

function SC_warpInTiles(prism, action, map, id)
{
    var center = action.getActionTarget();
    var movement = Global[Global[id].getMovementType()];
    // Preview with the prospective owner's allegiance, without spawning a temporary unit.
    var prospective = {getOwner: function() { return prism.getOwner(); }, getUnitID: function() { return id; }};
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(function(offset)
    {
        return Qt.point(center.x + offset[0], center.y + offset[1]);
    }).filter(function(tile)
    {
        if (!map.onMap(tile.x, tile.y)) { return false; }
        var terrain = map.getTerrain(tile.x, tile.y);
        return !terrain.getUnit() && movement.getMovementpoints(terrain, prospective, terrain, false, map) > 0;
    });
}

function SC_warpInCost(prism, action, id)
{
    return prism.getOwner().getCosts(id, action.getActionTarget());
}

function SC_warpInAvailable(prism, action, map, id)
{
    return SC_warpInRoster(prism).indexOf(id) >= 0 &&
        prism.getOwner().getFunds() >= SC_warpInCost(prism, action, id) &&
        SC_warpInTiles(prism, action, map, id).length > 0;
}

ACTION_SC_WARP_IN.canBePerformed = function(action, map)
{
    var prism = SC_warpInPrism(action, map, false);
    return !!prism && SC_warpInRoster(prism).some(function(id) { return SC_warpInAvailable(prism, action, map, id); });
};
ACTION_SC_WARP_IN.isFinalStep = function(action) { return action.getInputStep() === 2; };
ACTION_SC_WARP_IN.getStepInputType = function(action) { return action.getInputStep() === 0 ? "MENU" : "FIELD"; };
ACTION_SC_WARP_IN.getStepData = function(action, data, map)
{
    var prism = SC_warpInPrism(action, map, false);
    if (!prism) { return; }
    if (action.getInputStep() === 0)
    {
        SC_warpInRoster(prism).forEach(function(id)
        {
            var cost = SC_warpInCost(prism, action, id);
            data.addData(Global[id].getName() + " " + cost, id, id, cost, SC_warpInAvailable(prism, action, map, id));
        });
    }
    else if (action.getInputStep() === 1)
    {
        action.startReading();
        var id = action.readDataString();
        if (SC_warpInAvailable(prism, action, map, id))
        {
            data.setColor("#C800FFFF");
            SC_warpInTiles(prism, action, map, id).forEach(function(tile) { data.addPoint(tile); });
        }
    }
};
ACTION_SC_WARP_IN.perform = function(action, map)
{
    var prism = SC_warpInPrism(action, map, true);
    if (!prism || !ACTION_SC_WARP_IN.isFinalStep(action)) { return; }
    action.startReading();
    var id = action.readDataString();
    var point = Qt.point(action.readDataInt32(), action.readDataInt32());
    if (!SC_warpInAvailable(prism, action, map, id) ||
        action.getCosts() !== SC_warpInCost(prism, action, id) ||
        !SC_warpInTiles(prism, action, map, id).some(function(tile) { return SC_distance(tile, point) === 0; }))
    {
        return;
    }
    var player = prism.getOwner();
    var created = map.spawnUnit(point.x, point.y, id, player, 0, false);
    if (!created) { return; }
    player.addFunds(-action.getCosts());
    map.getGameRecorder().buildUnit(player.getPlayerID(), id, player.getPlayerID());
    created.setHasMoved(true);
    created.setUnitVisible(false, player);
    player.buildedUnit(created);
    if (player.getBaseGameInput().getAiType() === GameEnums.AiTypes_Human)
    {
        ACHIEVEMENT_BUILD_UNIT.unitProduced(id);
    }
    prism.setHasMoved(true);
    SC_castArtwork(prism, map, null, "phase+warp_in", 20, 90);
    if (!map.getCurrentViewPlayer || typeof GameAnimationFactory === "undefined") { return; }
    var viewer = map.getCurrentViewPlayer();
    if (!viewer || created.isStealthed(viewer)) { return; }
    var arrival = GameAnimationFactory.createAnimation(map, point.x, point.y, 90);
    if (arrival) { arrival.addSprite("sc_art_warp_prism+phase+arrival", 0, 0, 0, 0.5); }
    var reveal = GameAnimationFactory.createAnimation(map, point.x, point.y, 90);
    if (!reveal) { return; }
    reveal.writeDataInt32(point.x);
    reveal.writeDataInt32(point.y);
    reveal.addTweenWait(10 * 90);
    reveal.setEndOfAnimationCall("ACTION_SC_WARP_IN", "reveal");
};
ACTION_SC_WARP_IN.reveal = function(effect, map)
{
    effect.seekBuffer();
    var unit = map.getTerrain(effect.readDataInt32(), effect.readDataInt32()).getUnit();
    var viewer = map.getCurrentViewPlayer();
    if (unit && viewer && !unit.isStealthed(viewer)) { unit.setUnitVisible(true, viewer); }
};
