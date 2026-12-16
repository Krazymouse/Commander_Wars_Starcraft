var SC_COMMANDER_CATEGORY = "SCW";

(function()
{
    var getArmies = PLAYER.getArmies;
    var getArmyNames = PLAYER.getArmyNames;
    if (getArmies().indexOf(SC_COMMANDER_CATEGORY) !== -1) { return; }

    // Keep PLAYER.armies intact so the native default-army rotation is unchanged.
    PLAYER.getArmies = function() { return getArmies().concat(SC_COMMANDER_CATEGORY); };
    PLAYER.getArmyNames = function() { return getArmyNames().concat(qsTr("StarCraft Wars")); };
})();
