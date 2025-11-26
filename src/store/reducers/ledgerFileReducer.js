// import { ledgerFile } from "data/recordsData";
import C from "../constants";
const recordsDataReducer = (state = [], action) => {
  switch (action.type) {
    case C.SET_RECORDS:
      return action.payload;
    case "ADD_RECORDS":
      let records = [...state];
      for (var i = 0; i < action.payload.length; i++) {
        records.push(action.payload[i]);
      }
      return records;
    case "UPDATE_RECORDS":
      return state.map((record) => {
        let updatedRecord = record;
        for (let i = 0; i < action.payload.length; i++) {
          if (action.payload[i].id === record.id) {
            updatedRecord = action.payload[i];
            break;
          }
        }
        return updatedRecord;
      });
    case "DELETE_RECORDS":
      return state.filter((record) => {
        let included = false;
        for (let i = 0; i < action.payload.length; i++) {
          if (action.payload[i] === record.id) {
            included = true;
          }
        }
        if (included) {
          return null;
        } else {
          return record;
        }
      });
    case "UPDATE_COLLAPSE":
      return state.map((record) => {
        let included = false;
        for (let i = 0; i < action.payload.selectedRecords.length; i++) {
          if (action.payload.selectedRecords[i].id === record.id) {
            included = true;
          }
        }
        if (included) {
          return { ...record, collapseIn: action.payload.collapseIn };
        } else {
          return record;
        }
      });
    default:
      return state;
  }
};
export default recordsDataReducer;
