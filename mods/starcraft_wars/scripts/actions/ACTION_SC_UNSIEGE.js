var ACTION_SC_UNSIEGE = SC_createTransformAction({
    name: qsTr("Un-Siege"),
    description: qsTr("Return to Tank form and end the action."),
    icon: "wait",
    tankPose: "unsiege",
    from: "SC_SIEGE_TANK_SIEGE",
    to: "SC_SIEGE_TANK_TANK",
    stationary: true
});
