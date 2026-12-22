const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const source = process.env.STARCRAFT_WARS_SOURCE || path.resolve(root, "../..");
const approved = {
    MARINE:15, FIREBAT:10, MARAUDER:60, MEDIC:-1, REAPER:20, GHOST:15, VULTURE:30, GOLIATH:50,
    SIEGE_TANK_TANK:75, SIEGE_TANK_SIEGE:100, VIKING_ASSAULT:40, VIKING_FIGHTER:-1, BANSHEE:60,
    MEDIVAC:-1, BATTLECRUISER:90, ZEALOT:30, ADEPT:25, DRAGOON:50, SENTRY:10, HIGH_TEMPLAR:-1,
    IMMORTAL:100, REAVER:100, ARCHON:65, OBSERVER:-1, PHOENIX:-1, SCOUT:35, WARP_PRISM:-1,
    ARBITER:25, TEMPEST:100, FORCE_FIELD:-1, ZERGLING:15, BANELING:100, ROACH:45, RAVAGER:65,
    HYDRALISK:30, QUEEN:20, INFESTOR:-1, LURKER_UNBURROWED:-1, LURKER_BURROWED:60, ULTRALISK:100,
    BROODLING:10, OVERLORD:-1, OVERSEER:-1, MUTALISK:25, CORRUPTOR:-1, BROOD_LORD:-1, VIPER:-1,
    NYDUS_NETWORK:-1, NYDUS_WORM:-1,
};
const vec = items => ({size:()=>items.length, at:i=>items[i]});
function variables(data = {})
{
    const entry = k => ({readDataInt32:()=>data[k], writeDataInt32:v=>data[k]=v});
    return {data, createVariable:entry, getVariable:k=>Object.hasOwn(data,k)?entry(k):null,
        deleteVariable:k=>delete data[k]};
}
function harness()
{
    const ctx = vm.createContext({
        GameEnums:{UnitType_Ground:1,UnitType_Air:2,WeaponType_Direct:0,WeaponType_Indirect:1,
            WeaponType_Both:2,VisionType_Shrouded:0,AiTypes_Human:0,DamageFormula_AdvanceWars4:1},
        Qt:{point:(x,y)=>({x,y}),rect:(x,y,width,height)=>({x,y,width,height})},
        ACTION:{},CO:{},TERRAIN:{},ACTION_BUILD_UNITS:{},ACTION_JOIN:{},ACTION_LOAD:{},ACTION_CAPTURE:{},
        ACTION_NEXT_PLAYER:{},VICTORYRULE_NOUNITS:{},VICTORYRULE_UNITSDOMINATION:{},MOVE_TIRE_B:{},
        SC_installStasisTurnHook(){},SC_installNydusLoadHook(){},SC_loadUnitArtwork(){},SC_walkUnitArtwork(){},
        SC_bindCast(){},qsTr:x=>x,FLAK:{},MECH:{},ARTILLERY:{},PIPERUNNER:{},FIGHTER:{},
        GameAnimationFactory:{createBattleAnimation:()=>({setEndOfAnimationCall(target,method){
            assert.equal(target,"ACTION_FIRE");ctx.end=method;
        }}),createAnimation:()=>({addSprite(){},addScreenshake(){},setSound(){}})},
        globals:{getCircle:(a,b)=>vec(Array.from({length:b-a+1},(_,i)=>({x:i+a,y:0})))},
    });
    ctx.Global=ctx;
    function run(base,filename){
        // The upstream weapon literal uses a QtScript initializer that Node rejects.
        const code=fs.readFileSync(path.join(base,"scripts",filename+".js"),"utf8")
            .replace("damageTable = [],","damageTable: [],")
            .replace("buildingGroupNameMapping =", "buildingGroupNameMapping:").replace("armyData =", "armyData:").replace("hqIds =", "hqIds:");
        vm.runInContext(code,ctx,{filename});
    }
    for(const file of ["general/weapon","general/unit","general/building","actions/ACTION_FIRE","terrain/METEOR"])
        run(path.join(source,"resources"),file);
    for(const name of ["targets","weapon","research","armed_unit","zerg_status","zerg_units"])
        run(root,"general/sc_"+name);
    for(const file of fs.readdirSync(path.join(root,"scripts/weapons"))) run(root,"weapons/"+file.slice(0,-3));
    for(const name of ["goliath","baneling","marauder","siege_tank_siege","viking_fighter"]) run(root,"units/sc_"+name);
    run(root,"actions/ACTION_SC_DETONATE");
    run(root,"cos/co_sc_kerrigan");
    ctx.SC_installZergHooks();
    ctx.SC_installZergHooks();
    return ctx;
}

