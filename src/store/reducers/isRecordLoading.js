import C from "../constants";
const isRecordLoading = (state = false, action) => {
  switch (action.type) {
    case C.SET_RECORDS_LOADING:
      return action.payload;
    default:
      return state;
  }
};
export default isRecordLoading;
