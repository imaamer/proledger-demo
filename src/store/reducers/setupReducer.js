import { setupData } from "data/setupData";
import C from "../constants";
const setupFileReducer = (state = setupData, action) => {
  switch (action.type) {
    case C.UPDATE_SETUP:
      return action.payload;
    default:
      return state;
  }
};
export default setupFileReducer;