test("all 49 forms use the approved Meteor-only channel, including the unarmed and air exclusions",()=>{
    const c=harness();
    const ids=fs.readdirSync(path.join(root,"scripts/units")).map(f=>f.slice(3,-3).toUpperCase());
    assert.deepEqual(ids.sort(),Object.keys(approved).sort());
    assert.equal(ids.length,49);
    for(const [id,n] of Object.entries(approved)){
        const weapon=c["WEAPON_SC_"+id];
        assert.equal(weapon?.getEnviromentDamage("METEOR")??-1,n,id);
        if(!weapon) continue;
        for(const target of ["PLASMA","PIPESEAM","BLACK_HOLE_LASER","TOWN","HQ","PLAINS",undefined])
            assert.equal(weapon.getEnviromentDamage(target),-1,id);
        assert(!Object.hasOwn(weapon.damageTable,"METEOR"));
    }
    assert.equal(c.WEAPON_SC_GOLIATH_MISSILES.getEnviromentDamage("METEOR"),-1);
});

function combat(id,distance,{hp=10,bonus=0,ammo,move=false,terrain="METEOR"}={})
{
    const c=harness(),script=c["SC_"+id],target={x:distance,y:0},pos={x:0,y:0};
    const owner={getFieldVisibleType:()=>1,postBattleActions(){},getBaseGameInput:()=>({getAiType:()=>1})};
    const cells={}, vars=variables();
    const unit={getUnitID:()=>"SC_"+id,getOwner:()=>owner,getVariables:()=>vars,getHasMoved:()=>false,
        getTerrain:()=>cells[0],getHp:()=>hp,getHpRounded:()=>Math.ceil(hp),getAttackHpBonus:()=>0,
        getBonusOffensive:()=>bonus,getMap:()=>map,getMaxRange:()=>unit.MaxRange,getMinRange:()=>unit.MinRange,
        getWeapon1ID:()=>unit.Weapon1ID,getWeapon2ID:()=>unit.Weapon2ID,hasDirectWeapon:()=>false,
        hasAmmo1:()=>unit.Ammo1!==0,hasAmmo2:()=>unit.Ammo2!==0,reduceAmmo1:()=>{if(unit.Ammo1>0)--unit.Ammo1;},
        reduceAmmo2:()=>--unit.Ammo2,getMaxFuel:()=>99,canMoveAndFire:()=>script.canMoveAndFire(),
        getBaseMovementCosts:()=>1,postBattleActions(){},killUnit(){unit.dead=true;},
        canAttackWithWeapon(slot,x,y,tx,ty){
            const kind=script["getTypeOfWeapon"+(slot+1)]();
            const d=Math.abs(tx-x)+Math.abs(ty-y);
            return kind===0?d===1:d>=unit.MinRange&&d<=unit.MaxRange;
        }};
    for(const field of ["MaxAmmo1","MaxAmmo2","Weapon1ID","Weapon2ID","Ammo1","Ammo2","Fuel","MaxFuel",
        "BaseMovementPoints","Vision","VisionHigh","MinRange","MaxRange"])unit["set"+field]=v=>unit[field]=v;
    script.init(unit);
    if(ammo!==undefined) unit.Ammo1=ammo;
    for(let x=0;x<=distance+3;x++){
        const tile=cells[x]={id:x===distance?terrain:x===distance+1?"PLASMA":"PLAINS",hp:x===distance?100:0,
            getID:()=>tile.id,getX:()=>x,getY:()=>0,getUnit:()=>x===0&&!unit.dead?unit:null,
            getBuilding:()=>null,getHp:()=>tile.hp,setHp:v=>tile.hp=v,
            getBaseTerrain:()=>({getID:()=>"PLAINS",getPalette:()=>"palette_clear"}),
            createTerrainFindingSystem:()=>({getAllQmlVectorPoints:()=>vec([{x,y:0}])}),
            setTerrainPalette(){},loadSprites(){}};
    }
    const map={onMap:(x,y)=>y===0&&!!cells[x],getTerrain:x=>cells[x],getCurrentPlayer:()=>owner,
        getGameRules:()=>({getDamageFormula:()=>1}),getImageSize:()=>32,
        replaceTerrainOnly:(name,x)=>cells[x].id=name};
    const action={getTargetUnit:()=>unit,getActionTarget:()=>pos,getTarget:()=>move?{x:-1,y:0}:pos,getMovementTarget:()=>null};
    const fire=id==="BANELING"?c.ACTION_SC_DETONATE:c.ACTION_FIRE;
    const can=()=>fire.canBePerformed(action,map);
    const forecast=()=>fire.calcBattleDamage(map,action,target.x,target.y,0);
    function shoot(){
        assert(can());
        const result=forecast();
        assert.equal(result.width,-1);
        assert.equal(result.height,-1);
        c.ACTION_FIRE.postAnimationAction=action;
        fire.battle(map,unit,result.x,result.y,distance,0,-1,-1,false);
        assert.equal(c.end,"performPostBuildingAnimation");
        c.ACTION_FIRE[c.end](null,map);
    }
    return {unit,can,forecast,shoot,cells};
}

