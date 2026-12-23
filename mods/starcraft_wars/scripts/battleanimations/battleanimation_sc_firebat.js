var BATTLEANIMATION_SC_FIREBAT = (function () {
    var a = SC_fixedBattleArmy(BATTLEANIMATION_ZCOUNIT_COMMANDO, "os");
    var origin = Qt.point(-10,5);
    function layers(unit,key,load) {
        var name = "sc_art_firebat"+BATTLEANIMATION_INFANTRY.getRiverString(unit)+key;
        load(name+"+mask", GameEnums.Recoloring_Matrix);
        load(name, GameEnums.Recoloring_None);
    }
    function pose(s,u,key,loops) {
        s.setUnitFrameDelay(0);
        layers(u,key,function(name,mode){ s.loadSpriteV2(name,mode,5,origin,loops); });
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    }
    a.loadStandingAnimation = function(s,u){pose(s,u,"",-1);};
    a.loadStandingFiredAnimation = a.loadStandingAnimation;
    a.hasMoveInAnimation = a.hasDyingAnimation = function(){return true;};
    a.getFireDurationMS = function(){return 1200;};
    a.getDyingDurationMS = function(){return 800;};
    a.getMoveInDurationMS = function(){return 910;};
    a.getStopDurationMS = function(){return 400;};
    a.loadMoveInAnimation = function(s,u){
        s.setUnitFrameDelay(0);
        layers(u,"+walk",function(name,mode){
            s.loadMovingSpriteV2(name,mode,5,Qt.point(-75,5),Qt.point(65,0),600,false,1,1);
        });
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    };
    a.loadStopAnimation = function(s,u){pose(s,u,"+stop",1);};
    a.loadFireAnimation = function(s,u,target){
        var dir = BATTLEANIMATION.getRelativePosition(u,target);
        pose(s,u,dir>0 ? "+fire+up" : dir<0 ? "+fire+down" : "+fire",1);
        s.loadSound("flare_launch.wav",1,200);
        SC_travel(s, "sc_fx_fire_red", 5, 22, 1, 83, dir, 200, 1000, 80);
    };
    a.loadImpactAnimation = function(s) {
        SC_hit(s, "unit_explosion_air");
    };
    a.loadDyingAnimation = function(s,u){
        pose(s,u,s.getDyingEndHp()<=0 ? "+dying" : "+hit",1);
        s.loadDyingFadeOutAnimation(800);
    };
    return a;
})();
