var ACTION_SC_LAND = SC_createTransformAction({
    name: qsTr("Land"),
    description: qsTr("End the action on an eligible ground tile in Assault form."),
    icon: "dive",
    from: "SC_VIKING_FIGHTER",
    to: "SC_VIKING_ASSAULT",
    landing: true
});
