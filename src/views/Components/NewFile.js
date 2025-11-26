import React, { useState } from "react";
// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";

import Grid from "@material-ui/core/Grid";
import TextField from "@material-ui/core/TextField";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import Button from "@material-ui/core/Button";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import IconButton from "@material-ui/core/IconButton";
import Card from "@material-ui/core/Card";
import CardHeader from "@material-ui/core/CardHeader";
import CardContent from "@material-ui/core/CardContent";
import CardActions from "@material-ui/core/CardActions";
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

export default function NewFile(props) {
  const { setNewFileDialogOpen, navigateTo } = props;

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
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
  const [selectedTaxType, setSelectedTaxType] = React.useState("");
  const [selectedLedgerType, setSelectedLedgerType] = React.useState("");

  let colors = [
    "#ff9800",
    "#009444",
    "#f44336",
    "#00acc1",
    "#0093d6",
    "#e91e63",
  ];
  let taxTypes = ["1 Tax", "2 Tax", "No Tax"];
  let ledgerTypes = [
    "General Business",
    "Truckers",
    "Real Estate Agents",
    "Landlords",
    "Freelancers",
  ];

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

  var getRndInteger = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  const handleTaxTypeSelection = (event) => {
    setSelectedTaxType(event.target.value);
  };

  const handleLedgerTypeSelection = (event) => {
    setSelectedLedgerType(event.target.value);
  };

  const validateForm = () => {
    if (fileName === "") {
      return false;
    } else if (selectedTaxType === "") {
      return false;
    } else if (selectedLedgerType === "") {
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
    let newFile = {
      id: new Date().getTime(),
      name: fileName,
      description: fileDescription,
      ledgerType: selectedLedgerType,
      taxType: selectedTaxType,
      color: colors[getRndInteger(0, 5)],
      active: true,
      favourite: false,
      chartType: "Line",
      dateCreated: date + " " + time,
      lastUpdated: date + " " + time,
      lastActivity: today.getTime(),
      previousDays: 7,
      income: [0, 0, 0, 0, 0, 0, 0],
      expense: [],
      netIncome: [],
      activeDashboard: "Records",
    };

    createNewFile(newFile);
  };

  const createNewFile = (file) => {
    setNewFileCreating(true);
    createNewFileOnServer(file)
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
          setNewFileDialogOpen(false);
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

  const getDropdownMenu = (items, label, width, value, onChange, important) => {
    return (
      <FormControl
        error={
          validationActivated &&
          important &&
          (value === "" || value === "Select")
            ? true
            : false
        }
        className={classes.formControlStyle}
        style={{ width: width }}
        variant="outlined"
        size="small"
      >
        <InputLabel className={classes.selectLabel}>{label}</InputLabel>
        <Select
          MenuProps={{
            className: classes.selectMenu,
          }}
          classes={{
            select: classes.select,
          }}
          value={value}
          onChange={onChange}
          label={label}
        >
          {items.map((item, index) => {
            return (
              <MenuItem
                key={index}
                classes={{
                  root: classes.selectMenuItem,
                  selected: classes.selectMenuItemSelected,
                }}
                value={item}
              >
                {item}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const handleDialogClose = () => {
    setNewFileDialogOpen(false);
  };

  const classes = useStyles();
  return (
    <Dialog fullScreen={true} open={true} onClose={handleDialogClose}>
      <DialogTitle>
        Create New File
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
      <DialogContent>
        <Card
          style={{
            width: matchesSM || matchesXS ? "100%" : "600px",
            margin: "auto",
            marginTop: "100px",
          }}
        >
          <CardHeader title="Create New File"></CardHeader>
          <CardContent>
            <Grid container spacing={3} direction="column">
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
              <Grid item>
                {getDropdownMenu(
                  ledgerTypes,
                  "Select Ledger Type",
                  "100%",
                  selectedLedgerType,
                  handleLedgerTypeSelection,
                  true
                )}
              </Grid>
              <Grid item>
                {getDropdownMenu(
                  taxTypes,
                  "Select Tax Type",
                  "100%",
                  selectedTaxType,
                  handleTaxTypeSelection,
                  true
                )}
              </Grid>
            </Grid>
          </CardContent>
          <CardActions disableSpacing>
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
          </CardActions>
        </Card>
      </DialogContent>
      <DialogActions classes={{ root: classes.dialogActions }}></DialogActions>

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
