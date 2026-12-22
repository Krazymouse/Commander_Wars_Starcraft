# StarCraft Wars v1.1.18 design update

This revision covers all 49 unit forms. See the [balance table](BALANCE_v1.1.18.md) for exact values.

## Meteor targets

32 forms can attack Meteor terrain through the standard Fire or Detonate command. Use the existing weapon, ammo, move-and-fire limits and range checks. The native environmental calculation applies the attacker's effective HP and offensive bonuses. Meteors never return fire. Unsupported terrain and buildings receive the native invalid damage value of −1.

On destruction, Commander Wars restores the Meteor's base terrain and removes connected Plasma using the native terrain callback. Restored land becomes traversable according to its native movement costs. Disconnected Plasma remains. Banelings die after the attack animation even when the Meteor survives.

## Malignant Creep

At the start of Kerrigan’s turn, record whether each eligible mobile ground unit occupies a friendly property or is north, south, east or west of a friendly Overlord. Friendly includes allies. The saved value grants exactly one additional movement point regardless of overlap. Keep it through the turn, even if a source moves or morphs. Recompute on the next owner turn. Air units, stationary forms and diagonal neighbours receive no Overlord movement bonus. Overseers generate no creep.

With day-to-day abilities enabled, Kerrigan's units, including aircraft, gain up to 3 HP for free on friendly properties. Preserve fractional HP and stop at 10 HP. Standard paid property repairs are replaced. Native resupply eligibility, ammunition, fuel and material rules still apply. Contaminate continues to suppress healing. Overlord coverage alone grants no healing. Other commanders keep normal repair rules.

## Lurker presentation

The mobile form walks in four directions, cannot attack and may move before burrowing. Both transitions play on the map. Each battle shows one creature at every health level. The stationary form rests in soil and thrusts in place for 14 frames at 80 ms per frame. Both land and river attacks keep the same ground anchor, with no projectile or separate impact effect. Seismic Spines still extends range 1–2 to 1–3.

Movement uses the existing per-unit creep variable. Healing, terrain damage, ammo and destruction use the existing synchronized turn and combat state. No new save fields or network messages are required.
