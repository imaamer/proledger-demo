import { updateFileMetaData } from "./api";
import C from "../constants";
import { updateFilterProperties } from "processor/dataProcessor";
import { importDataStructure } from "data/importDataStructure";

export const setFileList = (fileList, activeFile) => (dispatch) => {
  if (activeFile) {
    // Set active file configuration
    activeFile = fixFileConfig(activeFile);
    dispatch({
      type: C.SET_LEDGER_FILE_CONFIG,
      payload: activeFile,
    });
  }
  dispatch({
    type: C.SET_FILE,
    payload: fileList,
  });
};

export const updateActiveMetaFile = (file, updatedFile) => (dispatch) => {
  file = fixFileConfig(file);
  dispatch({
    type: C.SET_LEDGER_FILE_CONFIG,
    payload: file,
  });
  /*  dispatch({
    type: "UPDATE_ACTIVE_FILE",
    payload: file.id,
  });
  dispatch({
    type: "LOG_FILE_LAST_UPDATE",
    payload: updatedFile,
  }); */
};

const fixFileConfig = (file) => {
  if (!file.hasOwnProperty("activeDashboard")) {
    file.activeDashboard = "Records";
  }
  if (!file.hasOwnProperty("dashboardViewby")) {
    file.dashboardViewby = "Deal date";
  }
  return file;
};

export const updateFile = (file) => (dispatch) => {
  dispatch({
    type: "UPDATE_FILE",
    payload: file,
  });
};

export const sortMetaFiles = () => {
  return {
    type: "SORT_FILES",
  };
};

export const toggleFavourite = (file) => (dispatch) => {
  dispatch({
    type: "TOGGLE_FAVOUTIE",
    payload: file.id,
  });
};

export const updateDeleteFile = (fileId) => (dispatch, getState) => {
  dispatch({
    type: "DELETE_FILE",
    payload: fileId,
  });
  if (getState().ledgerFileConfigReducer.file_id === fileId) {
    dispatch({
      type: C.SET_LEDGER_FILE_CONFIG,
      payload: null,
    });
    //dispatch();
  }
};

const getCurrentTime = () => {
  var today = new Date();
  var date = today.toDateString();
  var time =
    today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
  return date + " " + time;
};

export const logFileLastUpdate = (file) => (dispatch) => {
  let updatedFile = { ...file, lastUpdated: getCurrentTime() };
  updateFileMetaData(updatedFile)
    .then((response) => {
      dispatch({
        type: "LOG_FILE_LAST_UPDATE",
        payload: updatedFile,
      });
    })
    .catch((error) => dispatch(addError(error)));
};

export const updateFileMetaInStore = (file) => (dispatch) => {
  let updatedFile = { ...file, lastUpdated: getCurrentTime() };
  dispatch({
    type: "LOG_FILE_LAST_UPDATE",
    payload: updatedFile,
  });
};

export const updateNewFile = (newFile) => (dispatch) => {
  dispatch({
    type: "CREATE_FILE",
    payload: newFile,
  });
};

export const deleteRecords = (selectedRecords) => (dispatch) => {
  dispatch({
    type: "DELETE_RECORDS",
    payload: selectedRecords,
  });
};

export const setFileRecords = (records, setup, customer_id) => (dispatch) => {
  records = fixRecordsDate(records);
  setup = fixSetup(setup, customer_id, dispatch);
  records = fixRecords(records);
  dispatch({
    type: C.SET_RECORDS,
    payload: [],
  });
  dispatch({
    type: C.SET_RECORDS,
    payload: records,
  });
  dispatch({
    type: C.UPDATE_SETUP,
    payload: setup,
  });
  dispatch({
    type: "LOAD_TEMP_RECORDS",
    payload: [],
  });
  dispatch({
    type: "UPDATE_IMPORT_FIRST_LOAD",
    payload: true,
  });
};

const fixRecordsDate = (records) => {
  let newRecords = records.map((record) => {
    let _date = new Date(record.date);
    let fullYear = _date.getFullYear();
    if (fullYear < 100) {
      fullYear = 2000 + fullYear;
      _date.setFullYear(fullYear);
      record.date = _date.getTime();
    }
    return record;
  });
  return newRecords;
};

export const updateSetup = (newSetup) => (dispatch) => {
  //newSetup.filters = updateFilterProperties(newSetup.filters, newSetup);
  dispatch({
    type: C.UPDATE_SETUP,
    payload: newSetup,
  });
};

