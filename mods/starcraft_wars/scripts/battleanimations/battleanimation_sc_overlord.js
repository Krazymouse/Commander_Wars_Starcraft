// A single airborne defender. Transport and morph poses are map actions.
var BATTLEANIMATION_SC_OVERLORD = (function () {
    var a = Object.create(BATTLEANIMATION_ZCOUNIT_KIROV);
    function pose(s,u,key,loop) {
        var stem = "sc_art_overlord" + key;
        s.setUnitFrameDelay(0);
        function layer(name,mode) {
            if (key === "+walk") {
                s.loadMovingSpriteV2(name,mode,1,Qt.point(-128,20),Qt.point(128,0),800,false,1,1,0,0,false,100);
            } else {
                s.loadSpriteV2(name,mode,1,Qt.point(0,20),loop ? -1 : 1,1,0,0,false,false,100);
            }
        }
        layer(stem + "+mask",GameEnums.Recoloring_Matrix);
        layer(stem,GameEnums.Recoloring_None);
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    }
    a.getMaxUnitCount = function () { return 1; };
    a.hasMoveInAnimation = a.hasDyingAnimation = function () { return true; };
    a.getMoveInDurationMS = function () { return 800; };
    a.getStopDurationMS = function () { return 400; };
    a.getFireDurationMS = a.getImpactDurationMS = function () { return 0; };
    a.getFiredDurationMS = function () { return -1; };
    a.getDyingDurationMS = function (s) { return s.getDyingEndHp() > 0 ? 700 : 1400; };
    a.loadMoveInAnimation = function (s,u) { pose(s,u,"+walk",false); };
    a.loadStopAnimation = function (s,u) { pose(s,u,"+stop",false); };
    a.loadStandingAnimation = a.loadStandingFiredAnimation = function (s,u) { pose(s,u,"",true); };
    a.loadFireAnimation = a.loadImpactAnimation = function () {};
    a.loadImpactUnitOverlayAnimation = function (s) { s.loadColorOverlayForLastLoadedFrame("#ffc08b",120,1,0); };
    a.loadDyingAnimation = function (s,u) { pose(s,u,s.getDyingEndHp()>0 ? "+hit" : "+dying",false); };
    return a;
})();
