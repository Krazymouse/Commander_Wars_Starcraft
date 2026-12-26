function SC_zergMorph(from, to, name, cost)
{
    var script = Object.create(ACTION);
    var label = cost ? qsTr("%1 (%2)").replace("%1", name)
        .replace("%2", String(cost).replace(/\B(?=(\d{3})+(?!\d))/g, ",")) : name;
    script.getName = script.getActionText = function() { return label; };
    script.getDescription = function()
    {
        return cost ? qsTr("Morph for %1 funds. Spends the unit’s action.").replace("%1", cost) :
            qsTr("Change form and spend the unit’s action.");
    };
    script.getIcon = function() { return "wait"; };
    script.isFinalStep = function() { return true; };
    script.canBePerformed = function(action, map)
    {
        var unit = SC_actionUnit(action, map, from, false);
        if (!unit || unit.getLoadedUnitCount() || unit.getOwner().getFunds() < cost)
        {
            return false;
        }
        var point = action.getActionTarget();
        var terrain = map.getTerrain(point.x, point.y);
        var movement = Global[to].getMovementType(unit);
        return movement === "MOVE_SC_STATIONARY" ||
            Global[movement].getMovementpoints(terrain, unit, terrain, false, map) > 0;
    };
    script.perform = function(action, map)
    {
        var unit = SC_actionUnit(action, map, from, true);
        if (!unit || !script.canBePerformed(action, map)) { return; }
        var walking = SC_moveForAction(unit, action, map);
        var hp = unit.getHp();
        var capture = unit.getCapturePoints();
        unit.getOwner().addFunds(-cost);
        unit.transformUnit(to);
        unit.setCapturePoints(capture);
        unit.setHp(hp);
        unit.setHidden(to === "SC_LURKER_BURROWED");
        SC_refreshZergIcons(unit, map);
        unit.setHasMoved(true);
        if (from === "SC_LURKER_BURROWED" && to === "SC_LURKER_UNBURROWED") { SC_castArtwork(unit, map, walking, "lurkerEmerge", 16, 90); }
        if (from === "SC_LURKER_UNBURROWED" && to === "SC_LURKER_BURROWED") { SC_castArtwork(unit, map, walking, "lurkerDig", 16, 90); }
        if (from === "SC_OVERLORD" && to === "SC_OVERSEER")
        {
            SC_castArtwork(unit, map, walking, "overlordCocoon", 16, 100);
        }
    };
    return script;
}
