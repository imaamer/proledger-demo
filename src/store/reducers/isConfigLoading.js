import C from "../constants";
const isConfigLoading = (state = false, action) => {
  switch (action.type) {
    case C.SET_CONFIG_LOADING:
      return action.payload;
    default:
      return state;
  }
};
export default isConfigLoading;
