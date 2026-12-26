// Prefix with SC_AUDIT paths and a canonical matrix as described in the release notes.
var built = false,
    menu1,
    step = 0,
    after,
    deadline,
    initial,
    spent,
    money;
function log21(s) {
    GameConsole.print("SC21 " + s, 2);
}
function ok21(s, valid) {
    if (!valid) {
        throw Error(s);
    }
    log21("PASS " + s);
}
function board() {
    return menu1.getMap();
}
function at(x, y) {
    return board().getTerrain(x, y).getUnit();
}
function player() {
    return board().getPlayer(0);
}
function input() {
    return board().getCurrentPlayer().getBaseGameInput();
}
function click(x, y) {
    input().cursorMoved(x, y);
    input().leftClick(x, y);
}
function order(id, x, y, to, target, end) {
    var unit = at(x, y);
    click(x, y);
    click(to ? to[0] : x, to ? to[1] : y);
    if ((Global[unit.getUnitID()].abilities || []).indexOf(id) >= 0) {
        input().menuItemSelected("ACTION_SC_ABILITIES", 0);
    }
    input().menuItemSelected(id, 0);
    if (target) {
        click(target[0], target[1]);
    }
    if (end) {
        click(end[0], end[1]);
    }
}
function assertMatrix() {
    var total = 0;
    SC_AUDIT.matrix.forEach(function (row) {
        var w = Global["WEAPON_" + row[0]];
        SC_AUDIT.matrix.forEach(function (def, i) {
            var target = {
                getUnitDamageID: function () {
                    return def[0];
                }
            };
            var val = w ? w.getBaseDamage(target) : -1;
            if (row[0] === "SC_GOLIATH" && val < 0) {
                val = WEAPON_SC_GOLIATH_MISSILES.getBaseDamage(target);
            }
            if (val !== row[i + 1]) {
                throw Error(row[0] + " vs " + def[0] + " " + val + " expected " + row[i + 1]);
            }
            total++;
        });
    });
    ok21(
        "2401 damage values plus Meteor",
        total === 2401 && WEAPON_SC_ARCHON.getEnviromentDamage("METEOR") === 65
    );
}
function state21() {
    var n = at(0, 0),
        w = at(7, 5) || at(7, 3);
    return JSON.stringify([
        SC_getEnergy(n),
        n.getHasMoved(),
        n.getLoadedUnitCount(),
        w && w.getHasMoved(),
        [
            [1, 0],
            [0, 1],
            [2, 0],
            [0, 2],
            [6, 5],
            [8, 5],
            [7, 6],
            [7, 4],
            [9, 5],
            [6, 3],
            [8, 3],
            [7, 2],
            [0, 3],
            [1, 1],
            [2, 1],
            [2, 2]
        ].map(function (p) {
            var u = at(p[0], p[1]);
            return u ? [u.getUnitID(), u.getHasMoved()] : null;
        }),
        player().getFunds()
    ]);
}
function stub(u) {
    return {
        getTargetUnit: function () {
            return u;
        },
        getTarget: function () {
            return u.getPosition();
        },
        getActionTarget: function () {
            return u.getPosition();
        },
        getInputStep: function () {
            return 0;
        }
    };
}
function loaded(u) {
    return u.getLoadedUnitCount() === 1;
}
function moved(x, y) {
    return at(x, y) && at(x, y).getHasMoved();
}
function unload(x, y, a, b) {
    order("ACTION_SC_NYDUS_UNLOAD", x, y, null, a, b);
}
var steps21 = [
    function () {
        assertMatrix();
        var co = player().getCO(0);
        SC_setEnergy(at(16, 10), 25);
        CO_SC_KERRIGAN.activateSuperpower(co, GameEnums.PowerMode_Superpower, board());
        ok21("Wave without an owned Network", !at(0, 0) && SC_getEnergy(at(16, 10)) === 25);
        board().spawnUnit(0, 0, "SC_NYDUS_NETWORK", player(), 0, true);
        at(0, 0).setHasMoved(false);
    },
    function () {
        board().centerMap(3, 3);
        order("ACTION_LOAD", 0, 2, [0, 0]);
    },
    function () {
        var n = at(0, 0);
        ok21("load into a ready Network", loaded(n) && !n.getHasMoved() && SC_getEnergy(n) === 200);
        ok21("both corner exits blocked", !ACTION_SC_NYDUS_UNLOAD.canBePerformed(stub(n), board()) && loaded(n));
        order("ACTION_WAIT", 1, 0, [2, 0]);
    },
    function () {
        ok21("local exit exists without Worm", ACTION_SC_NYDUS_UNLOAD.canBePerformed(stub(at(0, 0)), board()));
        unload(0, 0, [0, 0], [1, 0]);
    },
    function () {
        ok21("corner local unload without Worm", moved(1, 0) && !loaded(at(0, 0)) && !moved(0, 0));
        order("ACTION_SC_SPAWN_NYDUS_WORM", 0, 0, null, [7, 5]);
    },
    function () {
        ok21("Worm spawned for 200 energy and action", at(7, 5) && moved(0, 0) && SC_getEnergy(at(0, 0)) === 0);
        spent = moved(7, 5);
        order("ACTION_LOAD", 0, 1, [0, 0]);
    },
    function () {
        var n = at(0, 0);
        ok21(
            "spent Network accepts cargo and offers unload",
            loaded(n) && moved(0, 0) && ACTION_SC_ABILITIES.canBePerformed(stub(n), board())
        );
        initial = state21();
        menu1.saveMap(SC_AUDIT.saveName);
    },
    function () {
        if (settings.getLastSaveGame() !== SC_AUDIT.saveName) {
            step--;
            return;
        }
        menu1.loadSaveGame(SC_AUDIT.saveName);
        return false;
    },
    function () {
        ok21("save reload retains cargo, energy and readiness", initial === state21());
        unload(0, 0, [0, 0], [0, 1]);
    },
    function () {
        ok21(
            "spent Network local unload",
            moved(0, 1) && moved(0, 0) && !loaded(at(0, 0)) && SC_getEnergy(at(0, 0)) === 0
        );
        order("ACTION_LOAD", 1, 1, [0, 0]);
    },
    function () {
        ok21("repeat entry", loaded(at(0, 0)));
        unload(0, 0, [7, 5], [6, 5]);
    },
    function () {
        ok21("Network to Worm after spawn", moved(6, 5) && moved(0, 0) && moved(7, 5) === spent);
        order("ACTION_SC_NYDUS_TRAVEL", 2, 1, [0, 0], [7, 5], [8, 5]);
    },
    function () {
        ok21("instant travel one", moved(8, 5) && !loaded(at(0, 0)));
        order("ACTION_SC_NYDUS_TRAVEL", 0, 3, [0, 0], [7, 5], [7, 6]);
    },
    function () {
        ok21(
            "instant travel two",
            moved(7, 6) && moved(0, 0) && moved(7, 5) === spent && SC_getEnergy(at(0, 0)) === 0
        );
        order("ACTION_LOAD", 7, 4, [7, 5]);
    },
    function () {
        ok21("Worm holds cargo", loaded(at(7, 5)));
        unload(7, 5, [7, 5], [7, 4]);
    },
    function () {
        ok21("Worm local unload", moved(7, 4) && moved(7, 5) === spent);
        var n = at(0, 0);
        CO_SC_KERRIGAN.activateSuperpower(player().getCO(0), GameEnums.PowerMode_Superpower, board());
        ok21(
            "Wave restores only own Network energy, no refresh",
            SC_getEnergy(n) === 200 &&
                SC_getEnergy(at(16, 10)) === 25 &&
                moved(0, 0) &&
                moved(7, 5) === spent &&
                !ACTION_SC_SPAWN_NYDUS_WORM.canBePerformed(stub(n), board())
        );
    }
];
[
    ["BANELING", "Morph Baneling (1,500)", 1500],
    ["OVERSEER", "Morph Overseer (3,000)", 3000],
    ["RAVAGER", "Morph Ravager (5,000)", 5000],
    ["LURKER", "Morph Lurker (7,000)", 7000],
    ["BROOD_LORD", "Morph Brood Lord (8,000)", 8000]
].forEach(function (row, i) {
    steps21.push(
        function () {
            var id = "ACTION_SC_MORPH_" + row[0];
            ok21(row[1], Global[id].getActionText() === row[1] && Global[id].getName() === row[1]);
            money = player().getFunds();
            order(id, 3 + i, 11);
        },
        function () {
            ok21(
                "cost and action " + row[0],
                player().getFunds() === money - row[2] &&
                    moved(3 + i, 11) &&
                    at(3 + i, 11).getUnitID() === "SC_" + (i === 3 ? "LURKER_UNBURROWED" : row[0])
            );
        }
    );
});
function tick21() {
    try {
        if (Date.now() > deadline) {
            throw Error("timeout");
        }
        if (Date.now() > after && input().inputAllowed()) {
            log21("STEP " + step + " " + (step ? state21() : ""));
            if (steps21[step++]() === false) {
                return;
            }
            if (step === steps21.length) {
                log21("DONE");
                return;
            }
            after = Date.now() + 650;
        }
        GameConsole.sigExecuteCommand("tick21()");
    } catch (e) {
        log21("ERROR " + e + " " + e.stack);
    }
}
var Init = {
    main: function (menu) {
        if (!built) {
            menu.enterEditor();
        } else {
            menu.enterSingleplayer([".map"]);
        }
    },
    mapEditorMenu: function (menu) {
        var m = menu.getMap(),
            p = m.getPlayer(0),
            q = m.getPlayer(1);
        [
            [1, 2, p],
            [17, 2, q]
        ].forEach(function (a) {
            m.replaceBuilding("HQ", a[0], a[1]);
            m.getTerrain(a[0], a[1]).getBuilding().setOwner(a[2]);
        });
        [
            ["ZERGLING", 1, 0],
            ["ZERGLING", 0, 1],
            ["ZERGLING", 0, 2],
            ["ZERGLING", 1, 1],
            ["ZERGLING", 2, 1],
            ["ZERGLING", 0, 3],
            ["ZERGLING", 7, 4],
            ["ZERGLING", 3, 11],
            ["OVERLORD", 4, 11],
            ["ROACH", 5, 11],
            ["HYDRALISK", 6, 11],
            ["CORRUPTOR", 7, 11],
            ["NYDUS_NETWORK", 16, 10, q],
            ["MARINE", 17, 10, q]
        ].forEach(function (a) {
            m.spawnUnit(a[1], a[2], "SC_" + a[0], a[3] || p, 0, true);
        });
        m.optimizePlayers();
        menu.saveMap(SC_AUDIT.mapDirectory + SC_AUDIT.mapName);
        built = true;
        menu.exitEditor();
    },
    mapsSelection: function (menu) {
        menu.selectMap(SC_AUDIT.mapDirectory, SC_AUDIT.mapName);
        menu.buttonNext();
        menu.buttonNext();
        var sel = menu.getPlayerSelection();
        sel.selectPlayerAi(0, 0);
        sel.selectPlayerAi(1, 0);
        sel.playerCO1Changed("CO_SC_KERRIGAN", 0);
        sel.playerCO1Changed("CO_SC_RAYNOR", 1);
        sel.getMap().getPlayer(0).setFunds(50000);
        menu.startGame();
    },
    gameMenu: function (menu) {
        menu1 = menu;
        GameConsole.setDeveloperMode(true);
        settings.setMovementAnimations(false);
        settings.setOverworldAnimations(false);
        settings.setBattleAnimationMode(GameEnums.BattleAnimationMode_None);
        settings.setAnimationSpeed(100);
        settings.setDialogAnimation(false);
        board().getGameRules().setFogMode(GameEnums.Fog_Off);
        deadline = Date.now() + 140000;
        after = Date.now() + 1900;
        GameConsole.sigExecuteCommand("tick21()");
    }
};
