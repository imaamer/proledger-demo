import C from "../constants";
const errorReducer = (state = [], action) => {
  switch (action.type) {
    case C.ADD_ERROR:
      return [action.payload, ...state];
    case C.REMOVE_ERROR:
      return state.map((error, index) => index !== action.payload);
    case C.REMOVE_ALL_ERROR:
      return [];
    default:
      return state;
  }
};
export default errorReducer;
