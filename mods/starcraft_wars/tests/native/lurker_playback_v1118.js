// Append to meteor_v1118.js with the saved CreepQA map in a fresh profile.
created18=true;
var scene18=0;
function play18(){
    try{
        if(Date.now()>end18){throw new Error("timeout");}
        if(Date.now()>next18 && input18().inputAllowed()){
            next18=Date.now()+8500;
            switch(scene18++){
            case 0:
                board18().centerMap(10,9);
                log18("VIEW");
                break;
            case 1:
                log18("DUEL");
                order18("ACTION_FIRE",11,6,12,6);
                break;
            case 2:
                check18("burrowed attack",!at18(12,6)||at18(12,6).getHp()<10);
                log18("EMERGE "+at18(10,12).getUnitID()+" "+at18(10,12).getHasMoved());
                order18("ACTION_SC_UNBURROW",10,12);
                break;
            case 3:
                check18("Unburrow",at18(10,12).getUnitID()==="SC_LURKER_UNBURROWED");
                order18("ACTION_SC_BURROW",10,10,null,null,11);
                break;
            case 4:
                check18("moving Burrow",at18(11,10).getUnitID()==="SC_LURKER_BURROWED");
                log18("DONE visuals");return;
            }
        }
        GameConsole.sigExecuteCommand("play18()");
    }catch(e){log18("ERROR "+e+" "+e.stack);}
}
Init.gameMenu=function(menu){
    menu18=menu;
    settings.setDialogAnimation(false);
    settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_All);
    settings.setMovementAnimations(true);settings.setOverworldAnimations(true);
    settings.setBattleAnimationSpeed(1);settings.setWalkAnimationSpeed(1);
    GameConsole.setDeveloperMode(true);
    board18().getGameRules().setFogMode(GameEnums.Fog_Off);
    board18().spawnUnit(12,6,"SC_MARAUDER",board18().getPlayer(1),0,true);
    next18=Date.now()+5500;end18=Date.now()+140000;
    GameConsole.sigExecuteCommand("play18()");
};
