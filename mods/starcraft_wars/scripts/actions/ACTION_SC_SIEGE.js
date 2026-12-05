var ACTION_SC_SIEGE = SC_createTransformAction({
    name: qsTr("Siege"),
    description: qsTr("Deploy in Siege form and end the action."),
    icon: "wait",
    from: "SC_SIEGE_TANK_TANK",
    to: "SC_SIEGE_TANK_SIEGE"
});
