// import { ledgerFile } from "data/recordsData";
import C from "../constants";
const ledgerConfig = (state = null, action) => {
  switch (action.type) {
    case C.SET_LEDGER_FILE_CONFIG:
      return action.payload;
    default:
      return state;
  }
};

export default ledgerConfig;
