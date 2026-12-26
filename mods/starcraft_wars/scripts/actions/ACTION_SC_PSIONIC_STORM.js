var ACTION_SC_PSIONIC_STORM = SC_createUnitAction({
    unit: "SC_HIGH_TEMPLAR",
    name: qsTr("Psionic Storm"),
    description: qsTr("Deal 3 HP damage to all units in a five-tile cross, including friendly units. Can destroy units and target through fog."),
    icon: "missile_icon",
    energy: 100,
    range: 3,
    target: function() { return true; },
    apply: function(caster, target, center, map, walking)
    {
        SC_castArtwork(caster, map, walking, "cast", 16, 80);
        var storm = ACTION_SC_PSIONIC_STORM.showCross(center, map, walking);
        SC_damageCross(map, center, 3, function(unit)
        {
            var viewer = map.getCurrentViewPlayer();
            var hidden = !viewer || viewer.getFieldVisibleType(unit.getX(), unit.getY()) !== GameEnums.VisionType_Clear ||
                unit.isStealthed(viewer);
            var death = unit.killUnit();
            if (!death) { return; }
            if (hidden)
            {
                death.setSound("explosion+land.wav", 1, 0, 0);
                death.setStartOfAnimationCall("ACTION_SC_PSIONIC_STORM", "hiddenDeath");
            }
            // The native walk can reattach its caster. Finish it before removing casualties.
            var previous = storm || walking;
            if (previous) { previous.queueAnimation(death); }
        });
    }
});

// The engine makes animations visible at start. Suppress hidden casualties
// at that point and keep the native onKilled cleanup on every client.
ACTION_SC_PSIONIC_STORM.hiddenDeath = function(animation, map)
{
    animation.setVisible(false);
    UNIT.onKilled(animation, map);
};

// One clock for all five tiles. Visibility is terrain-only, independent of
// occupancy, stealth, damage or whether the caster can be seen by this viewer.
ACTION_SC_PSIONIC_STORM.showCross = function(center, map, walking)
{
    if (!map.getCurrentViewPlayer || typeof GameAnimationFactory === "undefined") { return; }
    var viewer = map.getCurrentViewPlayer();
    if (!viewer) { return; }

    var tiles = [["core", 0, 0], ["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]];
    var size = map.getImageSize();
    var storm = null;
    for (var i = 0; i < tiles.length; ++i)
    {
        var tile = tiles[i];
        var x = center.x + tile[1];
        var y = center.y + tile[2];
        if (!map.onMap(x, y) || viewer.getFieldVisibleType(x, y) !== GameEnums.VisionType_Clear) { continue; }
        if (!storm)
        {
            storm = GameAnimationFactory.createAnimation(map, center.x, center.y, 80);
            if (!storm) { return; }
        }
        // Begin three frames into the 16-frame gesture, leaving one frame to recover.
        storm.addSprite("sc_storm_" + tile[0], tile[1] * size, tile[2] * size, 0, size / 64, 240, 1);
    }
    if (storm && walking) { walking.queueAnimation(storm); }
    return storm;
};
