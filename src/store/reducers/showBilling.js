const showBillingReducer = (state = false, action) => {
  switch (action.type) {
    case "SET_BILLING_OPEN":
      return action.payload;
    default:
      return state;
  }
};

export default showBillingReducer;
