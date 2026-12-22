// Run in a disposable official client profile with SC_AUDIT.mapDirectory, mapName and saveName.
var menu18, created18=false, step18=0, next18, end18, snapshot18;
function log18(s) { GameConsole.print("SC18 " + s, 1); }
function check18(s,pass) { if (!pass) { throw new Error(s); } log18("PASS " + s); }
function board18(){ return menu18.getMap(); }
function tile18(x,y){ return board18().getTerrain(x,y); }
function at18(x,y){ return tile18(x,y).getUnit(); }
function input18(){ return board18().getCurrentPlayer().getBaseGameInput(); }
function order18(id,x,y,tx,ty,to)
{
    function click(u,v){ input18().cursorMoved(u,v); input18().leftClick(u,v); }
    click(x,y);
    click(to || x,y);
    input18().menuItemSelected(id,0);
    if (tx) { click(tx,ty); }
}
function state18()
{
    return JSON.stringify([at18(4,5).getHp(),at18(4,5).getAmmo1(),tile18(5,5).getHp(),
        at18(6,10).getHp(),SC_zergState(at18(6,10),SC_CREEP),board18().getPlayer(0).getFunds()]);
}
var turns18=[
    [0,function(){
        var p=board18().getPlayer(0);
        check18("native 100 HP Meteor",tile18(5,5).getHp()===100);
        at18(6,10).setHp(4);
        at18(6,10).setAmmo1(0);
        at18(7,11).setHp(5);
        at18(4,7).setHp(5);
        p.setFunds(0);
        input18().nextTurn();
    }],
    [1,function(){input18().nextTurn();}],
    [0,function(){
        function mp(x,y){var u=at18(x,y);return u.getMovementpoints(u.getPosition());}
        log18("STATE "+state18()+" movement "+[mp(6,10),mp(7,11),mp(8,10),mp(7,9),mp(8,11)]);
        check18("single free repair, ammo and no paid repairs",at18(6,10).getHp()===7 &&
            at18(6,10).getAmmo1()===5 && board18().getPlayer(0).getFunds()===2000);
        check18("cardinal movement, no stacking or diagonal bonus",mp(6,10)===4 && mp(7,11)===4 &&
            mp(8,10)===4 && mp(7,9)===4 && mp(8,11)===3 && at18(7,11).getHp()===5);
        order18("ACTION_FIRE",4,5,5,5);
    }],
    [0,function(){
        log18("SHOT "+state18());
        check18("Meteor damage and ammunition",tile18(5,5).getHp()===40 && at18(4,5).getAmmo1()===4 && at18(4,5).getHp()===10);
        snapshot18=state18();
        menu18.saveMap(SC_AUDIT.saveName);
    }],
    [0,function(){
        if (settings.getLastSaveGame()!==SC_AUDIT.saveName) { return false; }
        menu18.loadSaveGame(SC_AUDIT.saveName);
        return null;
    }],
    [0,function(){
        check18("save and reload preserve damage, ammo, HP, creep and funds",state18()===snapshot18);
        order18("ACTION_SC_DETONATE",4,7,5,7);
    }],
    [0,function(){
        check18("wounded Baneling consumed on nonlethal hit",!at18(4,7) && tile18(5,7).getHp()===50);
        order18("ACTION_SC_DETONATE",7,7,5,7,6);
    }],
    [0,function(){
        check18("moving Baneling consumed on destruction",!at18(6,7) && !at18(7,7) && tile18(5,7).getID()==="PLAINS_PLASMA");
        order18("ACTION_FIRE",5,4,5,5);
    }],
    [0,function(){
        check18("Goliath ground weapon and Plasma removal",at18(5,4).getAmmo2()===6 && [5,6,7].every(function(x){
            return tile18(x,5).getID()==="PLAINS_PLASMA" && at18(4,5).getBaseMovementCosts(x,5)>0;
        }));
        order18("ACTION_SC_BURROW",10,10);
    }],
    [0,function(){
        check18("mobile Lurker burrows",at18(10,10).getUnitID()==="SC_LURKER_BURROWED");
        order18("ACTION_SC_UNBURROW",10,12);
    }],
    [0,function(){
        check18("stationary Lurker emerges",at18(10,12).getUnitID()==="SC_LURKER_UNBURROWED");
        order18("ACTION_FIRE",11,6,13,6);
    }],
    [0,function(){
        check18("burrowed Lurker strikes Meteor at range two",tile18(13,6).getHp()===40);
        log18("DONE v1.1.18");return null;
    }]
];
function tick18()
{
    try {
        if (Date.now()>end18) {throw new Error("timeout at "+step18);}
        if (Date.now()>=next18 && board18().getCurrentPlayer().getPlayerID()===turns18[step18][0] && input18().inputAllowed())
        {
            var i=step18++;
            var r=turns18[i][1]();
            if(r===false){step18=i;}
            next18=Date.now()+950;
            if(r===null){return;}
        }
        GameConsole.sigExecuteCommand("tick18()");
    } catch(e){log18("ERROR "+e+" "+e.stack);}
}
var Init={
    main:function(menu){ if(created18){menu.enterSingleplayer([".map"]);}else{menu.enterEditor();} },
    mapEditorMenu:function(menu){
        var m=menu.getMap(),p=m.getPlayer(0),q=m.getPlayer(1);
        [["HQ",1,2,p],["HQ",17,2,q],["TOWN",6,10,p]].forEach(function(a){
            m.replaceBuilding(a[0],a[1],a[2]);tile(a[1],a[2]).getBuilding().setOwner(a[3]);
        });
        function tile(x,y){return m.getTerrain(x,y);}
        [["METEOR",5,5],["PLASMA",6,5],["PLASMA",7,5],["METEOR",5,7],["METEOR",13,6]].forEach(function(a){
            m.replaceTerrain(a[0],a[1],a[2],false,true,false);
        });
        [["MARAUDER",4,5],["GOLIATH",5,4],["BANELING",4,7],["BANELING",7,7],
         ["MARAUDER",6,10],["OVERLORD",7,10],["ROACH",7,11],["ROACH",8,10],["ROACH",7,9],["ROACH",8,11],
         ["LURKER_UNBURROWED",10,10],["LURKER_BURROWED",10,12],["LURKER_BURROWED",11,6]].forEach(function(a){
            m.spawnUnit(a[1],a[2],"SC_"+a[0],p,0,true);
        });
        m.spawnUnit(15,10,"SC_MARINE",q,0,true);
        if (typeof isHost !== "undefined" && isHost) {
            // Save the initial injuries on the map so both peers receive them before turn one.
            tile(6,10).getUnit().setHp(4);
            tile(6,10).getUnit().setAmmo1(0);
            tile(7,11).getUnit().setHp(5);
        }
        m.optimizePlayers();menu.saveMap(SC_AUDIT.mapDirectory+SC_AUDIT.mapName);
        created18=true;menu.exitEditor();
    },
    mapsSelection:function(menu){
        menu.selectMap(SC_AUDIT.mapDirectory,SC_AUDIT.mapName);menu.buttonNext();menu.buttonNext();
        var sel=menu.getPlayerSelection();
        sel.selectPlayerAi(0,0);sel.selectPlayerAi(1,0);
        sel.playerCO1Changed("CO_SC_KERRIGAN",0);sel.playerCO1Changed("CO_SC_RAYNOR",1);
        menu.startGame();
    },
    gameMenu:function(menu){
        menu18=menu;
        if(!step18){
            settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
            settings.setMovementAnimations(false);settings.setOverworldAnimations(false);
            settings.setAnimationSpeed(100);GameConsole.setDeveloperMode(true);
            board18().getGameRules().setFogMode(GameEnums.Fog_Off);
        }
        next18=Date.now()+1800;end18=Date.now()+110000;
        GameConsole.sigExecuteCommand("tick18()");
    }
};
