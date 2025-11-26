const tempFilters = (state = null, action) => {
  switch (action.type) {
    case "UPDATE":
      return action.payload;
    default:
      return state;
  }
};
export default tempFilters;
