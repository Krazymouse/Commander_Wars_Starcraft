var BATTLEANIMATION_SC_QUEEN = (function () {
    var a = SC_fixedBattleArmy(BATTLEANIMATION_FLAK, "os");
    var x = 7, y = 5, entry = 114;
    function pose(s,u,suffix,ms,loop) {
        var stem = "sc_art_queen" + BATTLEANIMATION_INFANTRY.getRiverString(u) + suffix;
        s.setUnitFrameDelay(0);
        function draw(name, mode) {
            if (suffix === "+walk") {
                s.loadMovingSpriteV2(name,mode,1,Qt.point(x-entry,y),Qt.point(entry,0),800,false,1,1,0,0,false,ms);
            } else {
                s.loadSpriteV2(name,mode,1,Qt.point(x,y),loop ? -1 : 1,1,0,0,false,false,ms);
            }
        }
        draw(stem + "+mask",GameEnums.Recoloring_Matrix);
        draw(stem,GameEnums.Recoloring_None);
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    }
    a.getMaxUnitCount = function () { return 1; };
    a.hasMoveInAnimation = a.hasDyingAnimation = function () { return true; };
    a.getMoveInDurationMS = function () { return 800; };
    a.getStopDurationMS = function () { return 400; };
    a.getFireDurationMS = function () { return 1530; };
    a.getFiredDurationMS = function () { return -1; };
    a.getImpactDurationMS = function () { return 400; };
    a.getDyingDurationMS = function (s) { return s.getDyingEndHp() > 0 ? 600 : 1200; };
    a.loadMoveInAnimation = function (s,u) { pose(s,u,"+walk",100,false); };
    a.loadStopAnimation = function (s,u) { pose(s,u,"+stop",100,false); };
    a.loadStandingAnimation = a.loadStandingFiredAnimation = function (s,u) { pose(s,u,"",100,true); };
    a.loadFireAnimation = function (s,u,target) {
        var dir = BATTLEANIMATION.getRelativePosition(u,target);
        pose(s,u,dir>0 ? "+fire+up" : dir<0 ? "+fire+down" : "+fire",85,false);
        s.loadSound("stealthfighter_fire.wav",1,765);
    };
    a.loadImpactAnimation = function (s) { s.loadSound("infantry_move.wav",1,0); };
    a.loadImpactUnitOverlayAnimation = function (s) { s.loadColorOverlayForLastLoadedFrame("#89dcff",250,1,0); };
    a.loadDyingAnimation = function (s,u) { pose(s,u,s.getDyingEndHp()>0 ? "+hit" : "+dying",100,false); };
    return a;
})();
