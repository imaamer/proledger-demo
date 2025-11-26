const importFirstLoad = (state = true, action) => {
  switch (action.type) {
    case "UPDATE_IMPORT_FIRST_LOAD":
      return action.payload;
    default:
      return state;
  }
};
export default importFirstLoad;
