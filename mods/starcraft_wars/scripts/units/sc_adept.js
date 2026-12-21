var SC_ADEPT = SC_createUnit({
    name: qsTr("Adept"),
    description: qsTr("Teleports up to two tiles after moving and immediately begins capturing a legal property on landing."),
    cost: 4000,
    movementType: "MOVE_FEET",
    movementPoints: 2,
    vision: 3,
    placeholder: INFANTRY,
    weapon: "WEAPON_SC_ADEPT",
    capture: true,
    abilities: ["ACTION_SC_TRANSFER"]
});

SC_ADEPT.beginShade = function(unit, point, map)
{
    var effect = SC_playVehiclePose(unit, map, "+shadeout", 7, "finishShade", 60);
    if (!effect) { SC_landAdept(unit, point, map); return; }
    effect.writeDataInt32(point.x);
    effect.writeDataInt32(point.y);
};

SC_ADEPT.finishShade = function(effect, map)
{
    effect.seekBuffer();
    var unit = map.getTerrain(effect.readDataInt32(), effect.readDataInt32()).getUnit();
    if (!unit || unit.getUnitID() !== "SC_ADEPT") { return; }
    var dest = Qt.point(effect.readDataInt32(), effect.readDataInt32());
    if (map.getTerrain(dest.x, dest.y).getUnit()) { unit.updateSprites(false); return; }
    SC_landAdept(unit, dest, map);
    if (!SC_playVehiclePose(unit, map, "+shadein", 7, "restoreArtwork", 60)) { unit.updateSprites(false); }
};

SC_ADEPT.restoreArtwork = function(effect, map)
{
    SC_restoreVehiclePose(effect, map, "SC_ADEPT");
};
