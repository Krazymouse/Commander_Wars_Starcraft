// Append to meteor_v1118.js after setting SC_AUDIT for an existing CreepQA map. Use an isolated QA profile.
created18 = true;
var scenes =
  "REAVER RAVAGER FIREBAT GHOST VULTURE GOLIATH GOLIATH:1 VIKING_FIGHTER BANSHEE BATTLECRUISER ZEALOT ADEPT SENTRY DRAGOON IMMORTAL ARCHON PHOENIX SCOUT ARBITER TEMPEST ZERGLING BANELING ROACH QUEEN HYDRALISK LURKER_BURROWED BROODLING MUTALISK CORRUPTOR".split(
    " ",
  );
var idx = 0,
  finished = true,
  pos = 0;
function spawn19(id, p) {
  var m = board18();
  while (pos < m.getMapWidth() * m.getMapHeight()) {
    var n = pos++,
      x = n % m.getMapWidth(),
      y = Math.floor(n / m.getMapWidth());
    if (!at18(x, y) && tile18(x, y).getID() === "PLAINS" && !tile18(x, y).getBuilding()) {
      if ((idx === 4 && p === 1) || (idx === 5 && p === 0)) m.replaceTerrain("MOUNTAIN", x, y, false, true, false);
      m.spawnUnit(x, y, "SC_" + id, m.getPlayer(p), 0, true);
      if (at18(x, y)) return at18(x, y);
    }
  }
  throw new Error("No spawn position");
}
function play19() {
  try {
    if (Date.now() > end18) throw new Error("timeout " + idx);
    if (finished && Date.now() > next18 && !GameAnimationFactory.getAnimationCount()) {
      if (idx >= scenes.length) {
        log18("DONE " + idx);
        return;
      }
      var spec = scenes[idx++].split(":"),
        id = spec[0],
        w = +spec[1] || 0;
      var air = w || ["VIKING_FIGHTER", "PHOENIX", "CORRUPTOR", "SENTRY", "MUTALISK", "SCOUT"].indexOf(id) >= 0;
      var p = idx % 2;
      var a = spawn19(id, p),
        d = spawn19(air ? "VIKING_FIGHTER" : "MARINE", 1 - p);
      var counter = ["GOLIATH", "GHOST", "PHOENIX", "CORRUPTOR", "ZEALOT"].indexOf(id) >= 0 && !w;
      settings.setBattleAnimationSpeed(idx < 4 ? 1 : 51);
      log18(
        "BATTLE " + idx + " " + id + " " + a.getTerrain().getID() + " " + d.getTerrain().getID() + " " + counter,
      );
      finished = false;
      var scene = GameAnimationFactory.createBattleAnimation(
        board18(),
        a.getTerrain(),
        a,
        10,
        counter ? 7 : 10,
        w,
        d.getTerrain(),
        d,
        10,
        counter ? 6 : 0,
        counter ? 0 : -1,
        counter ? 30 : -1,
      );
      scene.setEndOfAnimationCall("ACTION_FIRE", "finishScene19");
    }
    GameConsole.sigExecuteCommand("play19()");
  } catch (e) {
    log18("ERROR " + e + " " + e.stack);
  }
}
Init.gameMenu = function (menu) {
  menu18 = menu;
  settings.setDialogAnimation(false);
  settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_All);
  GameConsole.setDeveloperMode(true);
  board18().getGameRules().setFogMode(GameEnums.Fog_Off);
  ACTION_FIRE.finishScene19 = function () {
    log18("COMPLETE " + idx);
    finished = true;
    next18 = Date.now() + 100;
  };
  scenes.forEach(function (entry) {
    if (entry.indexOf(":") >= 0) return;
    var name = entry.split(":")[0],
      obj = eval("BATTLEANIMATION_SC_" + name);
    ["Fire", "Impact", "Dying"].forEach(function (action) {
      var method = "load" + action + "Animation",
        native = obj[method];
      obj[method] = function () {
        var val = native.apply(this, arguments);
        log18("CALL " + name + " " + action + " " + Date.now());
        return val;
      };
    });
  });
  next18 = Date.now() + 1600;
  end18 = Date.now() + 480000;
  GameConsole.sigExecuteCommand("play19()");
};
