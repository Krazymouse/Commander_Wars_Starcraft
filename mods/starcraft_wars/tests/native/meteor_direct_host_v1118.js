// Append to meteor_v1118.js with isHost defined. The host creates the map. Give its saved copy to the guest before joining.
var stage18=0;
Init.main=function(menu){
    GameConsole.setDeveloperMode(true);log18("LOADING");
    if(isHost && !created18){menu.enterEditor();}
    else{menu.enterMultiplayer();}
};
Init.lobbyMenu=function(menu){
    log18("LOBBY");
    if(isHost){menu.hostLocal();}
    else{menu.join("127.0.0.1","");}
};
Init.mapsSelection=function(menu){
    if(!isHost){log18("GUEST READY");menu.startGame();return;}
    menu.selectMap(SC_AUDIT.mapDirectory,SC_AUDIT.mapName);
    menu.buttonNext();menu.buttonNext();
    var sel=menu.getPlayerSelection();
    sel.playerCO1Changed("CO_SC_KERRIGAN",0);
    sel.playerCO1Changed("CO_SC_RAYNOR",1);
    log18("HOST READY");
    // Click Start Game once the guest is marked ready.
};
Init.gameMenu=function(menu){
    menu18=menu;
    settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
    settings.setMovementAnimations(false);settings.setOverworldAnimations(false);
    settings.setAnimationSpeed(100);settings.setDialogAnimation(false);
    var finish=ACTION_FIRE.performPostBuildingAnimation;
    ACTION_FIRE.performPostBuildingAnimation=function(animation,map){
        finish.call(this,animation,map);
        var data=JSON.stringify([map.getCurrentDay(),map.getCurrentPlayer().getPlayerID(),state18(),
            at18(7,11).getHp(),SC_zergState(at18(7,11),SC_CREEP),tile18(5,5).getID(),
            tile18(6,5).getID(),tile18(7,5).getID(),at18(5,4).getAmmo2()]);
        log18("SYNC "+data);
        try{
            check18("turn and shot",at18(6,10).getHp()===7 && at18(6,10).getAmmo1()===5 &&
                at18(7,11).getHp()===5 && at18(4,5).getAmmo1()===4 && at18(5,4).getAmmo2()===6 &&
                SC_zergState(at18(7,11),SC_CREEP)===1 && map.getPlayer(0).getFunds()===2000);
            if(tile18(5,5).getID()==="METEOR"){
                check18("nonlethal",tile18(5,5).getHp()===40);
            }else{
                check18("restored", [5,6,7].every(function(x){return tile18(x,5).getID()==="PLAINS_PLASMA";}));
                log18("DONE "+data);
            }
        }catch(e){log18("ERROR "+e);}
    };
    log18("NETWORK START "+state18());
    if(isHost){next18=Date.now()+6000;schedule18();}
};
function schedule18(){
    var timer=GameAnimationFactory.createGlobalAnimation(board18(),0,0,50,false);
    timer.addTweenWait(800);
    timer.setEndOfAnimationCall("Init","sync18");
    timer.sigStart();
}
Init.sync18=function(){
    try{
        if(Date.now()>=next18 && board18().getCurrentPlayer().getPlayerID()===0 && input18().inputAllowed()){
            if(stage18===0){
                log18("FIRE "+state18());
                stage18++;
                order18("ACTION_FIRE",4,5,5,5);
                next18=Date.now()+3000;
            }else if(stage18===1 && tile18(5,5).getHp()===40){
                stage18++;
                order18("ACTION_FIRE",5,4,5,5);
            }
        }
        if(stage18<2){schedule18();}
    }catch(e){log18("ERROR "+e+" "+e.stack);}
};
