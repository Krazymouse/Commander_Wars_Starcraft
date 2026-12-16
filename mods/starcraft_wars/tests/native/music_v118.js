// Prefix with SC_MUSIC_PROFILE, the absolute path of a disposable profile.
var musicMenu, musicStep = 0, musicNext = 0, musicDeadline = 0;
var musicSave = SC_MUSIC_PROFILE + "/savegames/music-active.sav";
var musicOrder = ["CO_SC_RAYNOR", "CO_SC_ARTANIS", "CO_SC_RAYNOR", "CO_SC_ARTANIS",
    "CO_SC_KERRIGAN", "CO_ANDY", "CO_SC_KERRIGAN", "CO_ANDY"];

function musicLog(event, detail)
{
    GameConsole.print("SC118 " + Date.now() + " " + event + " " + detail, 0);
}

var nativeMusic = SC_loadCommanderMusic;
SC_loadCommanderMusic = function(co, commander, normalLoopMs, powerLoopMs)
{
    var power = co.getPowerMode() !== GameEnums.PowerMode_Off;
    musicLog("TRACK", [co.getCoID(), co.getPowerMode(), commander + (power ? "_power" : "")].join(" "));
    nativeMusic(co, commander, normalLoopMs, powerLoopMs);
};
var vanillaMusic = CO_ANDY.loadCOMusic;
CO_ANDY.loadCOMusic = function(co, map)
{
    musicLog("VANILLA", [co.getCoID(), co.getPowerMode()].join(" "));
    vanillaMusic(co, map);
};

function musicTick()
{
    try
    {
        if (Date.now() > musicDeadline) { throw new Error("Timed out at step " + musicStep); }
        if (Date.now() >= musicNext)
        {
            var map = musicMenu.getMap(), player = map.getCurrentPlayer();
            var input = player.getBaseGameInput(), co = player.getCO(0), id = co.getCoID();
            var index = Math.floor(musicStep / 4), step = musicStep % 4;
            if (index >= musicOrder.length)
            {
                musicLog("DONE", "local powers, save/reload and turn changes");
                return;
            }
            var expected = musicOrder[index];
            if (id === expected && (input.inputAllowed() || step === 2))
            {
                var superpower = index === 2 || index === 3 || index === 6;
                var mode = superpower ? GameEnums.PowerMode_Superpower : GameEnums.PowerMode_Power;
                if (step === 0 && id === "CO_ANDY")
                {
                    ++musicStep;
                    ++musicStep;
                    musicNext = Date.now() + 2300;
                }
                else if (step === 0)
                {
                    if (co.getPowerMode() !== GameEnums.PowerMode_Off) { throw new Error("Power failed to expire " + id); }
                    musicLog("NORMAL", id);
                    co.setPowerFilled(co.getPowerStars() + (superpower ? co.getSuperpowerStars() : 0));
                    input.cursorMoved(0, 0);
                    input.leftClick(0, 0);
                    input.menuItemSelected(superpower ? "ACTION_ACTIVATE_SUPERPOWER_CO_0" : "ACTION_ACTIVATE_POWER_CO_0", 0);
                    ++musicStep;
                    musicNext = Date.now() + 3300;
                }
                else if (step === 1)
                {
                    if (co.getPowerMode() !== mode)
                    {
                        --musicStep;
                        musicNext = Date.now() + 1300;
                        GameConsole.sigExecuteCommand("musicTick()");
                        return;
                    }
                    musicLog("POWER", id + " " + mode);
                    musicSave = SC_MUSIC_PROFILE + "/savegames/music-active-" + index + ".sav";
                    musicMenu.saveMap(musicSave);
                    ++musicStep;
                    musicNext = Date.now() + 900;
                }
                else if (step === 2 && id !== "CO_ANDY")
                {
                    if (settings.getLastSaveGame() === musicSave)
                    {
                        ++musicStep;
                        musicMenu.loadSaveGame(musicSave);
                        return;
                    }
                }
                else
                {
                    if (id !== "CO_ANDY")
                    {
                        if (co.getPowerMode() !== mode) { throw new Error("Saved power mode changed " + id); }
                        musicLog("RELOAD", id + " " + mode);
                    }
                    if (index === 3)
                    {
                        map.getPlayer(0).setCO("CO_SC_KERRIGAN", 0);
                        map.getPlayer(1).setCO("CO_ANDY", 0);
                    }
                    ++musicStep;
                    input.nextTurn();
                    musicNext = Date.now() + 7500;
                    if (id === "CO_ANDY") { ++musicStep; }
                }
            }
        }
        GameConsole.sigExecuteCommand("musicTick()");
    }
    catch (error) { musicLog("FAIL", String(error) + " " + error.stack); }
}

var Init = {
    main: function(menu) { menu.enterSingleplayer([".map"]); },
    mapsSelection: function(menu)
    {
        menu.selectMap(SC_MUSIC_PROFILE + "/maps/2_player/", "PowersQA.map");
        menu.buttonNext();
        menu.buttonNext();
        var selection = menu.getPlayerSelection();
        selection.selectPlayerAi(0, 0);
        selection.selectPlayerAi(1, 0);
        selection.playerCO1Changed("CO_SC_RAYNOR", 0);
        selection.playerCO1Changed("CO_SC_ARTANIS", 1);
        menu.startGame();
    },
    gameMenu: function(menu)
    {
        musicMenu = menu;
        settings.setContinueCoMusic(true);
        GameConsole.setDeveloperMode(true);
        musicNext = Date.now() + 4200;
        musicDeadline = Date.now() + 45000;
        GameConsole.sigExecuteCommand("musicTick()");
    }
};
