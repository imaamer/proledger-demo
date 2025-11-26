import React, { useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";

import Button from "@material-ui/core/Button";
import SweetAlert from "react-bootstrap-sweetalert";
import MuiAlert from "@material-ui/lab/Alert";
import Snackbar from "@material-ui/core/Snackbar";
import IconButton from "@material-ui/core/IconButton";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemText from "@material-ui/core/ListItemText";
import Divider from "@material-ui/core/Divider";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import { lighten } from "@material-ui/core/styles";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";

import ReactPlayer from "react-player/youtube";

//// style sheets
import styles from "assets/jss/proledger/views/setupStyle.js";

//// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetup, updateRecords } from "store/actions";
import { updateSetupOnServer, updateRecordsOnServer } from "store/actions/api";

//// setup components
import GeneralSetup from "./GeneralSetup";
import AccountSetup from "./AccountSetup";
import ClassSetup from "./ClassSetup";
import TaxSetup from "./TaxSetup";
import ExpenseSetup from "./ExpenseSetup";
import IncomeSetup from "./IncomeSetup";
import CostOfGoodsSetup from "./CostOfGoodsSetup";
import DescriptionSetup from "./DescriptionSetup";

//// icons
import Save from "@material-ui/icons/Save";
import CircularProgress from "@material-ui/core/CircularProgress";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";
import CloseIcon from "@material-ui/icons/Close";

const useStyles = makeStyles(styles);

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function Setup(props) {
  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const setupData = useSelector((state) => state.setupDataReducer);
  const allFiles = useSelector((state) => state.metaFiles);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const records = useSelector((state) => state.ledgerFileReducer);
  const isFilesLoading = useSelector((state) => state.isFilesLoading);
  const userConfig = useSelector((state) => state.userConfig);
  const dispatch = useDispatch();

  const classes = useStyles();

  const [alert, setAlert] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("success");
  const [setupLoading, setSetupLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);

  const listItems = [
    "General",
    "Accounts",
    "Classes",
    "Taxes",
    "Income",
    "Cost-of-Goods-Sold",
    "Expenses",
    "Descriptions",
  ];

  const handleListItemClick = (event, index) => {
    setSelectedIndex(index);
  };

  const handleListItemChanged = (event) => {
    setSelectedIndex(listItems.indexOf(event.target.value));
  };

  const basicAlert = (message) => {
    setAlert(
      <SweetAlert
        warning={true}
        style={{ display: "block", marginTop: "-100px" }}
        title={message}
        onConfirm={() => hideAlert()}
        onCancel={() => hideAlert()}
        confirmBtnCssClass={classes.sweetAlertButton + " " + classes.danger}
      />
    );
  };

  const warningWithConfirmMessage = (
    warningMessage,
    finalMessage,
    callbackFun
  ) => {
    setAlert(
      <SweetAlert
        warning={true}
        style={{ display: "block", marginTop: "-100px" }}
        title={setupLoading ? "Deleting" : "Are you sure?"}
        onConfirm={() => successDelete(finalMessage, callbackFun)}
        onCancel={() => hideAlert()}
        confirmBtnCssClass={classes.sweetAlertButton + " " + classes.success}
        cancelBtnCssClass={classes.sweetAlertButton + " " + classes.danger}
        confirmBtnText="Yes, delete it!"
        cancelBtnText="Cancel"
        showCancel={setupLoading ? false : true}
        showConfirm={setupLoading ? false : true}
      >
        {!setupLoading && warningMessage}
      </SweetAlert>
    );
  };

  const successDelete = (finalMessage, callbackFun) => {
    hideAlert();

    callbackFun();
    //setSnackbarMessage(finalMessage);
    //setSnackbarType("success");
    //setSnackbarOpen(true);
  };

  const hideAlert = () => {
    setAlert(null);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const openSnackbar = (message, type) => {
    setSnackbarType(type);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const saveSetupData = (updatedSetup, callBackSuccess) => {
    setSetupLoading(true);
    updateSetupOnServer(updatedSetup)
      .then((response) => {
        if (response.status === 201) {
          dispatch(updateSetup(updatedSetup));
          openSnackbar("Settings Updated", "success");
          setSetupLoading(false);

          callBackSuccess();
        } else {
          openSnackbar("Error", "error");
          setSetupLoading(false);
        }
      })
      .catch((error) => {
        openSnackbar(error.message, "error");
        setSetupLoading(false);
      });
  };

  const updateRelevantRecords = (records) => {
    setSetupLoading(true);
    updateRecordsOnServer(records)
      .then((response) => {
        dispatch(updateRecords(records));
        openSnackbar("Record Updated", "success");
        setSetupLoading(false);
      })
      .catch((error) => {
        openSnackbar(error.message, "error");
        setSetupLoading(false);
      });
  };

  const navigateTo = (path) => {
    props.history.push({
      pathname: path,
    });
  };

  const cloneObject = (object) => {
    let jObject = JSON.stringify(object);
    let newObject = JSON.parse(jObject);
    return newObject;
  };

  const getListItem = (listItem, index) => {
    return (
      <React.Fragment key={index}>
        <ListItem
          button
          selected={selectedIndex === index}
          onClick={(event) => handleListItemClick(event, index)}
        >
          <ListItemText primary={listItem} />
        </ListItem>
        <Divider />
      </React.Fragment>
    );
  };

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  React.useEffect(() => {
    if (!isFilesLoading) {
      let activeFile = allFiles.find(
        (file) => file.file_id === userConfig.activeFileId
      );
      if (!activeFile) {
        navigateTo("/admin/file-explorer");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFiles]);

  /* useEffect(() => {
    let setupStr = JSON.stringify(setupDataReducer);
    let setup = JSON.parse(setupStr);
    setSetupData(setup);
  }, [setupDataReducer]); */

  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 60px)",
        backgroundColor: "white",
        overflow: "auto",
        overflowX: "hidden",
        //display: matchesXS ? "inherit" : "flex",
      }}
    >
      <div
        style={{
          display: matchesXS ? "inherit" : "flex",
          //marginTop: matchesXS ? "20px" : "0px",
          height: matchesXS ? "calc(100% - 60px)" : "100%",
        }}
      >
        <div
          style={{
            display: matchesXS ? "inherit" : "none",
            width: "100%",
            height: "60px",
            paddingLeft: "10px",
            paddingRight: "10px",
            paddingTop: "10px",
            backgroundColor: lighten("#cdcdcd", 0.7),
          }}
        >
          <FormControl
            //className={classes.formControlStyle}
            style={{ width: "100%" }}
            variant="outlined"
            size="small"
          >
            <InputLabel className={classes.selectLabel}>Report View</InputLabel>
            <Select
              MenuProps={{
                className: classes.selectMenu,
              }}
              classes={{
                select: classes.select,
              }}
              value={listItems[selectedIndex]}
              onChange={handleListItemChanged}
              label="Report View"
            >
              {listItems.map((listItem, index) => {
                return (
                  <MenuItem
                    key={index}
                    classes={{
                      root: classes.selectMenuItem,
                      selected: classes.selectMenuItemSelected,
                    }}
                    value={listItem}
                  >
                    {listItem}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        </div>
        <div
          style={{
            width: matchesXS ? "100%" : "230px",
            height: "100%",
            display: matchesXS ? "none" : "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "white",
            verticalAlign: "top",
            borderRight: "1px solid rgba(224, 224, 224, 1)",
          }}
        >
          <div style={{ width: "100%" }}>
            <List component="nav" style={{ width: "100%" }}>
              {listItems.map((listItem, index) => {
                return listItem !== "Taxes"
                  ? getListItem(listItem, index)
                  : config &&
                    (config.taxType === "1 Tax" || config.taxType === "2 Tax")
                  ? getListItem(listItem, index)
                  : null;
              })}
            </List>
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Button
                color="primary"
                variant="outlined"
                classes={{ root: classes.btnStyle }}
                disableElevation
                style={{ marginTop: "20px" }}
                startIcon={<PlayCircleFilledIcon />}
                onClick={() => setVideoDialogOpen(true)}
              >
                Setup Tour
              </Button>
            </div>
          </div>
          <div
            style={{
              margin: "auto",
              marginBottom: "20px",
              display: "none",
            }}
          >
            <div style={{ position: "relative" }}>
              <Button
                fullWidth
                variant="contained"
                color="primary"
                //onClick={saveSetupData}
                classes={{ label: classes.submitButton }}
                autoFocus
                startIcon={<Save style={{ opacity: setupLoading ? 0 : 1 }} />}
              >
                Save Settings
              </Button>
              {setupLoading && (
                <CircularProgress
                  size={24}
                  color="primary"
                  style={{ position: "absolute", left: "10px", top: "8px" }}
                  classes={{ colorPrimary: classes.setupLoader }}
                />
              )}
            </div>
          </div>
        </div>
        <Paper
          elevation={0}
          //variant="outlined"
          square={true}
          className={classes.mainPaper}
          style={{
            width:
              matchesSM || matchesXS
                ? "calc(100vw - 0px)"
                : "calc(100vw - 310px)",
          }}
        >
          {selectedIndex === 0 && (
            <GeneralSetup
              classes={classes}
              setupData={setupData}
              saveSetupData={saveSetupData}
              setupLoading={setupLoading}
              cloneObject={cloneObject}
              setVideoDialogOpen={setVideoDialogOpen}
            ></GeneralSetup>
          )}
          {selectedIndex === 1 && (
            <AccountSetup
              setupData={setupData}
              saveSetupData={saveSetupData}
              setupLoading={setupLoading}
              cloneObject={cloneObject}
              classes={classes}
              warningWithConfirmMessage={warningWithConfirmMessage}
              basicAlert={basicAlert}
              openSnackbar={openSnackbar}
              updateRelevantRecords={updateRelevantRecords}
            />
          )}
          {selectedIndex === 2 && (
            <ClassSetup
              setupData={setupData}
              saveSetupData={saveSetupData}
              setupLoading={setupLoading}
              cloneObject={cloneObject}
              classes={classes}
              warningWithConfirmMessage={warningWithConfirmMessage}
              basicAlert={basicAlert}
              openSnackbar={openSnackbar}
              updateRelevantRecords={updateRelevantRecords}
            />
          )}
          {selectedIndex === 3 && (
            <TaxSetup
              setupData={setupData}
              saveSetupData={saveSetupData}
              setupLoading={setupLoading}
              config={config}
              records={records}
              cloneObject={cloneObject}
              classes={classes}
              warningWithConfirmMessage={warningWithConfirmMessage}
              openSnackbar={openSnackbar}
              updateRelevantRecords={updateRelevantRecords}
            />
          )}
          {selectedIndex === 4 && (
            <IncomeSetup
              setupData={setupData}
              saveSetupData={saveSetupData}
              setupLoading={setupLoading}
              cloneObject={cloneObject}
              classes={classes}
              warningWithConfirmMessage={warningWithConfirmMessage}
              basicAlert={basicAlert}
              openSnackbar={openSnackbar}
              updateRelevantRecords={updateRelevantRecords}
            ></IncomeSetup>
          )}
          {selectedIndex === 5 && (
            <CostOfGoodsSetup
              setupData={setupData}
              saveSetupData={saveSetupData}
              setupLoading={setupLoading}
              cloneObject={cloneObject}
              classes={classes}
              warningWithConfirmMessage={warningWithConfirmMessage}
              basicAlert={basicAlert}
              openSnackbar={openSnackbar}
              updateRelevantRecords={updateRelevantRecords}
            ></CostOfGoodsSetup>
          )}
          {selectedIndex === 6 && (
            <ExpenseSetup
              setupData={setupData}
              saveSetupData={saveSetupData}
              setupLoading={setupLoading}
              cloneObject={cloneObject}
              classes={classes}
              warningWithConfirmMessage={warningWithConfirmMessage}
              basicAlert={basicAlert}
              openSnackbar={openSnackbar}
              updateRelevantRecords={updateRelevantRecords}
            ></ExpenseSetup>
          )}
          {selectedIndex === 7 && (
            <DescriptionSetup
              setupData={setupData}
              saveSetupData={saveSetupData}
              setupLoading={setupLoading}
              cloneObject={cloneObject}
              classes={classes}
              warningWithConfirmMessage={warningWithConfirmMessage}
              basicAlert={basicAlert}
              openSnackbar={openSnackbar}
              updateRelevantRecords={updateRelevantRecords}
            ></DescriptionSetup>
          )}
          {alert}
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
        </Paper>
      </div>
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            Setup Tour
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
              url="https://youtu.be/8kDVL1Hp-i0"
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
