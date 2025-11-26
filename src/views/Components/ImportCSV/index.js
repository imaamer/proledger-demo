import React, { useState } from "react";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import IconButton from "@material-ui/core/IconButton";
import Button from "@material-ui/core/Button";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import Typography from "@material-ui/core/Typography";
import Stepper from "@material-ui/core/Stepper";
import Step from "@material-ui/core/Step";
import StepLabel from "@material-ui/core/StepLabel";
import Slide from "@material-ui/core/Slide";
import DialogContentText from "@material-ui/core/DialogContentText";
import Tooltip from "@material-ui/core/Tooltip";

import HeadingCheck from "views/Components/ImportCSV/HeadingCheck";
import ColumnMap from "views/Components/ImportCSV/ColumnMap";
import FixData from "views/Components/ImportCSV/FixData";
import Finalize from "views/Components/ImportCSV/Finalize";
import ReactPlayer from "react-player/youtube";

///// icons
import CloseIcon from "@material-ui/icons/Close";
import CloudUploadIcon from "@material-ui/icons/CloudUpload";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";

// store
import { useSelector, useDispatch } from "react-redux";
import {
  updateSetup,
  loadTempRecords,
  updateImportFirstLoad,
} from "store/actions";
import {
  updateSetupOnServer,
  getFileTempRecord,
  deleteRecordsOnServer,
} from "store/actions/api";
//// processor
import { cloneObject } from "processor/dataProcessor";
//// style sheets
import styles from "assets/jss/proledger/views/importCSVStyle.js";
const useStyles = makeStyles(styles);

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function ImportCSV(props) {
  const { handleImportCSVDialogClose } = props;

  const dispatch = useDispatch();
  let fileInput = React.createRef();

  const user = useSelector((state) => state.user.data);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const setupData = useSelector((state) => state.setupDataReducer);
  const importRecordReducer = useSelector((state) => state.importRecordReducer);
  const importFirstLoad = useSelector((state) => state.importFirstLoad);

  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarType, setSnackbarType] = useState("success");
  const [snackbarMessage, setSnackbarMessage] = useState("initialState");
  const [finalizedRecords, setFinalizedRecords] = useState([]);
  const [cleanupRecords, setCleanupRecords] = useState([]);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);

  const [tempRecordsUploading, setTempRecordsUploading] = useState(false);
  const [loader] = useState(require("assets/img/loader.gif"));
  const [directNavIndex, setDirectNavIndex] = useState(0);
  const [loadingFromServer, setLoadingFromServer] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [nextBtnTriggered, setNextBtnTriggered] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [warningMessage, setWarningMessage] = useState("");
  const [showWarningActions, setShowWarningActions] = useState(true);
  const steps = [
    "Upload CSV",
    "Identify Heading",
    "Map Columns",
    "Fix Data",
    "Finish",
  ];

  const alphabets = [
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "W",
    "X",
    "Y",
    "Z",
  ];

  const classes = useStyles();

  const handleDialogClose = () => {
    handleImportCSVDialogClose("");
  };

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  const handleFileChange = (event) => {
    var input = event.target;
    let file = input.files[0];
    if (file) {
      var reader = new FileReader();
      reader.onload = function () {
        var csvText = reader.result;
        var allRows = csvText.split(/\r?\n|\r/);
        var rows = [];
        for (var i = 0; i < allRows.length; i++) {
          var singleRow = allRows[i];
          var rowCells = singleRow.split(",");
          rows.push(rowCells);
        }
        prepareColumns(rows);
      };
      reader.readAsText(file);
    }
  };

  const prepareColumns = (csv) => {
    if (csv.length > 0) {
      var row1 = csv[0];
      var dataBoxes = [];
      for (var i = 0; i < row1.length; i++) {
        var dataBox = [];
        for (var j = 0; j < csv.length; j++) {
          var row;
          if (j === 0) {
            row = { rowTitle: alphabets[i], itemName: csv[j][i] };
          } else {
            row = { rowTitle: (j + 1).toString(), itemName: csv[j][i] };
          }
          dataBox.push(row);
          if (j === 3) break;
        }
        dataBoxes.push({ data: dataBox, matchedColumn: "" });
      }
      var setup = cloneObject(setupData);
      var listItem = { file_id: config.file_id, csv: csv };

      var _csvList = localStorage.getItem("proledger_csvList");
      var csvList = JSON.parse(_csvList);
      if (csvList === null) {
        csvList = [listItem];
      } else {
        const itemIndex = csvList.findIndex(
          (item) => item.file_id === config.file_id
        );
        if (itemIndex === -1) {
          csvList.push(listItem);
        } else {
          csvList[itemIndex] = listItem;
        }
      }
      var csvListString = JSON.stringify(csvList);
      localStorage.setItem("proledger_csvList", csvListString);
      setup.importProps.activeStep = 1;
      setup.importProps.dataColumns = dataBoxes;
      dispatch(updateSetup(setup));
      updateSetupOnServer(setup);
    }
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const openFileDialog = () => {
    if (user && user.subscription_status.status === "canceled") {
      displaySnackbar("error", "Your subscription is canceled.");
    } else {
      fileInput.current.click();
    }
  };

  const displaySnackbar = (type, message) => {
    setSnackbarType(type);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const goBack = () => {
    var setup = cloneObject(setupData);
    setNextBtnTriggered("");
    if (setup.importProps.activeStep === 1) {
      setup.importProps.activeStep = 0;
      removeCSV();
    } else if (setup.importProps.activeStep === 2) {
      setup.importProps.activeStep = 1;
    } else if (setup.importProps.activeStep === 3) {
      setDirectNavIndex(2);
      setWarningMessage(
        "By going back, you will lose all changes made in imported records. Are you sure you want to go back?"
      );
      setShowWarningActions(true);
      setShowWarning(true);
      //setup.importProps.activeStep = 2;
    } else if (setup.importProps.activeStep === 4) {
      setup.importProps.activeStep = 3;
    }
    dispatch(updateSetup(setup));
    updateSetupOnServer(setup);
  };

  const goNext = () => {
    if (nextBtnTriggered === "") setNextBtnTriggered(true);
    else setNextBtnTriggered(!nextBtnTriggered);
  };

  const displayPrompt = (message) => {
    setErrorMessage(message);
    setPromptOpen(true);
  };

  const closePrompt = () => {
    setPromptOpen(false);
  };

  const closeWarning = () => {
    setShowWarning(false);
  };

  const ackWarning = () => {
    setShowWarningActions(false);
    setWarningMessage("Please wait ...");
    if (importRecordReducer.length === 0) {
      dispatch(loadTempRecords([]));
      setShowWarning(false);
      navigateToStep(directNavIndex);
    } else {
      deleteRecordsOnServer(importRecordReducer)
        .then((response) => {
          dispatch(loadTempRecords([]));
          setShowWarning(false);
          navigateToStep(directNavIndex);
        })
        .catch((error) => {
          console.log(error.message);
          setWarningMessage("Something went wrong :(");
        });
    }
  };

  const handleImportOpen = (importedRecords) => {
    var setup = cloneObject(setupData);
    if (setupData.importProps.activeStep > 2) {
      /* if (importedRecords.length === 0) {
        setup.importProps.activeStep = 0;
      } else  */ if (
        setupData.importProps.activeStep === 4
      ) {
        setup.importProps.activeStep = 3;
      }
      dispatch(updateSetup(setup));
      updateSetupOnServer(setup);
    }
  };

  const loadDataFromServer = () => {
    setLoadingFromServer(true);
    getFileTempRecord(config.file_id)
      .then((response) => {
        dispatch(loadTempRecords(response.data.records));
        setLoadingFromServer(false);
        dispatch(updateImportFirstLoad(false));
        handleImportOpen(response.data.records);
      })
      .catch((error) => {});
    /*  */
  };

  const handleClickOnStep = (index) => {
    if (index < setupData.importProps.activeStep) {
      if (setupData.importProps.activeStep === 3) {
        setDirectNavIndex(index);
        setWarningMessage(
          "By going back, you will lose all changes made in imported records. Are you sure you want to go back?"
        );
        setShowWarningActions(true);
        setShowWarning(true);
      } else {
        navigateToStep(index);
      }
    }
  };

  const navigateToStep = (index) => {
    var setup = cloneObject(setupData);
    setup.importProps.activeStep = index;
    dispatch(updateSetup(setup));
    updateSetupOnServer(setup);
    if (index === 0) {
      removeCSV();
    }
  };

  const removeCSV = () => {
    var _csvList = localStorage.getItem("proledger_csvList");
    var csvList = JSON.parse(_csvList);
    if (csvList) {
      const itemIndex = csvList.findIndex(
        (item) => item.file_id === config.file_id
      );
      if (itemIndex !== -1) {
        csvList.splice(itemIndex, 1);
        var csvListString = JSON.stringify(csvList);
        localStorage.setItem("proledger_csvList", csvListString);
      }
    }
  };

  React.useEffect(() => {
    //localStorage.clear();

    var setup = cloneObject(setupData);
    setup.importProps.defaultHeadings = [
      "Date",
      "Class",
      "Category",
      "Description",
      "Total",
    ];
    if (config.taxType === "2 Tax") {
      setup.importProps.defaultHeadings.push("Tax 1");
      setup.importProps.defaultHeadings.push("Tax 2");
    } else if (config.taxType === "1 Tax") {
      setup.importProps.defaultHeadings.push("Tax 1");
    }
    dispatch(updateSetup(setup));
    updateSetupOnServer(setup);

    if (
      importFirstLoad &&
      (setup.importProps.activeStep === 3 || setup.importProps.activeStep === 4)
    ) {
      loadDataFromServer();
    } else {
      handleImportOpen(importRecordReducer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={handleSnackbarClose}
        style={{ zIndex: 3000 }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarType}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
      <Dialog
        fullScreen={matchesSM}
        maxWidth={false}
        open={true}
        onClose={handleDialogClose}
      >
        <DialogTitle>
          <div style={{ display: "flex" }}>
            <Typography
              style={{
                fontWeight: "bold",
                marginTop: "5px",
                fontSize: "20px",
              }}
            >
              Import CSV File
            </Typography>
            {!(matchesSM || loadingFromServer) && (
              <Stepper
                activeStep={setupData.importProps.activeStep}
                //nonLinear
                style={{
                  width: "800px",
                  padding: 0,
                  marginTop: "5px",
                  marginLeft: "90px",
                }}
              >
                {steps.map((label, index) => (
                  <Step key={label} onClick={() => handleClickOnStep(index)}>
                    <StepLabel
                      style={{
                        cursor:
                          index < setupData.importProps.activeStep
                            ? "pointer"
                            : "inherit",
                      }}
                    >
                      {label}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            )}
          </div>
          <div className={classes.headerBtns}>
            <Tooltip arrow title="How it works">
              <IconButton
                tabIndex={999}
                color="primary"
                onClick={() => setVideoDialogOpen(true)}
                //style={{ padding: 5, backgroundColor: "transparent" }}
              >
                <PlayCircleFilledIcon />
              </IconButton>
            </Tooltip>
            <IconButton
              onClick={handleDialogClose}
              aria-label="close"
              className={classes.closeButton}
              //style={{ padding: 5, backgroundColor: "transparent" }}
            >
              <CloseIcon color="primary" />
            </IconButton>
          </div>
        </DialogTitle>
        <DialogContent
          className={classes.dialogContent}
          style={{
            minWidth: matchesSM ? "300px" : matchesMD ? "800px" : "1200px",
            maxWidth: "1200px",
            minHeight: "650px",
            maxHeight: "650px",
            marginBottom: "30px",
            marginTop: "30px",
          }}
        >
          {loadingFromServer ? (
            <div
              id="loader"
              style={{
                width: "100%",
                minHeight: "500px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <img src={loader} style={{ marginTop: "30px" }} alt="loader" />
              <Typography
                style={{
                  marginTop: "20px",
                  fontSize: "20px",
                  textAlign: "center",
                }}
              >
                Please wait while we fetch records
              </Typography>
            </div>
          ) : (
            <div
              style={{
                marginLeft: "10px",
                marginRight: "10px",
                height: "600px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {setupData.importProps.activeStep === 0 && (
                <div
                  id="csv-load-tab"
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "100%",
                  }}
                >
                  {setupData.importProps.activeStep === 0 && (
                    <input
                      style={{
                        display: "hidden",
                        width: "0px",
                        height: "0px",
                        position: "absolute",
                      }}
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      ref={fileInput}
                    />
                  )}
                  <div
                    style={{
                      maxWidth: matchesMD ? "90%" : "60%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        //maxWidth: matchesMD ? "90%" : "60%",
                        //height: "140px",
                        border: "2px solid #0093d6",
                        borderStyle: "dashed",
                        display: "flex",
                        flexDirection: matchesSM ? "column" : "row",
                        padding: "20px",
                      }}
                    >
                      <div style={{ width: matchesSM ? "100%" : "inherit" }}>
                        <Button
                          variant="contained"
                          onClick={() => openFileDialog()}
                          color="primary"
                          disableElevation
                          fullWidth={matchesSM ? true : false}
                          startIcon={<CloudUploadIcon />}
                          style={{
                            marginRight: matchesSM ? "0px" : "30px",
                            marginBottom: matchesSM ? "30px" : "0px",
                            width: matchesSM ? "inherit" : "200px",
                            height: "50px",
                          }}
                        >
                          Choose CSV File
                        </Button>
                      </div>
                      <Typography
                        style={{
                          fontSize: 18,
                          marginTop: -5,
                        }}
                      >
                        Import entries from any .csv file to include in ledger.
                        In next step, you will map your columns with ledger data
                        points.
                      </Typography>
                    </div>
                    <Button
                      color="primary"
                      variant="outlined"
                      classes={{ root: classes.btnStyle }}
                      disableElevation
                      style={{ marginTop: "40px" }}
                      startIcon={<PlayCircleFilledIcon />}
                      onClick={() => setVideoDialogOpen(true)}
                    >
                      How it works
                    </Button>
                  </div>
                </div>
              )}
              {setupData.importProps.activeStep === 1 && (
                <div
                  id="heading-check-tab"
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    display: "flex",
                  }}
                >
                  <HeadingCheck displayPrompt={displayPrompt} />
                </div>
              )}
              {setupData.importProps.activeStep === 2 && (
                <div
                  id="map-column-tab"
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                  }}
                >
                  <ColumnMap
                    classes={classes}
                    displayPrompt={displayPrompt}
                    nextBtnTriggered={nextBtnTriggered}
                    setNextBtnTriggered={setNextBtnTriggered}
                    setTempRecordsUploading={setTempRecordsUploading}
                  />
                </div>
              )}
              {setupData.importProps.activeStep === 3 && (
                <div
                  id="fix-data-tab"
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                  }}
                >
                  <FixData
                    classes={classes}
                    displaySnackbar={displaySnackbar}
                    nextBtnTriggered={nextBtnTriggered}
                    setNextBtnTriggered={setNextBtnTriggered}
                    displayPrompt={displayPrompt}
                    setFinalizedRecords={setFinalizedRecords}
                    setCleanupRecords={setCleanupRecords}
                  ></FixData>
                </div>
              )}
              {setupData.importProps.activeStep === 4 && (
                <div
                  id="fix-data-tab"
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                  }}
                >
                  <Finalize
                    nextBtnTriggered={nextBtnTriggered}
                    setNextBtnTriggered={setNextBtnTriggered}
                    handleImportCSVDialogClose={handleImportCSVDialogClose}
                    finalizedRecords={finalizedRecords}
                    cleanupRecords={cleanupRecords}
                  ></Finalize>
                </div>
              )}
            </div>
          )}
        </DialogContent>
        <DialogActions classes={{ root: classes.dialogActions }}>
          <div style={{ width: "100%", position: "relative" }}>
            <Button
              variant="contained"
              disableElevation
              color="primary"
              style={{
                position: "absolute",
                bottom: "0px",
                maxWidth: "150px",
                minWidth: "150px",
                display:
                  setupData.importProps.activeStep === 0 ? "none" : "inherit",
              }}
              onClick={() => goBack()}
            >
              Back
            </Button>
            {(setupData.importProps.activeStep === 2 ||
              setupData.importProps.activeStep === 3 ||
              setupData.importProps.activeStep === 4) && (
              <Button
                variant="contained"
                disableElevation
                onClick={goNext}
                color="primary"
                style={{
                  position: "absolute",
                  bottom: "0px",
                  right: "0px",
                  maxWidth: "150px",
                  minWidth: "150px",
                }}
              >
                {tempRecordsUploading
                  ? "Loading ..."
                  : setupData.importProps.activeStep === 4
                  ? "Finish"
                  : "Next"}
              </Button>
            )}
          </div>
        </DialogActions>
      </Dialog>
      <Dialog
        open={promptOpen}
        TransitionComponent={Transition}
        keepMounted
        onClose={closePrompt}
        style={{ zIndex: 3000 }}
      >
        <DialogTitle>{"Error!"}</DialogTitle>
        <DialogContent style={{ minWidth: "400px" }}>
          <DialogContentText>{errorMessage}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closePrompt} color="primary">
            Ok
          </Button>
        </DialogActions>
      </Dialog>
      {/* Warning Dialog */}
      <Dialog
        open={showWarning}
        TransitionComponent={Transition}
        keepMounted
        //onClose={warningMessage !== "Please wait ..." && closeWarning}
        style={{ zIndex: 3000 }}
      >
        {showWarningActions && <DialogTitle>{"Warning!"}</DialogTitle>}
        <DialogContent style={{ minWidth: "400px" }}>
          <DialogContentText>{warningMessage}</DialogContentText>
        </DialogContent>
        {showWarningActions && (
          <DialogActions>
            <Button onClick={closeWarning} color="primary">
              No
            </Button>
            <Button onClick={ackWarning} color="primary">
              Yes
            </Button>
          </DialogActions>
        )}
      </Dialog>
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            How Import Works
            <div className={classes.headerBtns}>
              <IconButton
                onClick={handleVideoDialogClose}
                aria-label="close"
                className={classes.closeButton}
              >
                <CloseIcon color="primary" />
              </IconButton>
            </div>
          </DialogTitle>
          <DialogContent
            style={{
              minWidth: matchesSM ? "300px" : "800px",
              paddingBottom: "20px",
            }}
          >
            <ReactPlayer
              width="100%"
              controls
              //height="100%"
              url="https://youtu.be/KnLjt6sze8Q"
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
