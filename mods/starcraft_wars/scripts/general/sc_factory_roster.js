function SC_getFactoryRoster(building, roster)
{
    var allowed = building.getBuildingID() === "FACTORY" ? roster : [];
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
