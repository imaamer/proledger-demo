const activityTime = (state = new Date().getTime(), action) => {
  switch (action.type) {
    case "UPDATE_TIME":
      return action.payload;
    default:
      return state;
  }
};
export default activityTime;
