var BATTLEANIMATION_SC_INFESTOR = SC_spriteBattle(BATTLEANIMATION_ZCOUNIT_LOGIC_TRUCK, "SC_INFESTOR", {
    frames: 0, single: true, height: 10, river: true, defeat: 1200
});
// Start the centered actor beyond the left edge of the 127-pixel viewport.
BATTLEANIMATION_SC_INFESTOR.loadMoveInAnimation = function(s,u) {
    var stem = "sc_art_infestor" + BATTLEANIMATION_INFANTRY.getRiverString(u) + "+walk";
    s.setUnitFrameDelay(0);
    function layer(key, mode) {
        s.loadMovingSpriteV2(key, mode, 1, Qt.point(-97,10), Qt.point(97,0), 800, false, 1, 1, 0, 0, false, 100);
    }
    layer(stem + "+mask", GameEnums.Recoloring_Matrix);
    layer(stem, GameEnums.Recoloring_None);
    BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
};
