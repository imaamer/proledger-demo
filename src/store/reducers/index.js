import metaFilesReducer from "./metaFilesReducer";
import setupReducer from "./setupReducer";
import importRecordReducer from "./importRecordReducer";
import importFirstLoad from "./importFirstLoad";
import ledgerFileReducer from "./ledgerFileReducer";
import ledgerFileConfigReducer from "./ledgerFileConfigReducer";
import isSetupLoading from "./isSetupLoading";
import isRecordLoading from "./isRecordLoading";
import isConfigLoading from "./isConfigLoading";
import isFilesLoading from "./isFilesLoading";
import errorReducer from "./errorReducer";
import currentRecords from "./currentRecords";
import userReducer from "./userReducer.js";
import appConfig from "./appConfig";
import userConfig from "./userConfig";
import notesReducer from "./notesReducer";
import tempFilters from "./tempFilters";
import activityTime from "./activityTime";
import importOpenReducer from "./importOpenReducer";
import showBilling from "./showBilling";
import adminLoading from "./adminLoading";
import adminAlert from "./adminAlert";
import initData from "./initData";
import collaborators from "./collaborators";
import clients from "./clients";
import activeFileEditable from "./activeFileEditable";
import filterIndex from "./filterIndex";

import { combineReducers } from "redux";

const allReducers = combineReducers({
  metaFiles: metaFilesReducer,
  setupDataReducer: setupReducer,
  importRecordReducer,
  importFirstLoad,
  ledgerFileReducer: ledgerFileReducer,
  ledgerFileConfigReducer: ledgerFileConfigReducer,
  user: userReducer,
  isSetupLoading,
  isRecordLoading,
  isConfigLoading,
  isFilesLoading,
  error: errorReducer,
  currentRecords,
  appConfig,
  userConfig,
  notesReducer,
  tempFilters,
  activityTime,
  importOpenReducer,
  showBilling,
  adminLoading,
  adminAlert,
  initData,
  collaborators,
  clients,
  activeFileEditable,
  filterIndex,
});

export default allReducers;
