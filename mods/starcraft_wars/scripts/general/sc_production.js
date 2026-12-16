var SC_PROTOSS_GROUND_ROSTER = ["SC_ZEALOT", "SC_ADEPT", "SC_DRAGOON", "SC_SENTRY",
    "SC_HIGH_TEMPLAR", "SC_IMMORTAL", "SC_REAVER", "SC_ARCHON"];

function SC_getProductionChanges(building, rosters)
{
    var allowed = rosters[building.getBuildingID()] || [];
    var buildList = building.getOwner().getBuildList();
    var changes = allowed.slice();

    // Native production applies removals after all CO additions, then filters
    // against the player's enabled build list.
    for (var i = 0; i < buildList.length; ++i)
    {
        if (allowed.indexOf(buildList[i]) < 0)
        {
            changes.push("-" + buildList[i]);
        }
    }
    return changes;
}
