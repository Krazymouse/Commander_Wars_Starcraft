var BATTLEANIMATION_SC_MEDIC = (function () {
    var a = SC_fixedBattleArmy(BATTLEANIMATION_INFANTRY, "ac");
    var origin = Qt.point(-10,5);
    function layers(unit,key,load) {
        var name = "sc_art_medic"+BATTLEANIMATION_INFANTRY.getRiverString(unit)+key;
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
    // Defensive fallback only. The unarmed Medic never requests a weapon.
    a.loadFireAnimation = function(s,u){pose(s,u,"+guard",1);};
    a.loadDyingAnimation = function(s,u){
        pose(s,u,s.getDyingEndHp()<=0 ? "+dying" : "+hit",1);
        s.loadDyingFadeOutAnimation(600);
    };
    return a;
})();
