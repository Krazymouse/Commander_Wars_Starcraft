function SC_loadCommanderMusic(co, commander, normalLoopMs, powerLoopMs)
{
    if (!CO.isActive(co)) { return; }

    var power = co.getPowerMode() !== GameEnums.PowerMode_Off;
    var track = commander + (power ? "_power" : "");
    audio.addMusic("resources/music/cos/starcraft_wars/" + track + ".ogg", power ? powerLoopMs : normalLoopMs);
}
