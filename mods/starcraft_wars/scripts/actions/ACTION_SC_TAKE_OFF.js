var ACTION_SC_TAKE_OFF = SC_createTransformAction({
    name: qsTr("Take Off"),
    description: qsTr("End the action in Fighter form."),
    icon: "unhide",
    transition: "takeoff",
    from: "SC_VIKING_ASSAULT",
    to: "SC_VIKING_FIGHTER"
});
