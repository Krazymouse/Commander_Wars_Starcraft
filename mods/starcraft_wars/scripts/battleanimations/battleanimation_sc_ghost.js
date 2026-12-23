var BATTLEANIMATION_SC_GHOST = (function () {
    var a = SC_fixedBattleArmy(BATTLEANIMATION_SNIPER, "os");
    var origin = Qt.point(-10,5);
    function layers(unit,key,load) {
        var name = "sc_art_ghost"+BATTLEANIMATION_INFANTRY.getRiverString(unit)+key;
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
    a.getFireDurationMS = function(){return 800;};
    a.getDyingDurationMS = function(){return 600;};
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
        s.loadSound("mg_weapon_fire.wav",1,300);
    };
    a.loadImpactAnimation = function(s,u,target,weapon) {
        SC_hit(s, "light_shot");
        BATTLEANIMATION.playMgImpactSound(s,u,target,weapon,s.getUnitCount(5));
    };
    a.loadDyingAnimation = function(s,u){
        pose(s,u,s.getDyingEndHp()<=0 ? "+dying" : "+hit",1);
        s.loadDyingFadeOutAnimation(600);
    };
    return a;
})();
