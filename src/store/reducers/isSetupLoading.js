import C from "../constants";
const isSetupLoading = (state = false, action) => {
  switch (action.type) {
    case C.SET_SETUP_LOADING:
      return action.payload;
    default:
      return state;
  }
};
export default isSetupLoading;
