// Marine A presentation callbacks. Retain the base class for terrain, impact and timing.
var BATTLEANIMATION_SC_MARINE = (function () {
    var a = Object.create(BATTLEANIMATION_INFANTRY);
    // Preserve the mod’s fixed Orange Star equipment lookup. Ownership still controls team paint.
    a.getArmyName = function(u) { return "os"; };
    var base = "sc_art_marine";
    var origin = Qt.point(-10, 5);
    function name(u) { return base + BATTLEANIMATION_INFANTRY.getRiverString(u); }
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
        var river = name(u) !== base;
        var gun = dir>0 ? ["+up","_air",18,28] : dir<0 ? ["+down","_down",19,17] : ["","",20,21];
        var offset = Qt.point(gun[2],gun[3]-(river?4:0));
        pose(s,u,"+fire"+gun[0],3);
        s.loadSprite("mg_shot"+gun[1],false,5,offset);
        BATTLEANIMATION.showMgBullets(s,offset);
        for (var i=0; i<s.getUnitCount(5); ++i) {
            var delay=i*BATTLEANIMATION.defaultFrameDelay;
            s.loadSound("mg_weapon_fire.wav",1,delay);
            s.loadSound("mg_weapon_fire.wav",1,200+delay,1,true);
            s.loadSound("mg_weapon_fire.wav",1,400+delay,1,true);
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
