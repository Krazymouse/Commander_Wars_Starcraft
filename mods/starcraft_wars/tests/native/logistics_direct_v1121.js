// Append to the official-client fixture, with isHost true on the first peer.
Init.main = function (menu) {
    GameConsole.setDeveloperMode(true);
    menu.enterMultiplayer();
};
Init.lobbyMenu = function (menu) {
    log21("LOBBY");
    if (isHost) menu.hostLocal();
    else menu.join("127.0.0.1", "");
};
Init.mapsSelection = function (menu) {
    if (!isHost) {
        log21("GUEST WAIT");
        return;
    }
    menu.selectMap(SC_AUDIT.mapDirectory, SC_AUDIT.mapName);
    menu.buttonNext();
    menu.buttonNext();
    menu.getPlayerSelection().playerCO1Changed("CO_SC_KERRIGAN", 0);
    log21("HOST READY");
};
Init.gameMenu = function (menu) {
    menu1 = menu;
    settings.setMovementAnimations(false);
    settings.setOverworldAnimations(false);
    settings.setAnimationSpeed(100);
    settings.setDialogAnimation(false);
    settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
    player().setFunds(50000);
    player().getCO(0).setPowerFilled(5);
    board().spawnUnit(0, 0, "SC_NYDUS_NETWORK", player(), 0, true);
    at(0, 0).setHasMoved(false);
    SC_setEnergy(at(16, 10), 25);
    log21("START " + state21());
    settings.setZoomModifier(1);
    board().centerMap(7, 6);
    [
        "ACTION_SC_SPAWN_NYDUS_WORM",
        "ACTION_LOAD",
        "ACTION_SC_NYDUS_UNLOAD",
        "ACTION_SC_NYDUS_TRAVEL",
        "ACTION_ACTIVATE_SUPERPOWER_CO_0",
        "ACTION_SC_MORPH_BANELING"
    ].forEach(function (id) {
        var action = Global[id],
            perform = action.perform;
        action.perform = function () {
            var result = perform.apply(this, arguments);
            log21(
                "SYNC " +
                    id +
                    " " +
                    state21() +
                    " " +
                    JSON.stringify([at(3, 11).getUnitID(), SC_getEnergy(at(16, 10)), at(17, 10).getHp()])
            );
            return result;
        };
    });
};
