var MOVE_SC_STATIONARY = Object.create(MOVEMENTTABLE);

MOVE_SC_STATIONARY.getName = function() { return qsTr("Stationary"); };
MOVE_SC_STATIONARY.getMovementpoints = function() { return -1; };
