var ACTION_SC_RESEARCH = Object.create(ACTION);
ACTION_SC_RESEARCH.getActionText = ACTION_SC_RESEARCH.getName = function() { return qsTr("Research"); };
ACTION_SC_RESEARCH.getDescription = function() { return qsTr("Purchase permanent commander upgrades at this Harbour."); };
ACTION_SC_RESEARCH.getIcon = function() { return "repair"; };
ACTION_SC_RESEARCH.getStepInputType = function() { return "MENU"; };
ACTION_SC_RESEARCH.isFinalStep = function(action) { return action.getInputStep() === 1; };

function SC_researchPlayer(action, map)
{
    var building = action.getTargetBuilding();
    var player = map.getCurrentPlayer();
    return building && building.getBuildingID() === "HARBOUR" && building.getOwner() === player &&
        (!action.getTargetUnit() && !SC_isContaminated(building)) ? player : null;
}

ACTION_SC_RESEARCH.canBePerformed = function(action, map)
{
    var player = SC_researchPlayer(action, map);
    return !!player && SC_researchFor(player).length > 0;
};

ACTION_SC_RESEARCH.getStepData = function(action, data, map)
{
    var player = SC_researchPlayer(action, map);
    if (!player)
    {
        return;
    }
    SC_researchFor(player).forEach(function(upgrade)
    {
        var completed = SC_hasResearch(player, upgrade);
        var affordable = player.getFunds() >= upgrade.cost;
        // The native menu hides all rows when its widest label exceeds the viewport.
        // Keep the selectable rows compact. The registry holds the full descriptions.
        var label = qsTr("%1 (%2)").replace("%1", upgrade.name).replace("%2", upgrade.cost);
        if (completed) { label += " " + qsTr("Done"); }
        else
        {
            var summary = label + " · " + upgrade.summary;
            var width = typeof settings === "undefined" ? 940 : settings.getStageWidth();
            if (summary.length * 15 + 175 <= width) { label = summary; }
        }
        data.addData(label, upgrade.id, "repair", upgrade.cost, !completed && affordable);
    });
};

ACTION_SC_RESEARCH.perform = function(action, map)
{
    var player = SC_researchPlayer(action, map);
    if (!player || action.getInputStep() !== 1)
    {
        return;
    }
    action.startReading();
    var id = action.readDataString();
    var upgrade = SC_researchFor(player).find(function(option) { return option.id === id; });
    if (upgrade && action.getCosts() === upgrade.cost && player.getFunds() >= upgrade.cost &&
        !SC_hasResearch(player, upgrade))
    {
        player.addFunds(-upgrade.cost);
        SC_completeResearch(player, upgrade, map);
    }
};
