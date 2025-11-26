import React, { useState } from "react";
// creates a beautiful scrollbar
import PerfectScrollbar from "perfect-scrollbar";
import "perfect-scrollbar/css/perfect-scrollbar.css";

import Grid from "@material-ui/core/Grid";
import Divider from "@material-ui/core/Divider";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { makeStyles } from "@material-ui/core/styles";
import MuiAlert from "@material-ui/lab/Alert";
import Snackbar from "@material-ui/core/Snackbar";

///////// Component

import FiltersToolbar from "views/Components/filters/FiltersToolbar";
import NewRecord from "views/Components/Records/NewRecord";
import ReportHeader from "views/Pages/Reports/ReportHeader";
import RecordDashboard from "./records/RecordDashboard";
import DealDashboard from "./deals/DealDashboard";
import html2canvas from "html2canvas";

/// style sheets
import styles from "assets/jss/proledger/views/dashboardStyle.js";

//// store
import { useSelector, useDispatch } from "react-redux";

//// processor
import {
  filterRecords,
  filterSubRecords,
  cloneObject,
  calculateNet,
} from "processor/dataProcessor";

import { updateTempFilters, updateSetup } from "store/actions";

const useStyles = makeStyles(styles);

var ps;

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function Dashboard(props) {
  const classes = useStyles();
  const theme = useTheme();
  const dispatch = useDispatch();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));

  const allFiles = useSelector((state) => state.metaFiles);
  //const isFilesLoading = useSelector((state) => state.isFilesLoading);
  const records = useSelector((state) => state.ledgerFileReducer);
  const setupData = useSelector((state) => state.setupDataReducer);
  const tempFilters = useSelector((state) => state.tempFilters);
  const userConfig = useSelector((state) => state.userConfig);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const filterIndex = useSelector((state) => state.filterIndex);

  const [newRecordOpen, setNewRecordOpen] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(true);
  const [validationActivated, setValidationActivated] = useState(false);
  const [activeRecord, setActiveRecord] = useState(null);
  const [actionToPdf, setActionToPdf] = useState(false);
  const [tempElement, setTempElement] = useState(null);
  const [recordType, setRecordType] = useState("general");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("success");

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const navigateTo = (path) => {
    props.history.push({
      pathname: path,
    });
  };

  const getFilteredRecords = () => {
    if (setupData.fileFilters) {
      let filteredRecords = filterRecords(
        records,
        setupData.fileFilters[filterIndex].filters,
        setupData
      );
      for (var j = 0; j < filteredRecords.length; j++) {
        filteredRecords[j].subRecords = filterSubRecords(
          filteredRecords[j].subRecords,
          setupData.fileFilters[filterIndex].filters
        );
      }
      return filteredRecords;
    } else {
      return records;
    }
  };

  const getDealRecords = () => {
    let records = getFilteredRecords();
    let dealRecords = records.filter((record) => record.recordType === "deal");
    return dealRecords;
  };

  const getDeals = () => {
    let records = getFilteredRecords();
    let dealRecords = records.filter((record) => record.recordType === "deal");

    let deals = [];
    for (var i = 0; i < dealRecords.length; i++) {
      const record = dealRecords[i];
      const grossFigures = calculateNet(record);
      let deal = {};
      deal.id = record.id;
      deal.dealDate = record.propertyDealDetails.dealDate;
      deal.dealCloseDate = record.propertyDealDetails.dealCloseDate;
      deal.payoutDate = record.propertyDealDetails.payoutDate;
      deal.propertyAddress = record.propertyDealDetails.propertyAddress;
      deal.total = 0;
      deal.deduction = 0;

      for (var j = 0; j < record.subRecords.length; j++) {
        const subRecord = record.subRecords[j];
        if (
          subRecord.transactionType === "Expense" ||
          subRecord.transactionType === "Cost of Goods Sold"
        ) {
          deal.deduction = deal.deduction + subRecord.total;
        } else if (subRecord.transactionType === "Income") {
          deal.total = deal.total + subRecord.total;
        }
      }
      /* deal.tax1 = record.tax1;
      deal.tax2 = record.tax2;
      deal.net = deal.total - (deal.deduction + (deal.tax1 + deal.tax2)); */

      deal.tax1 = grossFigures.netTax1;
      deal.tax2 = grossFigures.netTax2;
      deal.net = grossFigures.grossIncome;
      deal.dealStatus = record.propertyDealDetails.dealStatus;
      deals.push(deal);
    }
    return deals;
  };

  const applyOverlay = () => {
    html2canvas(document.getElementById("chartContainer")).then(function (
      canvas
    ) {
      setTempElement(
        document.getElementById("overalyContainer").appendChild(canvas)
      );
      document
        .getElementById("overalyContainer")
        .setAttribute("style", "margin-bottom: 200px");
    });
  };

  const removeOveraly = () => {
    //var myobj = document.getElementById("overalyContainer");
    tempElement.remove();
    document
      .getElementById("overalyContainer")
      .setAttribute("style", "margin-bottom: 0px");
  };

  React.useEffect(() => {
    /* if (!isFilesLoading) {
      
    } */
    let activeFile = allFiles.find(
      (file) => file.file_id === userConfig.activeFileId
    );
    if (!activeFile) {
      navigateTo("/admin/file-explorer");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFiles]);

  React.useEffect(() => {
    if (tempFilters) {
      let setup = cloneObject(setupData);
      setup.fileFilters[filterIndex].filters = tempFilters;
      dispatch(updateSetup(setup));
      dispatch(updateTempFilters(null));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ref for main panel div
  const mainPanel = React.createRef();
  const chartGrid = React.createRef();
  React.useEffect(() => {
    if (navigator.platform.indexOf("Win") > -1) {
      if (mainPanel) {
        ps = new PerfectScrollbar(mainPanel.current, {
          suppressScrollX: true,
          suppressScrollY: false,
        });
        document.body.style.overflow = "hidden";
      }
    }
    // Specify how to clean up after this effect:
    return function cleanup() {
      if (navigator.platform.indexOf("Win") > -1) {
        ps.destroy();
      }
    };
  });
  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 60px)",
        //height: "600px",
        backgroundColor: "white",
        //overflowY: "auto",
      }}
    >
      <FiltersToolbar
        setNewRecordOpen={setNewRecordOpen}
        setIsNewRecord={setIsNewRecord}
        setValidationActivated={setValidationActivated}
        inputRef={chartGrid}
        setActionToPdf={setActionToPdf}
        initPdfName={"Dashboard"}
        exportSource={
          config && config.activeDashboard.toLowerCase() === "records"
            ? "Dashboard-Records"
            : "Dashboard-Deals"
        }
        applyOverlay={applyOverlay}
        removeOveraly={removeOveraly}
        setRecordType={setRecordType}
        showDashboardSelection={
          config && config.ledgerType === "Real Estate Agents" ? true : false
        }
        deals={getDeals()}
      />
      <Divider
        light
        style={{
          marginTop: matchesXS || matchesSM || matchesMD ? "8px" : "0px",
          marginLeft: "0px",
          marginRight: "0px",
        }}
      />

      <div
        style={{
          width: "100%",
          height: matchesXS
            ? "calc(100% - 200px)"
            : matchesMD || matchesSM
            ? "calc(100% - 150px)"
            : "calc(100% - 65px)",
          //height: "600px",
          position: "relative",
          backgroundColor: "white",
          //overflowY: "auto",
        }}
        ref={mainPanel}
      >
        <div id="overalyContainer" style={{ position: "absolute" }}></div>
        <Grid
          id="chartContainer"
          container
          justify="center"
          style={{ width: actionToPdf ? "800px" : "100%" }}
          ref={chartGrid}
        >
          {actionToPdf && (
            <Grid item xs={12}>
              <div
                style={{
                  width: "100%",
                  paddingLeft: "10px",
                  paddingRight: "10px",
                }}
              >
                <ReportHeader
                  filters={setupData.fileFilters[filterIndex].filters}
                  config={config}
                  setupData={setupData}
                  title="Graphs"
                />
              </div>
            </Grid>
          )}
          {config && config.activeDashboard.toLowerCase() === "records" ? (
            <RecordDashboard
              getFilteredRecords={getFilteredRecords}
              actionToPdf={actionToPdf}
            />
          ) : (
            <DealDashboard
              getFilteredRecords={getDealRecords}
              actionToPdf={actionToPdf}
              classes={classes}
              setNewRecordOpen={setNewRecordOpen}
              setIsNewRecord={setIsNewRecord}
              setValidationActivated={setValidationActivated}
              setActiveRecord={setActiveRecord}
            />
          )}
        </Grid>
        {newRecordOpen && (
          <NewRecord
            newRecordOpen={newRecordOpen}
            setNewRecordOpen={setNewRecordOpen}
            isNewRecord={isNewRecord}
            activeRecord={activeRecord}
            validationActivated={validationActivated}
            setValidationActivated={setValidationActivated}
            setActiveRecord={setActiveRecord}
            recordType={recordType}
            setRecordType={setRecordType}
            setParentSnackbarMessage={setSnackbarMessage}
            setParentSnackbarOpen={setSnackbarOpen}
            setParentSnackbarType={setSnackbarType}
          />
        )}
      </div>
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
    </div>
  );
}
