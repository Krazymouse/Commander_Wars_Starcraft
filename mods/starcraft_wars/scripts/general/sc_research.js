var SC_RESEARCH = [
    {
        id: "SC_RESEARCH_CHARGE",
        commander: "CO_SC_ARTANIS",
        name: qsTr("Charge"),
        description: qsTr("Owned Zealots gain +1 movement."),
        cost: 5000,
        movement: function(unit) { return unit.getUnitID() === "SC_ZEALOT" ? 1 : 0; }
    }
];

function SC_researchCommander(player, id)
{
    for (var slot = 0; slot < 2; ++slot)
    {
        var co = player.getCO(slot);
        if (co && co.getCoID() === id)
        {
            return co;
        }
    }
    return null;
}

function SC_researchFor(player)
{
    return SC_RESEARCH.filter(function(upgrade) { return !!SC_researchCommander(player, upgrade.commander); });
}

function SC_hasResearch(player, upgrade)
{
    var value = player.getVariables().getVariable(upgrade.id);
    return !!value && value.readDataInt32() === 1;
}

function SC_researchMovement(co, unit)
{
    var player = co.getOwner();
    return SC_RESEARCH.reduce(function(bonus, upgrade)
    {
        // Apply the effect only once when both commander slots have the same ID.
        return bonus + (upgrade.movement && co.getCoID() === upgrade.commander &&
            SC_researchCommander(player, upgrade.commander) === co && SC_hasResearch(player, upgrade) ?
            upgrade.movement(unit) : 0);
    }, 0);
}
