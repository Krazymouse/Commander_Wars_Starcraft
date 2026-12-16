# StarCraft Wars v1.1.14 — Logistics and CO power balance

## Economy and damage

| Change | Before | After |
| --- | ---: | ---: |
| Overlord | 4,000 | 2,000 |
| Ventral Sacs | 8,000 | 3,000 |
| Dragoon base movement | 4 | 3 |
| Kerrigan normal power | 4 stars | 2 stars |
| Kerrigan super power (total) | 6 stars | 5 stars |

Dragoon's outgoing damage against every ordinary target is multiplied by 0.75 and rounded to the nearest multiple of 5, with ties rounded up. Force Field damage remains 500. The complete [v1.1.14 matrix](StarCraft_Wars_Damage_Matrix_v1.1.14.csv) changes only the 48 ordinary Dragoon entries. The Dragoon's cost, vision, range, Singularity Charge and incoming damage from other attackers remain unchanged.

## CO power charge

Raynor, Artanis and Kerrigan gain 2.5 times native combat charge in every gain mode. With the standard money mode and no additional modifiers, 10,000 funds of damage dealt charges 1.25 stars; 10,000 received charges 2.5 stars. Existing recharge scaling after repeated powers, zone rules and other native modifiers remain. Raynor's 3/4 and Artanis's 6/8 total thresholds stay unchanged. Lucky Cowboy is unchanged.

## Warp Prism

- Transport Mode: move and select Phase Mode; this spends the Prism's action. Its existing cargo, identity, HP, fuel, aircraft classification, cost and vision are retained.
- Phase Mode: zero movement, regular cargo capacity (two ground units), Load and Unload still work; Unload spends the Prism's action.
- Select Warp In on a subsequent turn, choose one of the eight normally purchasable Protoss ground units enabled by the map's build list, and choose a vacant passable orthogonally adjacent tile. Pay the full normal purchase cost. Native unit limit and production/research hooks apply; both newly purchased unit and Prism are spent. No research is required.
- Select Transport Mode to switch back; the Prism is spent and can move next turn. Mode persists in saved unit variables. Existing artwork is retained.

## Nydus

Move an eligible ground unit onto an owned Network or Worm and select Nydus Travel. Choose another owned Network/Worm and a vacant, passable adjacent tile. The passenger enters and immediately emerges using native cargo handling, spending only the passenger's action. Both structures retain their previous readiness, even when already spent. Repeat with any number of eligible units while legal landing spaces remain. Ordinary Load and Nydus Unload remain available for stored cargo; unloading no longer spends the source. The one-slot storage capacity, Network's 200-energy Worm creation action, and lack of passive energy regeneration are unchanged.

## Validation

66 script tests passed (including all 2,401 damage entries and four new logistics regressions). Two asset-dependent cases could not run because the source snapshot did not contain the audio and energy icon binaries; the artwork suite and native game client were not run. The native Kerrigan audit was updated for the new costs and free unload readiness; multiplayer/client input and save/reload of Phase Mode still need live playtesting.
