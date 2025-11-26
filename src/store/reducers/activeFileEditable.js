const activeFileEditable = (state = true, action) => {
  switch (action.type) {
    case "SET_FILE_EDITABLE":
      return action.payload;
    default:
      return state;
  }
};

export default activeFileEditable;
