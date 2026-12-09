# StarCraft Wars v0.8.1 design addendum

The v0.8 design remains the baseline for the roster and combat. This addendum supersedes its Zealot price, commander passives, Raynor power order, Psionic Transfer behavior, and research scope. The approved 30 × 30 damage matrix is unchanged. [v0.8 design](StarCraft_Wars_GDD_v0.8.md) · [Damage matrix](StarCraft_Wars_Damage_Matrix_v0.8.csv)

## Zealot and Artanis

- Zealot costs 1,500 funds, has three base movement points, and retains its existing stats and damage.
- **Swift Retribution** is Artanis’s permanent passive. Every purchased unit starts ready to move, attack, capture, or use abilities as applicable. The same Factory or Airport may produce again as soon as its tile is vacant, with ordinary funds, occupancy, and unit limits.
- Artanis retains Orbital Strike at six stars and Shield Overcharge at eight total stars.

## Raynor

| Slot | Power | Cost | Effects |
| --- | --- | ---: | --- |
| CO Power | Orbital Command | 3 stars | Deploy a ready, full-health Marine on each empty Factory with an owner, including allied and enemy Factories, subject to the unit limit. Grant 1,000 funds per successful deployment. Reveal the map and stealth to Raynor until turn end. |
| Super CO Power | Stimpack | 4 total stars | Refresh owned deployed Marines, Firebats, and Marauders above 2 HP at a cost of 2 HP per unit. Active Stasis and cargo remain excluded. Double capture remains legal. |

Both powers retain existing standard combat modifiers.

## Psionic Transfer

After normal movement, an Adept may teleport one to three Manhattan spaces to an empty tile that infantry can traverse. Landing on a property that the Adept could legally capture automatically applies the stock capture action, including HP-based progress, ownership changes, and victory checks. The teleport and capture are one action. Eligible properties include neutral and enemy properties. Other legal landing tiles spend the action without capturing. There is no energy or funds cost.

## Research

An Artanis player may buy **Charge** once per match for 5,000 funds through an owned Harbour. It permanently adds one movement point to every current or future Zealot that player owns. It leaves their acted state untouched. Harbour ownership controls access to purchases. Completed research belongs to the player, persists across save/load and the loss of all Harbours, and is independent between allied, enemy, and mirror commanders.

Research is immediate. The menu shows the price, effect, and affordability or completion. Different upgrades can be bought during the same turn when available. Each purchase uses normal funds. Harbours retain stock income and capture behavior. Maps without Harbours provide no research access. Charge is the sole upgrade in this release.
