const filterIndex = (state = 0, action) => {
  switch (action.type) {
    case "SET_FILTER_INDEX":
      return action.payload;
    default:
      return state;
  }
};
export default filterIndex;
