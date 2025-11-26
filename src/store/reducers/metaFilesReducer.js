// import { allFiles } from "data/metaData";
import C from "../constants";
const metaFileReducer = (state = [], action) => {
  switch (action.type) {
    case C.SET_FILE:
      return action.payload;
    case "UPDATE_ACTIVE_FILE":
      return state.map((file) => {
        if (file.id === action.payload) {
          return { ...file, active: true };
        } else {
          return { ...file, active: false };
        }
      });
    case "TOGGLE_FAVOUTIE":
      return state.map((file) => {
        if (file.id === action.payload) {
          return { ...file, favourite: !file.favourite };
        } else {
          return file;
        }
      });
    case "UPDATE_FILE":
      return state.map((file) => {
        if (file.id === action.payload.id) {
          return action.payload;
        } else {
          return file;
        }
      });
    case "SORT_FILES": {
      let s = [...state];
      return s.sort(
        (a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated)
      );
    }

    case "DELETE_FILE":
      return state.filter((file) => {
        if (file.id === action.payload) {
          return null;
        } else {
          return { file };
        }
      });
    case "LOG_FILE_LAST_UPDATE":
      return state.map((file) => {
        if (file.id === action.payload.id) {
          return action.payload;
        } else {
          return file;
        }
      });
    case "CREATE_FILE":
      return [action.payload, ...state];
    default:
      return state;
  }
};

export default metaFileReducer;
