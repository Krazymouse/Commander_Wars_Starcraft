var ACTION_SC_ABILITIES = Object.create(ACTION);

ACTION_SC_ABILITIES.getName = ACTION_SC_ABILITIES.getActionText = function() { return qsTr("Abilities"); };
ACTION_SC_ABILITIES.getIcon = function() { return "icon_fire"; };
ACTION_SC_ABILITIES.getDescription = function()
{
    return qsTr("Choose a special ability. Unavailable abilities are disabled.");
};

function SC_listAbilities(action)
{
    var unit = action.getTargetUnit();
    var script = unit && Global[unit.getUnitID()];
    return script && script.abilities ? script.abilities : [];
}

function SC_selectedAbility(action)
{
    if (action.getInputStep() === 0) { return null; }
    action.startReading();
    var id = action.readDataString();
    return SC_listAbilities(action).indexOf(id) >= 0 ? Global[id] : null;
}

ACTION_SC_ABILITIES.canBePerformed = function(action, map)
{
    var unit = action.getTargetUnit();
    var abilities = SC_listAbilities(action);
    if (!abilities.length) { return false; }
    if (SC_actionUnit(action, map, unit.getUnitID(), false)) { return true; }
    // Keep the submenu accessible on a spent carrier only for a legal unload.
    return abilities.indexOf("ACTION_SC_NYDUS_UNLOAD") >= 0 &&
        ACTION_SC_NYDUS_UNLOAD.canBePerformed(action, map);
};

ACTION_SC_ABILITIES.isFinalStep = function(action, map)
{
    var ability = SC_selectedAbility(action);
    return !!ability && ability.isFinalStep(action, map, 1);
};

ACTION_SC_ABILITIES.getStepInputType = function(action)
{
    return action.getInputStep() === 0 ? "MENU" : "FIELD";
};

ACTION_SC_ABILITIES.getStepData = function(action, data, map)
{
    if (!ACTION_SC_ABILITIES.canBePerformed(action, map)) { return; }
    if (action.getInputStep() === 0)
    {
        SC_listAbilities(action).forEach(function(id)
        {
            var ability = Global[id];
            data.addData(ability.getAbilityLabel(), id, ability.getIcon(), 0, ability.canBePerformed(action, map));
        });
        return;
    }
    var ability = SC_selectedAbility(action);
    if (ability && ability.getStepData) { ability.getStepData(action, data, map, 1); }
};

ACTION_SC_ABILITIES.perform = function(action, map)
{
    var ability = SC_selectedAbility(action);
    if (ability && ability.isFinalStep(action, map, 1)) { ability.perform(action, map, 1); }
};
