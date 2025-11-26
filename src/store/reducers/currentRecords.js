const currentRecords = (state = [], action) => {
  switch (action.type) {
    case "UPDATE_CURRENT_RECORDS":
      return action.payload;
    default:
      return state;
  }
};

export default currentRecords;
