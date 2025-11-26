import React, { useState } from "react";
// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";

import Grid from "@material-ui/core/Grid";
import TextField from "@material-ui/core/TextField";

import Button from "@material-ui/core/Button";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import IconButton from "@material-ui/core/IconButton";

import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";

// @material-ui/icons
import Send from "@material-ui/icons/Send";
import CloseIcon from "@material-ui/icons/Close";
import CircularProgress from "@material-ui/core/CircularProgress";

import { updateNewFile } from "store/actions";
import { useSelector, useDispatch } from "react-redux";

import {
  //updateActiveMetaFile,
  setFileRecords,
  updateActivityTime,
  updateUserConfig,
  updateActiveMetaFile,
  logFileLastUpdate,
  setActiveFilePermission,
  // logFileLastUpdate,
} from "store/actions";
import {
  //updateFileMetaData,
  getFileRecords,
  createNewFileOnServer,
  updateUserConfigOnServer,
} from "store/actions/api";

import styles from "assets/jss/proledger/views/newFileStyle";

const useStyles = makeStyles(styles);

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function CloneFile(props) {
  const { cloningFile, handleCloneFileClose, navigateTo } = props;

  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarType, setSnackbarType] = useState("success");
  const [snackbarMessage, setSnackbarMessage] = useState("initialState");
  const [metaFileUpdating, setMetaFileUpdating] = useState(false);
  const [recordsUpdating, setRecordsUpdating] = useState(false);
  const [newFileCreating, setNewFileCreating] = useState(false);
  const [validationActivated, setValidationActivated] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileDescription, setFileDescription] = useState("");

  //const allFiles = useSelector((state) => state.metaFiles);
  const userConfig = useSelector((state) => state.userConfig);
  const user = useSelector((state) => state.user.data);
  const dispatch = useDispatch();

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const displaySnackbar = (type, message) => {
    setSnackbarType(type);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const validateForm = () => {
    if (fileName === "") {
      return false;
    }
    return true;
  };

  const createBtnHandler = () => {
    if (!(metaFileUpdating || recordsUpdating || newFileCreating)) {
      setValidationActivated(true);
      if (validateForm()) {
        prepareNewFile();
      } else {
        displaySnackbar("error", "Missing Required Entries");
      }
    }
  };

  const prepareNewFile = () => {
    var today = new Date();
    var date = today.toDateString();
    var time =
      today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();

    let newFile = { ...cloningFile };
    newFile.id = new Date().getTime();
    newFile.name = fileName;
    newFile.description = fileDescription;
    newFile.dateCreated = date + " " + time;
    newFile.lastUpdated = date + " " + time;
    newFile.lastActivity = today.getTime();
    createNewFile(newFile);
  };

  const createNewFile = (file) => {
    setNewFileCreating(true);
    createNewFileOnServer(file, cloningFile.file_id)
      .then((response) => {
        setNewFileCreating(false);
        let newFile = response.data.metadata;
        dispatch(updateNewFile(newFile));
        updateMetaFile(newFile);
      })
      .catch((error) => {
        displaySnackbar("error", error.message);
        setRecordsUpdating(false);
        setNewFileCreating(false);
      });
  };

  const updateMetaFile = (file) => {
    let _userConfig = { ...userConfig };
    _userConfig.activeFileId = file.file_id;
    setMetaFileUpdating(true);
    updateUserConfigOnServer(_userConfig)
      .then((response) => {
        dispatch(updateUserConfig(_userConfig));
        dispatch(
          updateActivityTime(
            file.lastActivity ? file.lastActivity : new Date().getTime()
          )
        );
        updateFileRecords(file);
      })
      .catch((error) => {
        setMetaFileUpdating(false);
        displaySnackbar("error", error.message);
      });
  };

  const updateFileRecords = (file) => {
    setRecordsUpdating(true);
    getFileRecords(file.file_id)
      .then((response) => {
        if (response.data.success) {
          dispatch(updateActiveMetaFile(file));
          dispatch(logFileLastUpdate(file));
          dispatch(setActiveFilePermission(true));
          dispatch(
            setFileRecords(
              response.data.records,
              fixSetup(response.data.setup),
              user.customer_id
            )
          );
          handleCloneFileClose();
          navigateTo("/admin/records");
        } else {
          displaySnackbar("error", "error updating records");
          setRecordsUpdating(false);
        }
      })
      .catch((error) => {
        setRecordsUpdating(false);
        displaySnackbar("error", error.message);
      });
  };

  const fixSetup = (setup) => {
    if (user.subscription_type === "basic") {
      setup.classCollection = [
        { id: "0", name: "General Business" },
        { id: "1", name: "Split" },
        { id: "2", name: "Personal" },
      ];
    }
    return setup;
  };

  const fileNameChangeHandler = (value) => {
    setFileName(value);
  };

  const fileDescriptionChangeHandler = (value) => {
    setFileDescription(value);
  };

  React.useEffect(() => {
    setValidationActivated(false);
  }, []);

  const handleDialogClose = () => {
    handleCloneFileClose();
  };

  const classes = useStyles();

  React.useEffect(() => {
    setFileName(cloningFile.name + "_copy");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Dialog fullScreen={matchesSM} open={true} onClose={handleDialogClose}>
      <DialogTitle>
        Copying setup data in new file
        <div className={classes.headerBtns}>
          <IconButton
            onClick={handleDialogClose}
            aria-label="close"
            className={classes.closeButton}
          >
            <CloseIcon color="primary" />
          </IconButton>
        </div>
      </DialogTitle>
      <DialogContent style={{ minWidth: matchesSM ? "300px" : "600px" }}>
        <Grid
          container
          style={{ height: "100%" }}
          justify="center"
          spacing={2}
          direction="column"
        >
          <Grid item>
            <TextField
              fullWidth
              error={validationActivated && fileName === "" ? true : false}
              InputProps={{
                style: { fontSize: "14px" },
              }} // font size of input text
              InputLabelProps={{
                className: classes.selectLabel,
              }} // font size of input label
              label="File Name"
              variant="outlined"
              size="small"
              value={fileName}
              autoFocus
              onChange={(e) => fileNameChangeHandler(e.target.value)}
            />
          </Grid>
          <Grid item>
            <TextField
              fullWidth
              InputProps={{
                style: { fontSize: "14px" },
              }} // font size of input text
              InputLabelProps={{
                className: classes.selectLabel,
              }} // font size of input label
              label="File Description"
              variant="outlined"
              size="small"
              value={fileDescription}
              onChange={(e) => fileDescriptionChangeHandler(e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions classes={{ root: classes.dialogActions }}>
        <div
          style={{
            margin: 0,
            marginBottom: 10,
            marginLeft: "auto",
            display: "flex",
          }}
        >
          <Button disableRipple onClick={handleDialogClose} color="primary">
            Cancel
          </Button>
          <div style={{ position: "relative" }}>
            <Button
              variant="contained"
              color="primary"
              onClick={createBtnHandler}
              startIcon={
                <Send
                  style={{
                    opacity:
                      metaFileUpdating || recordsUpdating || newFileCreating
                        ? 0
                        : 1,
                  }}
                />
              }
              style={{ marginRight: "10px" }}
              disableRipple
              disableElevation
            >
              Create
            </Button>
            {(metaFileUpdating || recordsUpdating || newFileCreating) && (
              <CircularProgress
                size={24}
                color="primary"
                style={{ position: "absolute", left: "10px", top: "6px" }}
                classes={{ colorPrimary: classes.enterRecordLoader }}
              />
            )}
          </div>
        </div>
      </DialogActions>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={handleSnackbarClose}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarType}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Dialog>
  );
}
