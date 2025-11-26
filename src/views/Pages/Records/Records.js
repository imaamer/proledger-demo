import React, { useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Divider from "@material-ui/core/Divider";
import SweetAlert from "react-bootstrap-sweetalert";
import MuiAlert from "@material-ui/lab/Alert";
import Snackbar from "@material-ui/core/Snackbar";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";

//// style sheets
import styles from "assets/jss/proledger/views/recordsStyle.js";

//// store
import { useSelector, useDispatch } from "react-redux";
import {
  deleteRecords,
  updateCurrentRecords,
  updateCollapse,
} from "store/actions";
import { deleteRecordsOnServer } from "store/actions/api";

//// components
import ActionsBar from "./ActionsBar";
import FiltersToolbar from "views/Components/filters/FiltersToolbar";
import NewRecord from "views/Components/Records/NewRecord";
import RecordTable from "./RecordComponent/RecordTable";
import DealTable from "./DealComponent/DealTable";

//// processor
import {
  filterRecords,
  filterSubRecords,
  calculateNet,
  //cloneObject,
} from "processor/dataProcessor";

const useStyles = makeStyles(styles);

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function Records(props) {
  const records = useSelector((state) => state.ledgerFileReducer);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const setupData = useSelector((state) => state.setupDataReducer);
  const userConfig = useSelector((state) => state.userConfig);
  const allFiles = useSelector((state) => state.metaFiles);
  const filterIndex = useSelector((state) => state.filterIndex);
  //const isFilesLoading = useSelector((state) => state.isFilesLoading);

  const dispatch = useDispatch();
  const theme = useTheme();
  const classes = useStyles();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));

  const [order, setOrder] = React.useState("desc");
  const [orderBy, setOrderBy] = React.useState("date");
  const [selectedRecords, setSelectedRecords] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [recordsPerPage, setRecordsPerPage] = React.useState(10);
  const [tableMaxHeight, setTableMaxHeight] = React.useState(500);
  const [fieldsCheck, setFieldsCheck] = React.useState([
    { id: "rec", name: "Rec", enabled: true },
    { id: "date", name: "Date", enabled: true },
    { id: "account", name: "Account", enabled: true },
    { id: "class", name: "Class", enabled: true },
    { id: "category", name: "Category", enabled: true },
    { id: "description", name: "Description", enabled: true },
    { id: "total", name: "Total", enabled: true },
    { id: "tax1", name: setupData.taxCollection[0].name, enabled: true },
    { id: "tax2", name: setupData.taxCollection[1].name, enabled: true },
    { id: "net", name: "Net", enabled: true },
  ]);

  const [bookmarkState, setBookmarkState] = useState(false);
  const [alert, setAlert] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("success");

  const [recValue, setRecValue] = useState("Select");
  const [newRecordOpen, setNewRecordOpen] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(true);
  const [activeRecord, setActiveRecord] = useState(null);
  const [validationActivated, setValidationActivated] = useState(false);
  const [loadingRecordId, setLoadingRecordId] = useState("");
  const [loadingRecordsType, setLoadingRecordsType] = useState("");
  const [recordType, setRecordType] = useState("general");
  const [showDeals, setShowDeals] = useState(false);
  const [deals, setDeals] = useState([]);

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const warningWithConfirmMessage = (selectedRecords, fromTableBody) => {
    setAlert(
      <SweetAlert
        warning
        style={{ display: "block", marginTop: "-100px" }}
        title="Are you sure?"
        onConfirm={() => successDelete(selectedRecords, fromTableBody)}
        onCancel={() => hideAlert()}
        confirmBtnCssClass={classes.sweetAlertButton + " " + classes.success}
        cancelBtnCssClass={classes.sweetAlertButton + " " + classes.danger}
        confirmBtnText="Yes, delete it!"
        cancelBtnText="Cancel"
        showCancel
      >
        You are going to delete{" "}
        {selectedRecords.length === 1
          ? "this record"
          : "these " + selectedRecords.length + " records"}
      </SweetAlert>
    );
  };

  const successDelete = (selectedRecords, fromTableBody) => {
    hideAlert();
    if (fromTableBody) {
      setLoadingRecordId(selectedRecords[0].id);
    } else {
      setLoadingRecordsType("delete");
    }

    /* ======================== */

    deleteRecordsOnServer(selectedRecords)
      .then((response) => {
        setLoadingRecordId("");
        setLoadingRecordsType("");
        let recordIds = selectedRecords.map((_record) => _record.id);
        dispatch(deleteRecords(recordIds));
        promptUser(
          (selectedRecords.length === 1
            ? "Record has "
            : selectedRecords.length + " records have ") + "been deleted.",
          "success"
        );
        setSelectedRecords([]);
        setNewRecordOpen(false);
      })
      .catch((error) => {
        setLoadingRecordId("");
        setLoadingRecordsType("");
        promptUser(error.message, "error");
      });

    /* ======================== */
  };

  const promptUser = (message, type) => {
    setSnackbarMessage(message);
    setSnackbarType(type);
    setSnackbarOpen(true);
  };

  const hideAlert = () => {
    setAlert(null);
  };

  const deleteSelectedRecords = (selectedRecords, fromTableBody) => {
    warningWithConfirmMessage(selectedRecords, fromTableBody);
  };

  const editRecord = (record) => {
    updateFilteredRecords();
    setActiveRecord(record);
    setIsNewRecord(false);
    setNewRecordOpen(true);
    setValidationActivated(false);
  };

  const updateFilteredRecords = () => {
    let filteredRecords = stableSort(
      filterRecords(
        records,
        setupData.fileFilters[filterIndex].filters,
        setupData
      ),
      getComparator(order, orderBy)
    ).slice(page * recordsPerPage, page * recordsPerPage + recordsPerPage);
    dispatch(updateCurrentRecords(filteredRecords));
  };

  function getComparator(order, orderBy) {
    return order === "desc"
      ? (a, b) => descendingComparator(a, b, orderBy)
      : (a, b) => -descendingComparator(a, b, orderBy);
  }

  const getRecordsForPDF = () => {
    return stableSort(getFilteredRecords(), getComparator(order, orderBy));
  };

  function stableSort(array, comparator) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) return order;
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  }

  function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) {
      return -1;
    }
    if (b[orderBy] > a[orderBy]) {
      return 1;
    }
    return 0;
  }

  //const rows = records;

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const getFilteredRecords = () => {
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
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRecordsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const navigateTo = (path) => {
    props.history.push({
      pathname: path,
    });
  };

  const getDeals = () => {
    let records = getFilteredRecords();
    let dealRecords = records.filter((record) => record.recordType === "deal");

    let _deals = [];
    for (var i = 0; i < dealRecords.length; i++) {
      const record = dealRecords[i];
      const grossFigures = calculateNet(record);
      let deal = {};
      deal.id = record.id;
      deal.bookmark = record.bookmark;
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
      deal.attachments = record.attachments;
      _deals.push(deal);
    }
    return _deals;
  };

  React.useEffect(() => {
    setDeals(getDeals);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, setupData.fileFilters[filterIndex].filters]);

  React.useEffect(() => {
    dispatch(updateCollapse(records, false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    //dispatch(updateTempFilters({ accountValue: ["hello", "world"] }));
    /*  if (!isFilesLoading) {
      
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
    let newArray = [...fieldsCheck];
    if (config) {
      if (config.taxType === "1 Tax") {
        newArray[7].enabled = true;
        newArray[8].enabled = false;
        newArray[9].enabled = true;
      } else if (config.taxType === "2 Tax") {
        newArray[7].enabled = true;
        newArray[8].enabled = true;
        newArray[9].enabled = true;
      } else if (config.taxType === "No Tax") {
        newArray[7].enabled = false;
        newArray[8].enabled = false;
        newArray[9].enabled = false;
      }
    }
    setFieldsCheck(newArray);
    // Handler to call on window resize
    function handleResize() {
      // Set window width/height to state
      setTableMaxHeight(
        window.innerHeight -
          document.getElementById("pro-table").getBoundingClientRect().top
      );
    }

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Call handler right away so state gets updated with initial window size
    handleResize();

    // Remove event listener on cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={classes.root} style={{ position: "relative" }}>
      <Paper className={classes.paper} elevation={0}>
        <FiltersToolbar
          setNewRecordOpen={setNewRecordOpen}
          setIsNewRecord={setIsNewRecord}
          setValidationActivated={setValidationActivated}
          initPdfName={"Records"}
          exportSource={showDeals ? "Deals" : "Records"}
          fieldsCheck={fieldsCheck}
          getRecordsForPDF={getRecordsForPDF}
          setRecordType={setRecordType}
          showDashboardSelection={false}
          deals={deals}
        />
        <Divider
          light
          style={{
            marginTop: matchesXS || matchesSM || matchesMD ? "8px" : "0px",
          }}
        />
        <ActionsBar
          selectedRecords={selectedRecords}
          classes={classes}
          recordsCount={
            showDeals
              ? deals.length
              : filterRecords(
                  records,
                  setupData.fileFilters[filterIndex].filters,
                  setupData
                ).length
          }
          recordsPerPage={recordsPerPage}
          page={page}
          setPage={setPage}
          handleChangePage={handleChangePage}
          handleChangeRowsPerPage={handleChangeRowsPerPage}
          fieldsCheck={fieldsCheck}
          setFieldsCheck={setFieldsCheck}
          dispatch={dispatch}
          bookmarkState={bookmarkState}
          setBookmarkState={setBookmarkState}
          deleteSelectedRecords={deleteSelectedRecords}
          recValue={recValue}
          setRecValue={setRecValue}
          editRecord={editRecord}
          loadingRecordsType={loadingRecordsType}
          setLoadingRecordsType={setLoadingRecordsType}
          promptUser={promptUser}
          showDeals={showDeals}
          setShowDeals={setShowDeals}
          deals={deals}
        />

        {showDeals ? (
          <DealTable
            tableMaxHeight={tableMaxHeight}
            classes={classes}
            selectedRecords={selectedRecords}
            order={order}
            orderBy={orderBy}
            getFilteredRecords={getFilteredRecords}
            setSelectedRecords={setSelectedRecords}
            setBookmarkState={setBookmarkState}
            handleRequestSort={handleRequestSort}
            recordsPerPage={recordsPerPage}
            page={page}
            deals={deals}
            deleteSelectedRecords={deleteSelectedRecords}
            editRecord={editRecord}
            loadingRecordId={loadingRecordId}
            promptUser={promptUser}
            setLoadingRecordId={setLoadingRecordId}
          />
        ) : (
          <RecordTable
            tableMaxHeight={tableMaxHeight}
            classes={classes}
            selectedRecords={selectedRecords}
            order={order}
            orderBy={orderBy}
            fieldsCheck={fieldsCheck}
            getFilteredRecords={getFilteredRecords}
            setSelectedRecords={setSelectedRecords}
            setBookmarkState={setBookmarkState}
            handleRequestSort={handleRequestSort}
            recordsPerPage={recordsPerPage}
            page={page}
            records={records}
            deleteSelectedRecords={deleteSelectedRecords}
            editRecord={editRecord}
            loadingRecordId={loadingRecordId}
            promptUser={promptUser}
            setLoadingRecordId={setLoadingRecordId}
            setRecValue={setRecValue}
          />
        )}
      </Paper>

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
      {newRecordOpen && (
        <NewRecord
          newRecordOpen={newRecordOpen}
          setNewRecordOpen={setNewRecordOpen}
          classes={classes}
          isNewRecord={isNewRecord}
          activeRecord={activeRecord}
          validationActivated={validationActivated}
          setValidationActivated={setValidationActivated}
          deleteSelectedRecords={deleteSelectedRecords}
          setActiveRecord={setActiveRecord}
          setParentSnackbarMessage={setSnackbarMessage}
          setParentSnackbarOpen={setSnackbarOpen}
          setParentSnackbarType={setSnackbarType}
          recordType={recordType}
          setRecordType={setRecordType}
        />
      )}
    </div>
  );
}
