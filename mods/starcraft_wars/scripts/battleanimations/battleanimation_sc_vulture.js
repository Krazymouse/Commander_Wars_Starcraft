var BATTLEANIMATION_SC_VULTURE = (function () {
    var a = SC_fixedBattleArmy(BATTLEANIMATION_HOVERCRAFT, "os");
    var stem = "sc_art_vulture";
    var origin = Qt.point(-19, 5);
    function layers(fn) {
        fn("+mask", GameEnums.Recoloring_Matrix);
        fn("", GameEnums.Recoloring_None);
    }
    function show(s,u,key,loops) {
        layers(function(suffix,mode) {
            s.loadSpriteV2(stem+key+suffix, mode, 5, origin, loops);
        });
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    }
    a.hasMoveInAnimation = function(){return true;};
    a.getMoveInDurationMS = function(){return 910;};
    a.getStopDurationMS = function(){return 300;};
    a.loadStandingAnimation = function(s,u){s.setUnitFrameDelay(0);show(s,u,"",-1);};
    a.loadStandingFiredAnimation = a.loadStandingAnimation;
    a.loadMoveInAnimation = function(s,u){
        s.setUnitFrameDelay(0);
        layers(function(suffix,mode) {
            s.loadMovingSpriteV2(stem+"+walk"+suffix,mode,5,Qt.point(-84,5),Qt.point(65,0),600,false,1,1);
        });
        BATTLEANIMATION.loadSpotterOrCoMini(s,u,false);
    };
    a.loadStopAnimation = function(s,u){ show(s,u,"+stop",1); };
    a.loadFireAnimation = function(s,u){
        s.setUnitFrameDelay(75);
        show(s,u,"+fire",1);
        s.loadSprite("light_shot",false,5,Qt.point(20,24),1,1,0,0);
        for (var i=0;i<s.getUnitCount(5);++i) s.loadSound("tank_shot.wav",1,i*BATTLEANIMATION.defaultFrameDelay);
    };
    a.loadDyingAnimation = function(s,u){
        s.setUnitFrameDelay(0);
        show(s,u,s.getDyingEndHp()<=0 ? "+dying" : "+hit",1);
        s.loadDyingFadeOutAnimation(600);
        s.loadOnlyDyingMovingSprite("unit_explosion",GameEnums.Recoloring_None,Qt.point(-20,20),255);
        var lost=s.getUnitCount(5,s.getDyingStartHp())-s.getUnitCount(5,s.getDyingEndHp());
        for(var j=0;j<lost;++j) s.loadSound("explosion+land.wav",1,j*BATTLEANIMATION.defaultFrameDelay);
    };
    return a;
})();
