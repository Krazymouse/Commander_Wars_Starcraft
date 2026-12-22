var ACTION_SC_ABDUCT = SC_createUnitAction({
    unit: "SC_VIPER", name: qsTr("Abduct"), icon: "load",
    description: qsTr("Pull an enemy within three tiles to an empty tile next to this Viper."),
    energy: 100, range: 3,
    target: SC_zergEnemy,
    landingCenter: function(action) { return action.getActionTarget(); },
    landing: function(caster, action, map, point, tile)
    {
        var target = map.getTerrain(point.x, point.y).getUnit();
        return !SC_castTarget(action, map, tile) &&
            target.getBaseMovementCosts(tile.x, tile.y, point.x, point.y) > 0;
    },
    apply: function(caster, target, point, map, walking, landing)
    {
        if (walking)
        {
            walking.writeDataInt32(point.x);
            walking.writeDataInt32(point.y);
            walking.writeDataInt32(landing.x);
            walking.writeDataInt32(landing.y);
            walking.writeDataInt32(caster.getX());
            walking.writeDataInt32(caster.getY());
            walking.setEndOfAnimationCall("ACTION_SC_ABDUCT", "performPostAnimation");
        }
        else { SC_abductTarget(target, landing); SC_castArtwork(caster,map,null,"abduct",12,90); }
    }
});

ACTION_SC_ABDUCT.performPostAnimation = function(animation, map)
{
    animation.seekBuffer();
    var target = map.getTerrain(animation.readDataInt32(), animation.readDataInt32()).getUnit();
    var point = Qt.point(animation.readDataInt32(), animation.readDataInt32());
    if (target && !map.getTerrain(point.x, point.y).getUnit()) {
        SC_abductTarget(target, point);
        var caster = map.getTerrain(animation.readDataInt32(), animation.readDataInt32()).getUnit();
        if (caster && caster.getUnitID() === "SC_VIPER") { SC_castArtwork(caster,map,null,"abduct",12,90); }
    }
};
