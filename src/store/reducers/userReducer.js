import C from "../constants";
const user = (state = { loading: true, data: null }, action) => {
  switch (action.type) {
    case C.SET_USER:
      return { loading: false, data: action.payload };
    case C.SET_USER_LOADING:
      return { ...state, loading: true };
    case C.REMOVE_USER:
      return { loading: false, data: null };
    default:
      return state;
  }
};
export default user;
