// Prefix with SC_LEGACY_SAVE (the v1.0 Kerrigan fixture save) and SC_MIGRATED_SAVE.
var legacyMenu, legacyPhase = 0, legacyDeadline = 0, legacySnapshot;

function legacyRead(map)
{
    function at(x, y) { return map.getTerrain(x, y).getUnit(); }
    var queen = at(5, 6), infestor = at(10, 10), network = at(1, 2), neural = at(7, 8);
    return [queen.getUnitID(), SC_getEnergy(queen), SC_getEnergy(infestor), SC_getEnergy(network),
        network.getLoadedUnit(0).getUnitID(), network.getLoadedUnit(0).getUniqueID(),
        neural.getOwner().getPlayerID(), SC_zergState(neural, SC_NEURAL),
        SC_isContaminated(map.getTerrain(10, 3).getBuilding()),
        [queen, infestor, network].every(function(unit)
        {
            return unit.getVariables().getVariable(SC_ENERGY) !== null &&
                unit.getVariables().getVariable(SC_LEGACY_ENERGY) === null;
        })];
}

function legacyWait()
{
    if (Date.now() > legacyDeadline) { throw new Error("SC11_LEGACY save timed out"); }
    if (settings.getLastSaveGame() === SC_MIGRATED_SAVE)
    {
        legacyPhase = 1;
        legacyMenu.loadSaveGame(SC_MIGRATED_SAVE);
    }
    else { GameConsole.sigExecuteCommand("legacyWait()"); }
}

var Init = {
    main: function(menu) { menu.loadGame(SC_LEGACY_SAVE); },
    gameMenu: function(menu)
    {
        legacyMenu = menu;
        var snapshot = legacyRead(menu.getMap());
        if (legacyPhase === 0)
        {
            if (snapshot[1] !== 50 || snapshot[2] !== 0 || snapshot[3] !== 0 || !snapshot[8] || !snapshot[9])
            {
                throw new Error("SC11_LEGACY incorrect initial conversion " + JSON.stringify(snapshot));
            }
            legacySnapshot = JSON.stringify(snapshot);
            GameConsole.print("SC11_LEGACY PASS loaded v1.0 " + legacySnapshot, 1);
            GameConsole.setDeveloperMode(true);
            legacyDeadline = Date.now() + 20000;
            menu.saveMap(SC_MIGRATED_SAVE, true);
            GameConsole.sigExecuteCommand("legacyWait()");
        }
        else
        {
            if (JSON.stringify(snapshot) !== legacySnapshot)
            {
                throw new Error("SC11_LEGACY migrated save changed " + JSON.stringify(snapshot));
            }
            GameConsole.print("SC11_LEGACY PASS resaved and reloaded " + JSON.stringify(snapshot), 1);
        }
    }
};
