// Marauder presentation callbacks. Retain the base class for terrain, impact and timing.
var BATTLEANIMATION_SC_MARAUDER = (function () {
    var a = SC_fixedBattleArmy(BATTLEANIMATION_MECH, "os");
    // Preserve the mod’s fixed Orange Star equipment lookup. Ownership still controls team paint.
    a.getArmyName = function(u) { return "os"; };
    var base = "sc_art_marauder";
    var origin = Qt.point(-10, 5);
    function name(u) { return base + BATTLEANIMATION_MECH.getRiverString(u); }
    function layers(fn) {
        fn("+mask", GameEnums.Recoloring_Matrix);
        fn("", GameEnums.Recoloring_None);
    }
    function pose(s,u,ending,loops) {
        layers(function(suffix, mode) {
            s.loadSpriteV2(name(u)+ending+suffix, mode, 5, origin, loops);
        });
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    }
    a.loadStandingAnimation = function(s,u) { s.setUnitFrameDelay(0); pose(s,u,"",1); };
    a.loadStandingFiredAnimation = a.loadStandingAnimation;
    // Let the 5-member queue drain before the stop transition on slower renderers.
    a.getMoveInDurationMS = function() { return 910; };
    a.loadMoveInAnimation = function(s,u) {
        s.setUnitFrameDelay(0);
        layers(function(suffix,mode) {
            s.loadMovingSpriteV2(name(u)+"+walk"+suffix,mode,5,Qt.point(-75,5),Qt.point(65,0),600,false,1,1);
        });
        for (var i=0; i<s.getUnitCount(5); ++i) {
            s.loadSound("infantry_move.wav",5,i*BATTLEANIMATION.defaultFrameDelay);
        }
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    };
    a.loadStopAnimation = function(s,u) { pose(s,u,"+stop",1); };
    a.loadFireAnimation = function(s,u,target) {
        s.setUnitFrameDelay(25);
        var dir = BATTLEANIMATION.getRelativePosition(u,target);
        var elevation = dir > 0 ? 1 : dir < 0 ? -1 : 0;
        var offset = Qt.point(19, 20 + 3 * elevation - (name(u) === base ? 0 : 4));
        pose(s,u,"+fire" + (elevation > 0 ? "+up" : elevation < 0 ? "+down" : ""),1);
        // The stock launch and smoke are separate from both artwork layers.
        s.loadMovingSprite("bazooka_os",false,5,offset,Qt.point(160,18*elevation),500,false,1,1,-1);
        s.loadSprite("rocket_trailing_smoke",false,5,offset);
        s.loadSprite("bazooka_launch",false,5,Qt.point(offset.x-55,offset.y-5));
        for (var i=0; i<s.getUnitCount(5); ++i) {
            s.loadSound("baazoka_fire.wav",1,i*BATTLEANIMATION.defaultFrameDelay);
        }
    };
    a.loadDyingAnimation = function(s,u) {
        layers(function(suffix,mode) {
            s.loadDyingMovingSprite(name(u)+suffix,base+"+dying"+suffix,mode,origin,Qt.point(-50,20),-90,400);
        });
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    };
    return a;
})();