const fixRecords = (records) => {
  records = records.filter((record) => record.hasOwnProperty("subRecords"));
  records.map((record) => {
    if (!record.recordType) {
      record.recordType = "general";
      record.propertyDealDetails = {
        dealDate: null,
        dealCloseDate: null,
        payoutDate: null,
        dealStatus: "Outstanding", ///// Outstanding, Paid
        client1: { name: "", email: "", phone: "" },
        client2: { name: "", email: "", phone: "" },
        notes: "",
      };
    }
    return record;
  });
  return records;
};

const fixSetup = (setup, customer_id, dispatch) => {
  /////// fixing description
  const descriptions = setup.descriptionCollection;
  if (descriptions.length > 0) {
    if (!descriptions[0].hasOwnProperty("categoryTags")) {
      let newDescriptions = [];
      for (var i = 0; i < descriptions.length; i++) {
        newDescriptions.push({
          id: i.toString(),

          name: descriptions[i],
          categoryTags: [],
        });
      }
      setup.descriptionCollection = newDescriptions;
    }
  }

  ///// fixing financial month
  if (!setup.financialMonth) {
    setup.financialMonth = 0;
  }

  ////// fixing filters

  const defaultFilters = {
    accountValue: ["All"],
    classValue: ["All"],
    categoryValue: ["All"],
    dateComparatorValue: "All",
    transactionType: "All",
    rec: "All",
    selectedDate1: new Date(),
    selectedDate2: new Date(),
    searchByValue: "Description",
    searchByComparatorsValue: "Equals",
    searchValue: "",
    showBookmarks: false,
  };
  if (!setup.fileFilters) {
    setup.fileFilters = [
      {
        user: customer_id,
        filters: updateFilterProperties(defaultFilters, setup),
      },
    ];
  } else if (
    !setup.fileFilters.find((userFilter) => userFilter.user === customer_id)
  ) {
    setup.fileFilters.push({
      user: customer_id,
      filters: updateFilterProperties(defaultFilters, setup),
    });
  }
  const filterIndex = setup.fileFilters.findIndex(
    (fileFilter) => fileFilter.user === customer_id
  );

  dispatch({
    type: "SET_FILTER_INDEX",
    payload: filterIndex,
  });

  ///// fixing criteria
  if (!setup.criteriaStatements) {
    setup.criteriaStatements = [];
  }

  //// fixing imported data

  if (!setup.importProps) {
    setup.importProps = importDataStructure;
  }

  if (!setup.selectedDashboardYear) {
    setup.selectedDashboardYear = new Date().getFullYear();
  }

  return setup;
};

export const updateTempFilters = (filters) => (dispatch) => {
  dispatch({ type: "UPDATE", payload: filters });
};

export const addRecords = (records) => (dispatch) => {
  dispatch({
    type: "ADD_RECORDS",
    payload: records,
  });
};

export const updateRecords = (records) => (dispatch) => {
  dispatch({
    type: "UPDATE_RECORDS",
    payload: records,
  });
};

export const updateCollapse = (selectedRecords, collapseIn) => {
  return {
    type: "UPDATE_COLLAPSE",
    payload: { selectedRecords: selectedRecords, collapseIn: collapseIn },
  };
};

export const addNote = (note) => (dispatch) => {
  dispatch({
    type: "ADD_NOTE",
    payload: note,
  });
  dispatch({
    type: "UPDATE_ACTIVE_NOTE_ID",
    payload: note.id,
  });
};

export const addNotes = (notes) => (dispatch) => {
  dispatch({
    type: "ADD_NOTES",
    payload: notes,
  });
};

export const deleteNote = (noteId) => (dispatch) => {
  dispatch({
    type: "DELETE_NOTE",
    payload: noteId,
  });
};

export const updateNoteStatus = (status) => (dispatch) => {
  dispatch({
    type: "UPDATE_NOTE_STATUS",
    payload: status,
  });
};

export const updateNote = (note) => (dispatch) => {
  dispatch({
    type: "UPDATE_NOTE",
    payload: note,
  });
};

export const updateActiveNoteId = (activeNoteId) => (dispatch) => {
  dispatch({
    type: "UPDATE_ACTIVE_NOTE_ID",
    payload: activeNoteId,
  });
};

export const addMessage = (sender) => (dispatch) => {
  fetch("https://hplussport.com/api/products/order/price/sort/asc/qty/1")
    .then((data) => data.json())
    .then((result) => {
      dispatch({
        type: "ADD_MESSAGE",
        payload: {
          sender: sender,
          message: result[0].description,
        },
      });
    });
};

export const setUser = (user) => {
  return {
    type: C.SET_USER,
    payload: user,
  };
};

export const setUserLoading = () => {
  return {
    type: C.SET_USER_LOADING,
  };
};

export const setSetupLoding = (isLoading) => {
  return {
    type: C.SET_SETUP_LOADING,
    payload: isLoading,
  };
};

