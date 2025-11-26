const showMainAlert = (state = false, action) => {
  switch (action.type) {
    case "SET_MAIN_ALERT_OPEN":
      return action.payload;
    default:
      return state;
  }
};

export default showBillingReducer;
