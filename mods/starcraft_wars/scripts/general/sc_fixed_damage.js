function SC_damageCross(map, center, damage)
{
    var offsets = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < offsets.length; ++i)
    {
        var x = center.x + offsets[i][0];
        var y = center.y + offsets[i][1];
        var unit = map.onMap(x, y) ? map.getTerrain(x, y).getUnit() : null;
        if (unit && !SC_isJumpingIn(unit) && !SC_blockHit(unit))
        {
            var hp = unit.getHp();
            if (hp > 1)
            {
                unit.setHp(Math.max(1, hp - damage));
            }
        }
    }
}
