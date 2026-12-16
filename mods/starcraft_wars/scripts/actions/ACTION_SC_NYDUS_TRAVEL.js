var ACTION_SC_NYDUS_TRAVEL = Object.create(ACTION);
ACTION_SC_NYDUS_TRAVEL.getName = ACTION_SC_NYDUS_TRAVEL.getActionText = function() { return qsTr("Nydus Travel"); };
ACTION_SC_NYDUS_TRAVEL.getDescription = function() { return qsTr("Enter the selected Nydus structure and immediately exit next to another owned Nydus structure. Only the passenger spends its action."); };
ACTION_SC_NYDUS_TRAVEL.getIcon = function() { return "load"; };

ACTION_SC_NYDUS_TRAVEL.canBePerformed = function(action, map)
{
    var entrance = SC_nydusEntrance(action);
    var cargo = action.getTargetUnit();
    return !!entrance && !!cargo && cargo.getOwner() === map.getCurrentPlayer() &&
        !SC_isInStasis(cargo) && !SC_zergState(cargo, SC_NEURAL) &&
        !SC_zergState(entrance, SC_NEURAL) && cargo.getLoadedUnitCount() === 0 &&
        ACTION_LOAD.canBePerformed(action, map) && SC_nydusExits(cargo, entrance, map).length > 0;
};
ACTION_SC_NYDUS_TRAVEL.isFinalStep = function(action) { return action.getInputStep() === 2; };
ACTION_SC_NYDUS_TRAVEL.getStepInputType = function() { return "FIELD"; };
ACTION_SC_NYDUS_TRAVEL.getStepData = function(action, data, map)
{
    if (!ACTION_SC_NYDUS_TRAVEL.canBePerformed(action, map)) { return; }
    var entrance = SC_nydusEntrance(action);
    var cargo = action.getTargetUnit();
    var points = [];
    if (action.getInputStep() === 0)
    {
        points = SC_nydusExits(cargo, entrance, map);
    }
    else if (action.getInputStep() === 1)
    {
        action.startReading();
        var point = Qt.point(action.readDataInt32(), action.readDataInt32());
        points = SC_nydusExitTiles(cargo, entrance, point, map);
    }
    data.setColor("#C800FFFF");
    points.forEach(function(point) { data.addPoint(point); });
};
ACTION_SC_NYDUS_TRAVEL.perform = function(action, map)
{
    if (!ACTION_SC_NYDUS_TRAVEL.canBePerformed(action, map) ||
        !ACTION_SC_NYDUS_TRAVEL.isFinalStep(action)) { return; }
    action.startReading();
    var point = Qt.point(action.readDataInt32(), action.readDataInt32());
    var tile = Qt.point(action.readDataInt32(), action.readDataInt32());
    var cargo = action.getTargetUnit();
    var entrance = SC_nydusEntrance(action);
    if (!SC_nydusExitTiles(cargo, entrance, point, map).some(function(candidate)
        { return SC_distance(candidate, tile) === 0; })) { return; }

    SC_installNydusLoadHook();
    ACTION_SC_NYDUS_TRAVEL.pending = {cargo: cargo, entrance: entrance, exit: point, tile: tile};
    ACTION_LOAD.perform(action, map);
};
