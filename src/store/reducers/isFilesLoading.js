import C from "../constants";
const isFilesLoading = (state = true, action) => {
  switch (action.type) {
    case C.SET_FILES_LOADING:
      return action.payload;
    default:
      return state;
  }
};
export default isFilesLoading;
