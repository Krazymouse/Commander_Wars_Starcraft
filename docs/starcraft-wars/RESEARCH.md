# Harbour research

Select a vacant owned Harbour as Artanis to open Research. If Research is the only available building action, the official client opens the upgrade choices directly. Charge costs 5,000 funds and gives your Zealots +1 movement for the rest of the match. Completed and unaffordable choices are shown disabled. The official client's normal building selection gives a unit on the tile priority over the Harbour menu.

## Add an upgrade

Register an entry in `mods/starcraft_wars/scripts/general/sc_research.js` with a stable, namespaced ID, eligible commander ID, translated display name and effect, integer funds cost, and gameplay hook. Do not reuse or rename a shipped ID. The action uses the registry to validate cost and eligibility independently of the menu.

Eligible CO scripts expose `ACTION_SC_RESEARCH` through `getAdditionalBuildingActions(co, building, map)` on their owner’s Harbours. Explicit ownership checks matter because the official client asks the owner and enemy COs for building action modifiers.

Each purchase writes a serialized variable to the paying player under the upgrade ID. The native action sends the choice to Direct Host peers. Each peer validates current ownership, commander, funds, and completion before accepting it. Effective movement is computed in Artanis’s `getMovementpointModifier`, so existing, future, and spent Zealots use the same value without altering their stored base movement. If both commander slots hold the same commander, only the first matching slot contributes the research modifier.

Test disabled options, exact deductions, duplicate and forged inputs, mixed commanders, mirror matches, current and future units, loss or capture of the facility, save/load, and Direct Host state comparison. See the [development status](DEVELOPMENT_STATUS.md) for the native fixture.