test("native Fire scales by HP and offense, spends ammunition and respects range and movement",()=>{
    const shot=combat("MARAUDER",1,{hp:5,bonus:20});
    assert.equal(shot.forecast().x,36);
    shot.shoot();
    assert.equal(shot.cells[1].hp,64);
    assert.equal(shot.unit.Ammo1,4);
    assert(!combat("MARAUDER",1,{ammo:0}).can());
    assert(!combat("MARAUDER",1,{terrain:"PIPESEAM"}).can());
    assert(!combat("VIKING_FIGHTER",1).can());
    assert(!combat("SIEGE_TANK_SIEGE",2).can());
    assert(!combat("SIEGE_TANK_SIEGE",3,{move:true}).can());
    const siege=combat("SIEGE_TANK_SIEGE",3);
    siege.shoot();
    assert.equal(siege.unit.Ammo1,5);
    assert.equal(siege.cells[3].id,"PLAINS_PLASMA");
    assert.equal(siege.cells[4].id,"PLAINS_PLASMA");
});
test("Goliath only selects autocannons at one tile, including with extended missile range",()=>{
    const g=combat("GOLIATH",1);
    assert.equal(g.forecast().y,0);
    g.shoot();
    assert.equal(g.cells[1].hp,50);
    assert.equal(g.unit.Ammo2,6);
    for(const d of [2,3]){
        const remote=combat("GOLIATH",d);
        remote.unit.MaxRange=3;
        assert(!remote.can());
        assert.equal(remote.forecast().y,-1);
    }
});
test("Banelings die after lethal and nonlethal Meteor hits, never during targeting",()=>{
    for(const hp of [4,10]){
        const b=combat("BANELING",1,{hp});
        assert.equal(b.forecast().x,hp*10);
        assert(!b.unit.dead);
        b.shoot();
        assert(b.unit.dead);
        assert.equal(b.cells[1].id,hp===10?"PLAINS_PLASMA":"METEOR");
    }
});

function creep({property,neighbors=[],hp=4,air=false,stationary=false,funds=0,kerrigan=true,enabled=true}={})
{
    const c=harness(),state=variables(),playerVars=variables(),buildingVars=variables();
    const co={getOwner:()=>own,getCoID:()=>kerrigan?"CO_SC_KERRIGAN":"CO_SC_RAYNOR"};
    const own={getIsDefeated:()=>false,getPlayerID:()=>0,getCO:i=>i===0?co:null,isAlly:p=>p===ally,getVariables:()=>playerVars,
        getFunds:()=>funds,addFunds:n=>{funds+=n;}};
    const ally={getIsDefeated:()=>false,getPlayerID:()=>1},enemy={getIsDefeated:()=>false,getPlayerID:()=>2},owners={own,ally,enemy};
    const building=property?{getOwner:()=>owners[property],getVariables:()=>buildingVars,getTerrain:()=>tile,
        canRepair:u=>u===unit&&property==="own"}:null;
    const tile={getUnit:()=>unit,getBuilding:()=>building};
    const supply=[];
    const unit={getX:()=>2,getY:()=>2,getOwner:()=>own,getTerrain:()=>tile,getVariables:()=>state,
        getUnitID:()=>air?"SC_MUTALISK":"SC_ROACH",getUnitType:()=>air?2:1,
        getMovementType:()=>stationary?"MOVE_SC_STATIONARY":"MOVE_CRAWLER",getHp:()=>hp,
        getHpRounded:()=>Math.ceil(hp),setHp:v=>hp=v,refill:(...args)=>supply.push(args),
        getUnitCosts:()=>4000,getRepairCostModifier:()=>1,getRepairBonus:()=>0,
        canBeRepaired:()=>true,isStealthed:()=>true};
    const rules={getEnableDayToDayCoAbilities:()=>enabled,getGameRule:()=>null};
    const map={getUnits:()=>vec([unit]),getGameRules:()=>rules,getCurrentViewPlayer:()=>own,
        onMap:(x,y)=>x>=0&&y>=0&&x<5&&y<5,
        getTerrain(x,y){
            const n=neighbors.find(([dx,dy])=>2+dx===x&&2+dy===y);
            return {getUnit:()=>n?{getUnitID:()=>n[3]||"SC_OVERLORD",getOwner:()=>owners[n[2]||"own"]}:null};
        }};
    function start(){
        if(kerrigan)c.CO_SC_KERRIGAN.startOfTurn(co,map);
        if(building)c.BUILDING.startOfTurn(building,map);
    }
    const mp=()=>c.CO_SC_KERRIGAN.getMovementpointModifier(co,unit,2,2,map);
    return {start,mp,neighbors,supply,state,buildingVars,values:()=>[hp,funds],snapshot:()=>JSON.stringify([hp,funds,state.data,supply])};
}

