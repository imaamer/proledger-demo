const initData = (state = {}, action) => {
  switch (action.type) {
    case "UPDATE_INIT_DATA":
      return action.payload;
    case "UPDATE_CLIENTS_DATA":
      return { ...state, clients: action.payload };
    default:
      return state;
  }
};
export default initData;
