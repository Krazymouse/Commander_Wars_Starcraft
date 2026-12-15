function SC_visibleTo(unit, point)
{
    return unit.getOwner().getFieldVisibleType(point.x, point.y) === GameEnums.VisionType_Clear;
}

function SC_zergEnemy(caster, target, point)
{
    return target && caster.getOwner().isEnemy(target.getOwner()) && SC_isGroundOrAir(target) &&
        SC_visibleTo(caster, point) && !target.isStealthed(caster.getOwner()) && !SC_isJumpingIn(target);
}

function SC_emptyGround(unit, point, map)
{
    var terrain = map.getTerrain(point.x, point.y);
    return !terrain.getUnit() && !SC_isWaterOrMountain(terrain) &&
        MOVE_TIRE_B.getMovementpoints(terrain, unit, terrain, false, map) > 0;
}

function SC_abductTarget(target, point)
{
    target.moveUnitToField(point.x, point.y);
}
