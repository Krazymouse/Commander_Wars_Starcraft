var ACTION_SC_DETONATE = Object.create(ACTION_FIRE);
ACTION_SC_DETONATE.getActionText = ACTION_SC_DETONATE.getName = function() { return qsTr("Detonate"); };
ACTION_SC_DETONATE.getDescription = function() { return qsTr("Attack one ground unit or Meteor and sacrifice the Baneling. Neither unit can counterattack."); };
