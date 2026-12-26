// Orbital strikes retain their 1 HP floor. Storm supplies a destruction callback.
function SC_damageCross(map, center, damage, onLethal)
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
            if (onLethal)
            {
                unit.setHp(Math.max(0, hp - damage));
                if (unit.getHp() <= 0) { onLethal(unit); }
            }
            else if (hp > 1)
            {
                unit.setHp(Math.max(1, hp - damage));
            }
        }
    }
}
