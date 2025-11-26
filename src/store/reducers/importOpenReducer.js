const importOpenReducer = (state = false, action) => {
  switch (action.type) {
    case "SET_IMPORT_OPEN":
      return action.payload;
    default:
      return state;
  }
};

export default importOpenReducer;
