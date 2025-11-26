const clients = (state = [], action) => {
  switch (action.type) {
    case "LOAD_CLIENTS":
      return action.payload;
    default:
      return state;
  }
};
export default clients;
