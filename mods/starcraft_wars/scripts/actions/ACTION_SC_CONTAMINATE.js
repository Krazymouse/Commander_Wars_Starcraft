var ACTION_SC_CONTAMINATE = SC_createUnitAction({
    unit: "SC_OVERSEER", name: qsTr("Contaminate"), icon: "repair",
    description: qsTr("Disable an enemy property’s production, research, income and healing through its owner’s next turn."),
    energy: 150, range: 2,
    target: function(caster, target, point, map)
    {
        var building = map.getTerrain(point.x, point.y).getBuilding();
        return building && building.getOwner() && caster.getOwner().isEnemy(building.getOwner()) && SC_visibleTo(caster, point);
    },
    apply: function(caster, target, point, map, walking)
    {
        var building = map.getTerrain(point.x, point.y).getBuilding();
        SC_setZergState(building, SC_CONTAMINATE, building.getOwner().getPlayerID() + 1);
        SC_castArtwork(caster, map, walking, "contaminate", 16, 100);
    }
});