export const setConfigLoading = (isLoading) => {
  return {
    type: C.SET_CONFIG_LOADING,
    payload: isLoading,
  };
};

export const setRecordLoading = (isLoading) => {
  return {
    type: C.SET_RECORDS_LOADING,
    payload: isLoading,
  };
};

export const setFilesLoading = (isLoading) => {
  return {
    type: C.SET_FILES_LOADING,
    payload: isLoading,
  };
};

export const addError = (error) => {
  return {
    type: C.ADD_ERROR,
    payload: error,
  };
};

export const removeError = (index) => {
  return {
    type: C.REMOVE_ERROR,
    payload: index,
  };
};

export const removeAllError = () => {
  return {
    type: C.REMOVE_ALL_ERROR,
  };
};

export const updateCurrentRecords = (currentRecords) => {
  return {
    type: "UPDATE_CURRENT_RECORDS",
    payload: currentRecords,
  };
};

export const updateUserConfig = (userConfigObj) => {
  console.log("user config: ", userConfigObj);
  //userConfigObj.selectedThemeId = "0";
  if (!userConfigObj.hasOwnProperty("activeFileId")) {
    userConfigObj.activeFileId = "";
  }

  if (!userConfigObj.hasOwnProperty("workspace")) {
    userConfigObj.workspace = {
      workspaceId: "own",
      workspaceEmail: "",
      clientSubscriptionType: "expanded",
      clientSubscriptionStatus: "active",
    };
  }
  return {
    type: "UPDATE_USER_CONFIG",
    payload: userConfigObj,
  };
};

export const updateAppConfig = (appConfigObj) => {
  return {
    type: "UPDATE_APP_CONFIG",
    payload: appConfigObj,
  };
};

export const updateActivityTime = (time) => {
  return {
    type: "UPDATE_TIME",
    payload: time,
  };
};

export const setImportOpen = (open) => {
  return {
    type: "SET_IMPORT_OPEN",
    payload: open,
  };
};

export const setShowBilling = (show) => {
  return {
    type: "SET_BILLING_OPEN",
    payload: show,
  };
};

export const setAdminLoading = (loading) => {
  return {
    type: "SET_ADMIN_LOADING",
    payload: loading,
  };
};

export const showAdminAlert = (show, message = "", title = "") => {
  return {
    type: "SHOW_ADMIN_ALERT",
    payload: { show: show, message: message, title },
  };
};

export const setInitData = (_data) => {
  return {
    type: "UPDATE_INIT_DATA",
    payload: _data,
  };
};

export const updateClientsData = (clients) => {
  return {
    type: "UPDATE_CLIENTS_DATA",
    payload: clients,
  };
};

///////// functions for imported records

export const loadTempRecords = (records) => (dispatch) => {
  dispatch({
    type: "LOAD_TEMP_RECORDS",
    payload: records,
  });
};

export const addTempRecords = (records) => (dispatch) => {
  dispatch({
    type: "ADD_TEMP_RECORDS",
    payload: records,
  });
};

export const deleteTempRecords = (records) => (dispatch) => {
  dispatch({
    type: "DELETE_TEMP_RECORDS",
    payload: records,
  });
};

export const updateTempRecords = (records) => (dispatch) => {
  dispatch({
    type: "UPDATE_TEMP_RECORDS",
    payload: records,
  });
};

export const updateImportFirstLoad = (isFirstLoad) => (dispatch) => {
  dispatch({
    type: "UPDATE_IMPORT_FIRST_LOAD",
    payload: isFirstLoad,
  });
};

///// Collaborator functions

export const loadCollaborators = (collaborators) => (dispatch) => {
  dispatch({
    type: "LOAD_COLLABORATORS",
    payload: collaborators,
  });
};

export const addCollaborator = (collaborator) => (dispatch) => {
  dispatch({
    type: "ADD_COLLABORATOR",
    payload: collaborator,
  });
};

export const updateCollaboratorFile = (collab_id, files) => (dispatch) => {
  dispatch({
    type: "UPDATE_COLLABORATOR",
    payload: { collab_id: collab_id, files: files },
  });
};

export const deleteCollaborator = (id) => (dispatch) => {
  dispatch({
    type: "DELETE_COLLABORATOR",
    payload: id,
  });
};

///// Workspace functions

export const loadClients = (clients) => (dispatch) => {
  dispatch({
    type: "LOAD_CLIENTS",
    payload: clients,
  });
};

export const setActiveFilePermission = (editable) => (dispatch) => {
  dispatch({
    type: "SET_FILE_EDITABLE",
    payload: editable,
  });
};