test("Malignant Creep snapshots four cardinal tiles and accepts allies, never diagonals, enemies or Overseers",()=>{
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
        const p=creep({neighbors:[[dx,dy]]});
        p.start();
        assert.equal(p.mp(),dx*dy===0?1:0);
        assert.deepEqual(p.values(),[4,0]);
    }
    for(const [owner,id,expected] of [["enemy","SC_OVERLORD",0],["own","SC_OVERSEER",0],["ally","SC_OVERLORD",1]]){
        const p=creep({neighbors:[[1,0,owner,id]]});
        p.start();assert.equal(p.mp(),expected);
    }
    for(const opts of [{air:true},{stationary:true},{enabled:false}]){
        const p=creep({...opts,neighbors:[[1,0]]});
        p.start();assert.equal(p.mp(),0);
    }
});
test("property and multiple generators give one bonus, fixed until the next start",()=>{
    const p=creep({neighbors:[[0,1],[1,0]],property:"own"});
    p.start();assert.equal(p.mp(),1);
    const q=creep();
    q.start();q.neighbors.push([1,0],[0,1]);assert.equal(q.mp(),0);
    q.start();assert.equal(q.mp(),1);
    q.neighbors.length=0;assert.equal(q.mp(),1);
    q.start();assert.equal(q.mp(),0);
});
test("free repair preserves fractional health and resupply, including zero funds, cap and air units",()=>{
    for(const [hp,funds,air] of [[4,0,false],[3.5,3500,false],[8,4000,false],[10,0,false],[6,0,true]]){
        const p=creep({property:"own",hp,funds,air});
        p.start();
        assert.deepEqual(p.values(),[Math.min(10,hp+3),funds]);
        assert.deepEqual(p.supply,[[true,1,1,1]]);
        assert.equal(p.mp(),air?0:1);
    }
    const allied=creep({property:"ally"}),enemy=creep({property:"enemy"});
    allied.start();enemy.start();
    assert.deepEqual(allied.values(),[7,0]);assert.equal(allied.mp(),1);
    assert.deepEqual(enemy.values(),[4,0]);assert.equal(enemy.mp(),0);
});
test("other COs retain native paid repair, disabled powers and contamination retain their restrictions",()=>{
    for(const flags of [{kerrigan:false},{enabled:false}]){
        const p=creep({...flags,property:"own",funds:2000});
        p.start();assert.deepEqual(p.values(),[6,1200]);assert.deepEqual(p.supply,[[true,1,1,1]]);
    }
    const p=creep({property:"own",funds:2000});
    p.buildingVars.createVariable("sc_contaminated_owner").writeDataInt32(1);
    p.start();assert.deepEqual(p.values(),[4,2000]);assert.deepEqual(p.supply,[[true,1,1,1]]);
});
test("independent peers replay the same turn, retain saved creep and clear it on the following turn",()=>{
    function run(){
        const p=creep({neighbors:[[1,0]]});
        p.start();
        const saved=JSON.parse(p.snapshot());
        const loaded=creep({hp:saved[0],funds:saved[1]});
        Object.assign(loaded.state.data,saved[2]);
        assert.equal(loaded.mp(),1);
        const a=combat("MARAUDER",1);
        a.shoot();
        loaded.start();
        assert.equal(loaded.mp(),0);
        return [saved,loaded.snapshot(),a.cells[1].hp,a.unit.Ammo1];
    }
    assert.deepEqual(run(),run());
});
