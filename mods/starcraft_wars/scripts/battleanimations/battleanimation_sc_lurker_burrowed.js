var BATTLEANIMATION_SC_LURKER_BURROWED = (function () {
    var a = SC_fixedBattleArmy(BATTLEANIMATION_ANTITANKCANNON, "os");
    var x = 3, y = 5;
    function pose(s,u,suffix,ms,loop) {
        var stem = "sc_art_lurker_burrowed" + BATTLEANIMATION_INFANTRY.getRiverString(u) + suffix;
        s.setUnitFrameDelay(0);
        function draw(name, mode) {
            s.loadSpriteV2(name,mode,1,Qt.point(x,y),loop ? -1 : 1,1,0,0,false,false,ms);
        }
        draw(stem + "+mask",GameEnums.Recoloring_Matrix);
        draw(stem,GameEnums.Recoloring_None);
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    }
    a.getMaxUnitCount = function () { return 1; };
    a.hasDyingAnimation = function () { return true; };
    a.hasMoveInAnimation = function () { return false; };
    a.getMoveInDurationMS = a.getStopDurationMS = function () { return 0; };
    a.getFireDurationMS = function () { return 1120; };
    a.getFiredDurationMS = function () { return -1; };
    a.getImpactDurationMS = function () { return 400; };
    a.getDyingDurationMS = function (s) { return s.getDyingEndHp() > 0 ? 600 : 1200; };
    a.loadMoveInAnimation = a.loadStopAnimation = function () {};
    a.loadStandingAnimation = a.loadStandingFiredAnimation = function (s,u) { pose(s,u,"",100,true); };
    a.loadFireAnimation = function (s,u) { pose(s,u,"+fire",80,false); s.loadSound("movewalker.wav",1,480); };
    a.loadImpactAnimation = function (s) {
        SC_hit(s, "sc_fx_talon+gun+hit");
        s.loadSound("impact_explosion.wav",1,0);
    };
    a.loadImpactUnitOverlayAnimation = function () {};
    a.loadDyingAnimation = function (s,u) { pose(s,u,s.getDyingEndHp()>0 ? "+hit" : "+dying",100,false); };
    return a;
})();
