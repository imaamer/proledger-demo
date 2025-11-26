import React, { useState } from "react";
import PropTypes from "prop-types";
import Toolbar from "@material-ui/core/Toolbar";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import Grid from "@material-ui/core/Grid";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import ListSubheader from "@material-ui/core/ListSubheader";
import Typography from "@material-ui/core/Typography";
import TextField from "@material-ui/core/TextField";
import Checkbox from "@material-ui/core/Checkbox";
import { makeStyles } from "@material-ui/core/styles";
import Popover from "@material-ui/core/Popover";
import Tooltip from "@material-ui/core/Tooltip";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import CardHeader from "components/Card/CardHeader";
import Divider from "@material-ui/core/Divider";
import Button from "@material-ui/core/Button";
import ButtonGroup from "@material-ui/core/ButtonGroup";
import IconButton from "@material-ui/core/IconButton";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogActions from "@material-ui/core/DialogActions";

import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";

import NumberFormat from "react-number-format";
import SweetAlert from "react-bootstrap-sweetalert";
//import useKeyboardShortcut from "lib/useKeyboardShortcut";
import html2pdf from "html2pdf.js";
import jsPDF from "jspdf";
import "jspdf-autotable";
import {
  useTheme,
  MuiThemeProvider,
  createMuiTheme,
} from "@material-ui/core/styles";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";

import DateFnsUtils from "@date-io/date-fns";
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from "@material-ui/pickers";

//import ListItemText from "@material-ui/core/ListItemText";

//// store
import { useSelector, useDispatch } from "react-redux";
import {
  //updateCollapse,
  updateSetup,
  updateTempFilters,
  updateFile,
  updateActiveMetaFile,
} from "store/actions";
import { updateFiltersOnServer, updateFileMetaData } from "store/actions/api";

//// icons
import CloseIcon from "@material-ui/icons/Close";
import SearchIcon from "@material-ui/icons/Search";
import FilterListIcon from "@material-ui/icons/FilterList";
import AddIcon from "@material-ui/icons/Add";
import ThumbUpIcon from "@material-ui/icons/ThumbUp";
import HighlightOffIcon from "@material-ui/icons/HighlightOff";
import fileDownloadIcon from "assets/img/file-download-solid.png";
import CircularProgress from "@material-ui/core/CircularProgress";
import ArrowDropDownIcon from "@material-ui/icons/ArrowDropDown";

//// processor
import {
  mergeCategories,
  getNormalizedArray,
  cloneObject,
  updateFilterProperties,
  formatDate,
} from "processor/dataProcessor";

//// style sheets
import styles from "assets/jss/proledger/views/filterToolbarStyle.js";
const useStyles = makeStyles(styles);

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function FiltersToolbar(props) {
  const {
    setNewRecordOpen,
    setIsNewRecord,
    setValidationActivated,
    inputRef,
    setActionToPdf,
    initPdfName,
    exportSource,
    fieldsCheck,
    getRecordsForPDF,
    applyOverlay,
    removeOveraly,
    setRecordType,
    showDashboardSelection,
    deals,
  } = props;
  const classes = useStyles();
  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));
  const dispatch = useDispatch();
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  //const records = useSelector((state) => state.ledgerFileReducer);
  const setupData = useSelector((state) => state.setupDataReducer);
  const user = useSelector((state) => state.user.data);
  const activeFileEditable = useSelector((state) => state.activeFileEditable);
  const filterIndex = useSelector((state) => state.filterIndex);

  //var _ = require("lodash");

  const roseColor = ["#e91e63", "#ec407a", "#d81b60", "#F1709B", "#c2185b"];
  const redTheme = createMuiTheme({
    palette: {
      primary: { light: roseColor[0], main: roseColor[0], dark: roseColor[0] },
      secondary: {
        light: roseColor[2],
        main: roseColor[2],
        dark: roseColor[2],
      },
    },
    shadows: ["none"],
  });

  const [searchByItems, setSearchByItems] = useState([
    "Description",
    "Total",
    "Tax",
    "Net",
  ]);

  const searchByComparators = ["Equals", "Greater than", "Less than"];
  const transactionTypeItems = [
    "All",
    "Expense",
    "Income",
    "Cost of Goods Sold",
  ];
  const recItems = ["All", "Done", "Unreconciled"];
  const dateComparators = ["All", "Between", "On", "Before", "After"];
  const dashboardTypes = ["Records", "Deals"];
  const viewByTypes = ["Deal date", "Close date", "Payout date"];

  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [alert, setAlert] = useState(null);

  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [pdfName, setPdfName] = useState("");
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("error");
  const [openDealRecordButton, setOpenDealRecordButton] = useState(null);

  const [dealFieldsCheck, setDealFieldsCheck] = useState([
    { id: "dealDate", name: "Deal Date", enabled: true },
    { id: "dealCloseDate", name: "Close Date", enabled: true },
    { id: "payoutDate", name: "Payout Date", enabled: true },
    { id: "propertyAddress", name: "Address", enabled: true },
    { id: "total", name: "Total", enabled: true },
    { id: "deduction", name: "Deductions", enabled: true },
    { id: "tax1", name: setupData.taxCollection[0].name, enabled: true },
    { id: "tax2", name: setupData.taxCollection[1].name, enabled: true },
    { id: "net", name: "Net", enabled: true },
  ]);
  const [downloadType, setDownloadType] = useState("Chart");

  const newRecordPoint = React.createRef();

  const handleDownloadTypeChange = (event) => {
    setDownloadType(event.target.value);
  };

  const displayPdfDialog = (defaultFileName) => {
    setPdfDialogOpen(true);
    setPdfName(initPdfName + " " + defaultFileName);

    if (
      exportSource === "Dashboard-Records" ||
      exportSource === "Dashboard-Deals"
    ) {
      applyOverlay();
    }
    setTimeout(() => {
      if (
        exportSource === "Reports" ||
        exportSource === "Dashboard-Records" ||
        exportSource === "Dashboard-Deals"
      )
        setActionToPdf(true);
    }, 1000);
  };

  const preparePdf = () => {
    if (pdfName === "") {
      displaySnackbar("error", "Please enter file name");
    } else if (exportSource === "Reports") {
      prepareReportPdf();
    } else if (exportSource === "Records") {
      prepareRecordsPdf();
    } else if (exportSource === "Dashboard-Deals") {
      if (downloadType === "Chart") {
        prepareDashboardPdf();
      } else {
        prepareDealsPdf();
      }
    } else if (exportSource === "Dashboard-Records") {
      prepareDashboardPdf();
    } else if (exportSource === "Dashboard-Deals" || exportSource === "Deals") {
      prepareDealsPdf();
    }
  };

  const prepareDashboardPdf = () => {
    var pdfOptions = {
      margin: [0.4, 0.1, 0, 0.1], //top, left, buttom, right,
      image: { type: "jpeg", quality: 1 },
      html2canvas: {
        dpi: 192,
        scale: 4,
        letterRendering: true,
        useCORS: true,
      },
      filename: pdfName + ".pdf",
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
    };
    generateDashboardPdf(pdfOptions);
  };

  const generateDashboardPdf = (pdfOptions) => {
    setGeneratingPdf(true);
    html2pdf()
      .from(inputRef.current)
      .set(pdfOptions)
      .save()
      .then(() => {
        setGeneratingPdf(false);
        handlePdfDialogClose();
      })
      .catch((error) => {
        displaySnackbar("error", error.message);
      });
  };

  const setDocHeading = (doc) => {
    doc.setFontSize(14);
    doc.text(
      setupData.businessName,
      doc.internal.pageSize.getWidth() / 2 -
        doc.getTextWidth(setupData.businessName) / 2,
      40
    );
    var headerText = "Records (" + getHeadingDate() + ")";
    doc.text(
      headerText,
      doc.internal.pageSize.getWidth() / 2 - doc.getTextWidth(headerText) / 2,
      60
    );

    doc.setFontSize(10);
    var accountsText =
      "Accounts:   " +
      (setupData.fileFilters[filterIndex].filters.accountValue.find(
        (item) => item === "All"
      )
        ? "All"
        : setupData.fileFilters[filterIndex].filters.accountValue.join(", "));
    doc.text(accountsText, 20, 90);

    var fileName = "File:   " + (config && config.name);
    doc.text(
      fileName,
      doc.internal.pageSize.getWidth() - doc.getTextWidth(fileName) - 20,
      90
    );

    var classText =
      "Class:   " +
      (setupData.fileFilters[filterIndex].filters.classValue.find(
        (item) => item === "All"
      )
        ? "All"
        : setupData.fileFilters[filterIndex].filters.classValue.join(", "));
    doc.text(classText, 20, 105);

    var dateText = "Dated:   " + getFormatedDate(new Date());
    doc.text(
      dateText,
      doc.internal.pageSize.getWidth() - doc.getTextWidth(dateText) - 20,
      105
    );
  };

  const prepareDealsPdf = () => {
    setGeneratingPdf(true);
    const unit = "pt";
    const size = "A4"; // Use A1, A2, A3 or A4
    const orientation = "portrait"; // portrait or landscape
    var pageMargin = 20;

    const doc = new jsPDF(orientation, unit, size);
    setDocHeading(doc);

    ///// table
    var dataPoints = dealFieldsCheck.filter((fc) => fc.enabled);
    //const headers = [dataPoints.map((dp) => _.capitalize(dp.name))];
    const headers = [dataPoints.map((dp) => dp.name)];
    const data = deals.map((elt) =>
      dataPoints.map((dp) =>
        dp.id === "deduction" ||
        dp.id === "total" ||
        dp.id === "tax1" ||
        dp.id === "tax2" ||
        dp.id === "net"
          ? elt[dp.id].toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          : dp.id === "dealDate" ||
            dp.id === "dealCloseDate" ||
            dp.id === "payoutDate"
          ? formatDate(elt[dp.id], setupData)
          : elt[dp.id]
      )
    );
    var totalPagesExp = "{total_pages_count_string}";
    const tax1 = setupData.taxCollection[0].name;
    const tax2 = setupData.taxCollection[1].name;
    let content = {
      columnStyles: getColumnStyles(headers),
      didParseCell: function (cellObj, data) {
        if (
          cellObj.cell.raw === "Net" ||
          cellObj.cell.raw === "Total" ||
          cellObj.cell.raw === "total" ||
          cellObj.cell.raw === "Deductions" ||
          cellObj.cell.raw.toLowerCase() === tax1.toLowerCase() ||
          cellObj.cell.raw.toLowerCase() === tax2.toLowerCase()
        ) {
          cellObj.cell.styles.halign = "right";
        }
      },
      startY: 130,
      margin: pageMargin,
      head: headers,
      body: data,
      didDrawPage: function (data) {
        // Footer
        var str = "Page " + doc.internal.getNumberOfPages();
        // Total page number plugin only available in jspdf v1.0+
        if (typeof doc.putTotalPages === "function") {
          str = str + " of " + totalPagesExp;
        }
        doc.setFontSize(10);

        // jsPDF 1.4+ uses getWidth, <1.4 uses .width
        var pageSize = doc.internal.pageSize;
        var pageHeight = pageSize.height
          ? pageSize.height
          : pageSize.getHeight();
        doc.text(str, data.settings.margin.left, pageHeight - 10);
      },
    };

    doc.autoTable(content);
    if (typeof doc.putTotalPages === "function") {
      doc.putTotalPages(totalPagesExp);
    }
    doc.save("report.pdf", { returnPromise: true }).then(() => {
      setGeneratingPdf(false);
      setPdfDialogOpen(false);
      handlePdfDialogClose();
    });
  };

  const prepareRecordsPdf = () => {
    setGeneratingPdf(true);

    const unit = "pt";
    const size = "A4"; // Use A1, A2, A3 or A4
    const orientation = "portrait"; // portrait or landscape
    var pageMargin = 20;

    const doc = new jsPDF(orientation, unit, size);
    setDocHeading(doc);
    ///// table
    var dataPoints = fieldsCheck.filter((fc) => fc.enabled);
    //const headers = [dataPoints.map((dp) => _.capitalize(dp.name))];
    const headers = [dataPoints.map((dp) => dp.name)];
    let filteredRecords = getRecordsForPDF();
    const data = filteredRecords.map((elt) =>
      dataPoints.map((dp) =>
        dp.id === "total" ||
        dp.id === "tax1" ||
        dp.id === "tax2" ||
        dp.id === "net"
          ? elt[dp.id].toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          : dp.id === "date"
          ? formatDate(elt[dp.id], setupData)
          : elt[dp.id]
      )
    );
    var totalPagesExp = "{total_pages_count_string}";
    const tax1 = setupData.taxCollection[0].name.toLowerCase();
    const tax2 = setupData.taxCollection[1].name.toLowerCase();
    let content = {
      columnStyles: getColumnStyles(headers),
      didParseCell: function (cellObj, data) {
        if (
          cellObj.cell.raw === "Net" ||
          cellObj.cell.raw === "Total" ||
          cellObj.cell.raw === "total" ||
          cellObj.cell.raw.toLowerCase() === tax1.toLowerCase() ||
          cellObj.cell.raw.toLowerCase() === tax2.toLowerCase()
        ) {
          cellObj.cell.styles.halign = "right";
        }
      },
      startY: 130,
      margin: pageMargin,
      head: headers,
      body: data,
      didDrawPage: function (data) {
        // Footer
        var str = "Page " + doc.internal.getNumberOfPages();
        // Total page number plugin only available in jspdf v1.0+
        if (typeof doc.putTotalPages === "function") {
          str = str + " of " + totalPagesExp;
        }
        doc.setFontSize(10);

        // jsPDF 1.4+ uses getWidth, <1.4 uses .width
        var pageSize = doc.internal.pageSize;
        var pageHeight = pageSize.height
          ? pageSize.height
          : pageSize.getHeight();
        doc.text(str, data.settings.margin.left, pageHeight - 10);
      },
    };

    doc.autoTable(content);
    if (typeof doc.putTotalPages === "function") {
      doc.putTotalPages(totalPagesExp);
    }
    doc.save("report.pdf", { returnPromise: true }).then(() => {
      setGeneratingPdf(false);
      setPdfDialogOpen(false);
    });
  };

  const getColumnStyles = (headers) => {
    var columnStyles = {};
    for (var i = 0; i < headers[0].length; i++) {
      const heading = headers[0][i].toLowerCase();
      const tax1 = setupData.taxCollection[0].name.toLowerCase();
      const tax2 = setupData.taxCollection[1].name.toLowerCase();
      if (
        heading === "total" ||
        heading === "net" ||
        heading === "deductions" ||
        heading === tax1 ||
        heading === tax2
      ) {
        columnStyles[i] = { halign: "right" };
      }
    }
    return columnStyles;
  };

  const prepareReportPdf = () => {
    var pdfOptions = {
      //margin: [0.5, 0.1, 0, 0.1], //top, left, buttom, right,
      image: { type: "jpeg", quality: 1 },
      filename: pdfName + ".pdf",
      html2canvas: {
        dpi: 192,
        scale: 4,
        letterRendering: true,
        useCORS: true,
      },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
    };
    generateReportPdf(pdfOptions);
  };

  const generateReportPdf = (pdfOptions) => {
    setGeneratingPdf(true);
    html2pdf()
      .from(inputRef.current)
      .set(pdfOptions)
      .save()
      .then(() => {
        setGeneratingPdf(false);
        handlePdfDialogClose();
      })
      .catch((error) => {
        displaySnackbar("error", error.message);
      });
  };

  const getHeadingDate = () => {
    const filters = setupData.fileFilters[filterIndex].filters;
    if (filters.dateComparatorValue === "All") {
      return "All Dates";
    } else if (filters.dateComparatorValue === "Between") {
      return (
        getFormatedDate(filters.selectedDate1) +
        " To " +
        getFormatedDate(filters.selectedDate2)
      );
    } else if (filters.dateComparatorValue === "On") {
      return getFormatedDate(filters.selectedDate1);
    } else if (filters.dateComparatorValue === "Before") {
      return "Before: " + getFormatedDate(filters.selectedDate1);
    } else if (filters.dateComparatorValue === "After") {
      return "After: " + getFormatedDate(filters.selectedDate1);
    }
  };

  const handlePdfDialogClose = () => {
    setPdfDialogOpen(false);
    if (
      exportSource === "Reports" ||
      exportSource === "Dashboard-Records" ||
      exportSource === "Dashboard-Deals"
    )
      setActionToPdf(false);
    if (
      exportSource === "Dashboard-Records" ||
      exportSource === "Dashboard-Deals"
    )
      removeOveraly();
  };

  const handlePdfNameChange = (event) => {
    setPdfName(event.target.value);
  };

  const onCheckKeyDown = (event) => {
    if (event.key === "Enter") {
      preparePdf();
    }
  };

  const getFormatedDate = (_date) => {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    let [month, date, year] = new Date(_date)
      .toLocaleDateString("en-US")
      .split("/");
    return monthNames[month - 1] + " " + date + ", " + year;
  };

  const displaySnackbar = (type, message) => {
    setSnackbarType(type);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const filtersActive = () => {
    const filters = setupData.fileFilters[filterIndex].filters;
    if (
      filters.accountValue.find((account) => account === "All") &&
      filters.classValue.find((_class) => _class === "All") &&
      filters.categoryValue.find((category) => category === "All") &&
      filters.dateComparatorValue === "All" &&
      filters.transactionType === "All" &&
      filters.rec === "All"
    ) {
      return false;
    }
    return true;
  };

  const clearFilters = () => {
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.rec = "All";
    setup.fileFilters[filterIndex].filters.dateComparatorValue = "All";
    setup.fileFilters[filterIndex].filters.transactionType = "All";
    setup.fileFilters[filterIndex].filters = updateFilterProperties(
      setup.fileFilters[filterIndex].filters,
      setupData
    );
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
    dispatch(updateTempFilters(null));
  };

  const handleDateComparatorValue = (event) => {
    const dateComparator = event.target.value;
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.dateComparatorValue = dateComparator;
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
    dispatch(updateTempFilters(null));
  };

  const handleDate1Change = (date) => {
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.selectedDate1 = date.toDateString();
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
    dispatch(updateTempFilters(null));
  };

  const handleDate2Change = (date) => {
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.selectedDate2 = date.toDateString();
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
    dispatch(updateTempFilters(null));
  };

  const handleChangeRec = (event) => {
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.rec = event.target.value;
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
    dispatch(updateTempFilters(null));
  };

  const handleChangeTransactionType = (event) => {
    selectThisTransactionType(event.target.value);
  };

  const selectThisTransactionType = (tType) => {
    //dispatch(updateCollapse(records, true));
    let categories = ["All"];
    let merged = mergeCategories(tType, setupData);
    for (var i = 0; i < merged.length; i++) {
      categories.push(merged[i].name);
    }
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.transactionType = tType;
    setup.fileFilters[filterIndex].filters.categoryValue = categories;
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
    dispatch(updateTempFilters(null));
  };

  const addRecordClickHandler = () => {
    handleCloseDealRecordButton();
    handleRecordDialog("general");
  };

  const addDealClickHandler = () => {
    handleCloseDealRecordButton();
    handleRecordDialog("deal");
  };

  const handleRecordDialog = (recordType) => {
    if (user && user.subscription_status.status === "canceled") {
      basicAlert("Your subscription is canceled.");
    } else {
      setRecordType(recordType);
      setIsNewRecord(true);
      setNewRecordOpen(true);
      setValidationActivated(false);
    }
  };

  /* useKeyboardShortcut(["Alt", "Shift", "N"], addRecordClickHandler, {
    overrideSystem: false,
  }); */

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

  const hideAlert = () => {
    setAlert(null);
  };

  const handleChangeDashboardType = (event) => {
    let value = event.target.value;
    let _config = { ...config };
    _config.activeDashboard = value;
    dispatch(updateFile(_config));
    dispatch(updateActiveMetaFile(_config));
    updateFileMetaData(_config);
  };

  const handleChangeDashboardViewBy = (event) => {
    let value = event.target.value;
    let _config = { ...config };
    _config.dashboardViewby = value;
    dispatch(updateFile(_config));
    dispatch(updateActiveMetaFile(_config));
    updateFileMetaData(_config);
  };

  const handleSearchByChange = (event) => {
    const searchItem = event.target.value;

    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.searchValue = "";
    setup.fileFilters[filterIndex].filters.searchByValue = searchItem;
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
  };

  const handleSearchByComparators = (event) => {
    const searchComparator = event.target.value;
    let setup = cloneObject(setupData);
    setup.fileFilters[
      filterIndex
    ].filters.searchByComparatorsValue = searchComparator;
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
  };

  const handleSearchValueChange = (event) => {
    if (
      setupData.fileFilters[filterIndex].filters.searchByValue === "Description"
    ) {
      //dispatch(updateCollapse(records, true));
    }
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.searchValue = event.target.value;
    dispatch(updateSetup(setup));
  };

  const handleAccountChange = (event) => {
    let account = event.target.value;
    selectThisAccount(account);
  };

  const selectThisAccount = (account) => {
    account = getNormalizedArray(
      account,
      setupData.fileFilters[filterIndex].filters.accountValue,
      setupData.accountCollection
    );
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.accountValue = account;
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);
    dispatch(updateTempFilters(null));
  };

  const handleClassChange = (event) => {
    let _class = event.target.value;
    selectThisClass(_class);
  };

  const selectThisClass = (_class) => {
    //dispatch(updateCollapse(records, true));
    _class = getNormalizedArray(
      _class,
      setupData.fileFilters[filterIndex].filters.classValue,
      setupData.classCollection
    );
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.classValue = _class;
    dispatch(updateSetup(setup));
    updateFiltersOnServer(setup);

    dispatch(updateTempFilters(null));
  };

  const handleCategoryChange = (event) => {
    selectThisCategory(event.target.value);
  };
  const selectThisCategory = (value) => {
    if (value) {
      //dispatch(updateCollapse(records, true));
      let merged = mergeCategories(
        setupData.fileFilters[filterIndex].filters.transactionType,
        setupData
      );
      let category = getNormalizedArray(
        value,
        setupData.fileFilters[filterIndex].filters.categoryValue,
        merged
      );

      let setup = cloneObject(setupData);
      setup.fileFilters[filterIndex].filters.categoryValue = category;
      dispatch(updateSetup(setup));
      updateFiltersOnServer(setup);
      dispatch(updateTempFilters(null));
    }
  };

  const openFilters = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const closeFilters = () => {
    setFilterAnchorEl(null);
  };

  const getCategoriesDropdown = () => {
    const filters = setupData.fileFilters[filterIndex].filters;
    let merged = mergeCategories(filters.transactionType, setupData);
    return (
      <FormControl
        fullWidth
        className={classes.formControlStyle}
        variant="outlined"
        size="small"
      >
        <InputLabel className={classes.selectLabel}>Categories</InputLabel>
        <Select
          multiple
          MenuProps={{
            className: classes.filterSelectMenu,
            anchorOrigin: {
              vertical: "bottom",
              horizontal: "left",
            },
            transformOrigin: {
              vertical: "top",
              horizontal: "left",
            },
            getContentAnchorEl: null,
            autoFocus: false,
          }}
          classes={{
            select: classes.select,
          }}
          value={filters.categoryValue}
          onChange={handleCategoryChange}
          label="Categories"
          renderValue={(selected) =>
            filters.categoryValue.indexOf("All") > -1 ? "All" : selected + ""
          }
        >
          <MenuItem
            classes={{
              root: classes.filterSelectMenuItem,
              selected: classes.filterSelectMenuItemSelected,
            }}
            style={{
              fontWeight: "bold",
            }}
            value="All"
          >
            <Checkbox
              checked={filters.categoryValue.indexOf("All") > -1}
              style={{ marginTop: "-3px" }}
            />
            All
          </MenuItem>
          {merged.map((item, index) => {
            return (
              <MenuItem
                key={index}
                classes={{
                  root: classes.filterSelectMenuItem,
                  selected: classes.filterSelectMenuItemSelected,
                }}
                style={{
                  fontWeight: item.categoryType === "main" ? "bold" : "inherit",
                }}
                value={item.name}
              >
                <Checkbox
                  checked={
                    filters.categoryValue.indexOf(item.name) > -1 ||
                    filters.categoryValue.indexOf("All") > -1
                  }
                  style={{
                    marginTop: "-3px",
                    marginRight: item.categoryType === "sub" ? "10px" : "0px",
                  }}
                />
                {item.name}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const getDropdown = (label, value, func, items, multiple) => {
    return (
      <FormControl
        fullWidth
        className={classes.formControlStyle}
        variant="outlined"
        size="small"
      >
        <InputLabel className={classes.selectLabel}>{label}</InputLabel>
        <Select
          MenuProps={{
            className: classes.filterSelectMenu,
            anchorOrigin: {
              vertical: "bottom",
              horizontal: "left",
            },
            transformOrigin: {
              vertical: "top",
              horizontal: "left",
            },
            getContentAnchorEl: null,
            autoFocus: false,
          }}
          classes={{
            select: classes.select,
          }}
          value={value}
          onChange={func}
          label={label}
          multiple={multiple}
          renderValue={(selected) =>
            value.indexOf("All") > -1 ? "All" : selected + ""
          }
        >
          {label !== "Search by" &&
            label !== "" &&
            label !== "Dashboard" &&
            label !== "View by" && (
              <MenuItem
                classes={{
                  root: classes.filterSelectMenuItem,
                  selected: classes.filterSelectMenuItemSelected,
                }}
                value="All"
              >
                {multiple && (
                  <Checkbox
                    checked={value.indexOf("All") > -1}
                    style={{ marginTop: "-3px" }}
                  />
                )}
                {/* <ListItemText primary="All" /> */}
                All
              </MenuItem>
            )}
          <div
            style={{
              backgroundColor: theme.palette.grey[500],
              height: "2px",
              width: "100%",
            }}
          />
          {label === "Categories" && (
            <ListSubheader
              style={{
                backgroundColor: theme.palette.secondary.main,
                paddingLeft: "5px",
                height: "40px",
              }}
            >
              <Typography
                style={{
                  paddingTop: "10px",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
              >
                Sub Header 1
              </Typography>
            </ListSubheader>
          )}
          {items.map((item, index) => {
            return (
              <MenuItem
                key={index}
                classes={{
                  root:
                    label === "Search by" ||
                    label === "Dashboard" ||
                    label === "View by"
                      ? classes.selectMenuItem
                      : classes.filterSelectMenuItem,
                  selected:
                    label === "Search by" ||
                    label === "Dashboard" ||
                    label === "View by"
                      ? classes.selectMenuItemSelected
                      : classes.filterSelectMenuItemSelected,
                }}
                value={
                  label === "Search by" ||
                  label === "Dashboard" ||
                  label === "View by"
                    ? item
                    : item.name
                }
              >
                {multiple && (
                  <Checkbox
                    checked={
                      value.indexOf(item.name) > -1 || value.indexOf("All") > -1
                    }
                    style={{ marginTop: "-3px" }}
                  />
                )}
                {/* <ListItemText
                  primary={label === "Search by" ? item : item.name}
                /> */}
                {label === "Search by" ||
                label === "Dashboard" ||
                label === "View by"
                  ? item
                  : item.name}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const getTDropdown = (label, value, func, items) => {
    return (
      <FormControl
        fullWidth
        className={classes.formControlStyle}
        style={{ minWidth: "200px" }}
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
          onChange={func}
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

  const getDatePicker = (label, value, func) => {
    var date = new Date(value);
    return (
      <KeyboardDatePicker
        style={{ minWidth: "100px" }}
        fullWidth
        inputVariant="outlined"
        disableToolbar
        format={setupData.dateFormat}
        margin="dense"
        label={label}
        value={date}
        onChange={func}
        InputProps={{
          style: { fontSize: "14px" },
        }}
        InputLabelProps={{
          className: classes.selectLabel,
        }}
        KeyboardButtonProps={{
          "aria-label": "change date",
        }}
      />
    );
  };

  var clearFilterButton = (
    <Button
      onClick={(event) => clearFilters()}
      style={{ marginTop: "2px", marginRight: "10px", color: "red" }}
      color="primary"
      classes={{ endIcon: classes.filterButton }}
      endIcon={<HighlightOffIcon fontSize="small" style={{ color: "red" }} />}
    >
      {matchesXS ? "" : "Clear Filters"}
    </Button>
  );

  var filterButton = (
    <Tooltip title="Filters">
      {matchesXS ? (
        <IconButton
          onClick={(event) => openFilters(event)}
          style={{ padding: 0, marginLeft: 10 }}
        >
          <FilterListIcon color="primary" style={{ fontSize: 24 }} />
        </IconButton>
      ) : (
        <Button
          style={{ height: "40px" }}
          color="primary"
          variant="contained"
          disableElevation
          onClick={(event) => openFilters(event)}
          classes={{ endIcon: classes.filterButton }}
          endIcon={<FilterListIcon fontSize="small" />}
        >
          Filters
        </Button>
      )}
    </Tooltip>
  );

  const handleOpenDealRecordButton = () => {
    if (
      openDealRecordButton &&
      openDealRecordButton.contains(newRecordPoint.current)
    ) {
      setOpenDealRecordButton(null);
    } else {
      //setOpenProfile(event.currentTarget);
      setOpenDealRecordButton(newRecordPoint.current);
      //handleSignOut();
    }
  };

  const handleCloseDealRecordButton = () => {
    setOpenDealRecordButton(null);
  };

  const getAddRecordBtn = () => {
    return (
      <Button
        size="small"
        fullWidth
        variant="contained"
        color="primary"
        startIcon={<AddIcon />}
        onClick={addRecordClickHandler}
        style={{
          width: matchesMD || matchesSM || matchesXS ? "150px" : "150px",
          height: "40px",
          marginTop: "0px",
        }}
      >
        Add Record
      </Button>
    );
  };

  const manageDealsFields = () => {
    let newArray = [...dealFieldsCheck];
    if (config) {
      if (config.taxType === "1 Tax") {
        newArray[6].enabled = true;
        newArray[7].enabled = false;
        newArray[8].enabled = true;
      } else if (config.taxType === "2 Tax") {
        newArray[6].enabled = true;
        newArray[7].enabled = true;
        newArray[8].enabled = true;
      } else if (config.taxType === "No Tax") {
        newArray[6].enabled = false;
        newArray[7].enabled = false;
        newArray[8].enabled = false;
      }
    }
    setDealFieldsCheck(newArray);
  };

  React.useEffect(() => {
    let tax1Options = [
      "Description",
      "Total",
      setupData.taxCollection[0].name,
      "Net",
    ];
    let tax2Options = [
      "Description",
      "Total",
      setupData.taxCollection[0].name,
      setupData.taxCollection[1].name,
      "Net",
    ];
    let noTaxOptions = ["Description", "Total", "Net"];
    if (config) {
      if (config.taxType === "1 Tax") {
        setSearchByItems(tax1Options);
      } else if (config.taxType === "2 Tax") {
        setSearchByItems(tax2Options);
      } else if (config.taxType === "No Tax") {
        setSearchByItems(noTaxOptions);
      }
    }
    manageDealsFields();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, setupData]);

  return (
    <Toolbar
      disableGutters
      style={{
        paddingTop: matchesXS || matchesSM || matchesMD ? "10px" : "0px",
        marginLeft: "10px",
        marginRight: "10px",
        backgroundColor: "white",
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: matchesMD || matchesSM || matchesXS ? "column" : "row",
          gap: "10px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            //justifyContent: "space-between",

            marginLeft: 0,
            marginRight: 0,
          }}
        >
          {activeFileEditable && (
            <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <MuiThemeProvider theme={redTheme}>
                {config && config.ledgerType === "Real Estate Agents" ? (
                  <ButtonGroup
                    variant="contained"
                    color="primary"
                    ref={newRecordPoint}
                  >
                    {getAddRecordBtn()}
                    <Button
                      onClick={handleOpenDealRecordButton}
                      color="primary"
                      size="small"
                    >
                      <ArrowDropDownIcon />
                    </Button>
                  </ButtonGroup>
                ) : (
                  getAddRecordBtn()
                )}
              </MuiThemeProvider>
              {showDashboardSelection && !(matchesSM || matchesXS) && (
                <div style={{ marginLeft: 10, display: "flex" }}>
                  <div style={{ width: "120px", marginRight: 10 }}>
                    {getDropdown(
                      "Dashboard",
                      config.activeDashboard,
                      handleChangeDashboardType,
                      dashboardTypes
                    )}
                  </div>
                  {config.activeDashboard === "Deals" && (
                    <div style={{ width: "130px" }}>
                      {getDropdown(
                        "View by",
                        config.dashboardViewby,
                        handleChangeDashboardViewBy,
                        viewByTypes
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          <div
            style={{
              marginRight: "10px",
              display: matchesMD || matchesSM || matchesXS ? "flex" : "none",
              alignItems: "center",

              /*  marginBottom:
                matchesMD || matchesSM || matchesXS ? "10px" : "inherit", */
            }}
          >
            {filtersActive() && clearFilterButton}
            {filterButton}
          </div>
          <div
            style={{
              display: matchesMD || matchesSM || matchesXS ? "flex" : "none",
            }}
          >
            <Tooltip arrow title={"Download " + initPdfName}>
              <div
                style={{ cursor: "pointer" }}
                onClick={() =>
                  displayPdfDialog("(" + getFormatedDate(new Date()) + ")")
                }
              >
                <img
                  style={{ height: matchesXS ? "24px" : "40px" }}
                  src={fileDownloadIcon}
                  alt=""
                />
              </div>
            </Tooltip>
          </div>
        </div>
        <Divider
          light
          style={{
            marginTop: matchesXS || matchesSM || matchesMD ? "0px" : "0px",
            marginLeft: "-10px",
            marginRight: "-10px",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            margin: "auto",
            width: matchesMD || matchesSM || matchesXS ? "100%" : "600px",
            marginBottom: matchesMD || matchesSM || matchesXS ? "10px" : "0px",
          }}
        >
          <Grid container spacing={1}>
            <Grid item md={4} sm={4} xs={12}>
              {getDropdown(
                "Search by",
                setupData.fileFilters[filterIndex].filters.searchByValue,
                handleSearchByChange,
                searchByItems
              )}
            </Grid>
            {setupData.fileFilters[filterIndex].filters.searchByValue !==
              "Description" && (
              <Grid item md={4} sm={4} xs={6}>
                <FormControl
                  fullWidth
                  className={classes.formControlStyle}
                  variant="outlined"
                  size="small"
                >
                  <Select
                    MenuProps={{
                      className: classes.selectMenu,
                    }}
                    classes={{
                      select: classes.select,
                    }}
                    value={
                      setupData.fileFilters[filterIndex].filters
                        .searchByComparatorsValue
                    }
                    onChange={handleSearchByComparators}
                    input={null}
                  >
                    {searchByComparators.map((searchByComparator, index) => {
                      return (
                        <MenuItem
                          key={index}
                          classes={{
                            root: classes.selectMenuItem,
                            selected: classes.selectMenuItemSelected,
                          }}
                          value={searchByComparator}
                        >
                          {searchByComparator}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              </Grid>
            )}
            <Grid
              item
              lg={
                setupData.fileFilters[filterIndex].filters.searchByValue ===
                "Description"
                  ? 8
                  : 4
              }
              sm={
                setupData.fileFilters[filterIndex].filters.searchByValue ===
                "Description"
                  ? 8
                  : 4
              }
              xs={
                setupData.fileFilters[filterIndex].filters.searchByValue ===
                "Description"
                  ? 12
                  : 6
              }
            >
              <TextField
                fullWidth
                InputProps={{
                  endAdornment: <SearchIcon style={{ fontSize: "20px" }} />,
                  style: { fontSize: "14px" },
                  inputComponent:
                    setupData.fileFilters[filterIndex].filters.searchByValue !==
                    "Description"
                      ? NumberFormatCustom
                      : "input",
                }} // font size of input text
                InputLabelProps={{
                  className: classes.selectLabel,
                }} // font size of input label
                id="outlined-search"
                label="Search"
                type={
                  setupData.fileFilters[filterIndex].filters.searchByValue ===
                  "Description"
                    ? "search"
                    : "inherit"
                }
                variant="outlined"
                size="small"
                value={setupData.fileFilters[filterIndex].filters.searchValue}
                onChange={handleSearchValueChange}
              />
            </Grid>
            {showDashboardSelection && (matchesSM || matchesXS) && (
              <Grid item xs={12}>
                <div style={{ width: "100%", display: "flex" }}>
                  <div style={{ width: "100%", paddingRight: "5px" }}>
                    {getDropdown(
                      "Dashboard",
                      config.activeDashboard,
                      handleChangeDashboardType,
                      dashboardTypes
                    )}
                  </div>
                  {config.activeDashboard === "Deals" && (
                    <div style={{ width: "100%", paddingLeft: "5px" }}>
                      {getDropdown(
                        "View by",
                        config.dashboardViewby,
                        handleChangeDashboardViewBy,
                        viewByTypes
                      )}
                    </div>
                  )}
                </div>
              </Grid>
            )}
          </Grid>
        </div>
        <div
          style={{
            marginRight: "10px",
            display: matchesMD || matchesSM || matchesXS ? "none" : "flex",
            alignItems: "center",
            marginBottom:
              matchesMD || matchesSM || matchesXS ? "10px" : "inherit",
          }}
        >
          {filtersActive() && clearFilterButton}
          {filterButton}
        </div>
        <div
          style={{
            display: matchesMD || matchesSM || matchesXS ? "none" : "flex",
          }}
        >
          <Tooltip arrow title={"Download " + initPdfName}>
            <div
              style={{ cursor: "pointer" }}
              onClick={() =>
                displayPdfDialog("(" + getFormatedDate(new Date()) + ")")
              }
            >
              <img style={{ height: "40px" }} src={fileDownloadIcon} alt="" />
            </div>
          </Tooltip>
        </div>
      </div>
      <Popover
        open={Boolean(filterAnchorEl)}
        anchorEl={filterAnchorEl}
        onClose={closeFilters}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        style={{ zIndex: 1200 }}
      >
        <MuiPickersUtilsProvider utils={DateFnsUtils}>
          <Card variant="outlined" style={{ width: 300 }}>
            <CardHeader>
              <Typography>Filters</Typography>
            </CardHeader>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  {getTDropdown(
                    "Rec",
                    setupData.fileFilters[filterIndex].filters.rec,
                    handleChangeRec,
                    recItems
                  )}
                </Grid>
                <Grid item xs={12}>
                  {getTDropdown(
                    "Date",
                    setupData.fileFilters[filterIndex].filters
                      .dateComparatorValue,
                    handleDateComparatorValue,
                    dateComparators
                  )}
                </Grid>
                {setupData.fileFilters[filterIndex].filters
                  .dateComparatorValue !== "All" && (
                  <Grid item xs={12}>
                    {getDatePicker(
                      setupData.fileFilters[filterIndex].filters
                        .dateComparatorValue === "Between"
                        ? "From Date"
                        : "Date",
                      setupData.fileFilters[filterIndex].filters.selectedDate1,
                      handleDate1Change
                    )}
                  </Grid>
                )}
                {setupData.fileFilters[filterIndex].filters
                  .dateComparatorValue === "Between" && (
                  <Grid item xs={12}>
                    {getDatePicker(
                      "To Date",
                      setupData.fileFilters[filterIndex].filters.selectedDate2,
                      handleDate2Change
                    )}
                  </Grid>
                )}
                <Grid item xs={12}>
                  {getDropdown(
                    "Accounts",
                    setupData.fileFilters[filterIndex].filters.accountValue,
                    handleAccountChange,
                    setupData.accountCollection,
                    true
                  )}
                </Grid>
                <Grid item xs={12}>
                  {getDropdown(
                    "Class",
                    setupData.fileFilters[filterIndex].filters.classValue,
                    handleClassChange,
                    setupData.classCollection,
                    true
                  )}
                </Grid>
                <Grid item xs={12}>
                  {getTDropdown(
                    "Transaction Type",
                    setupData.fileFilters[filterIndex].filters.transactionType,
                    handleChangeTransactionType,
                    transactionTypeItems
                  )}
                </Grid>

                <Grid item xs={12}>
                  {getCategoriesDropdown()}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </MuiPickersUtilsProvider>
      </Popover>
      {alert}
      {pdfDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={pdfDialogOpen}
          onClose={handlePdfDialogClose}
        >
          <DialogTitle>
            Download Report
            <div className={classes.headerBtns}>
              <IconButton
                onClick={handlePdfDialogClose}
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
              //style={{ height: "100%" }}
              justify="center"
              spacing={2}
              //direction="column"
            >
              <Grid item xs={12}>
                <TextField
                  variant="outlined"
                  InputProps={{
                    style: { fontSize: "14px" },
                  }}
                  InputLabelProps={{
                    className: classes.selectLabel,
                  }}
                  autoFocus
                  label="File Name"
                  margin="dense"
                  fullWidth
                  value={pdfName}
                  onChange={handlePdfNameChange}
                  onKeyDown={(event) => onCheckKeyDown(event)}
                />
              </Grid>
              {config.ledgerType === "Real Estate Agents" &&
                exportSource === "Dashboard-Deals" && (
                  <Grid item xs={12}>
                    <FormControl component="fieldset">
                      <RadioGroup
                        row
                        aria-label="Download Type"
                        value={downloadType}
                        onChange={handleDownloadTypeChange}
                      >
                        <FormControlLabel
                          value="Chart"
                          control={<Radio />}
                          label="Chart"
                        />
                        <FormControlLabel
                          value="Table"
                          control={<Radio />}
                          label="Table"
                        />
                      </RadioGroup>
                    </FormControl>
                  </Grid>
                )}
            </Grid>
          </DialogContent>
          <DialogActions style={{ marginTop: "10px" }}>
            <Button onClick={handlePdfDialogClose} color="primary">
              Cancel
            </Button>
            <div style={{ position: "relative" }}>
              <Button
                onClick={preparePdf}
                color="primary"
                style={{ height: "35px" }}
              >
                {!generatingPdf ? "Download" : ""}
              </Button>
              {generatingPdf && (
                <CircularProgress
                  size={24}
                  color="primary"
                  style={{ position: "absolute", left: "15px", top: "5px" }}
                  //classes={{ colorPrimary: classes.setupLoader }}
                />
              )}
            </div>
          </DialogActions>
        </Dialog>
      )}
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
      <Popover
        open={Boolean(openDealRecordButton)}
        anchorEl={openDealRecordButton}
        onClose={handleCloseDealRecordButton}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        classes={{
          paper: classes.popoverStyle,
        }}
        style={{ marginTop: 5 }}
      >
        <MuiThemeProvider theme={redTheme}>
          <Button
            size="small"
            fullWidth
            variant="contained"
            color="secondary"
            startIcon={<ThumbUpIcon />}
            classes={{ label: classes.dealButton }}
            style={{
              width: matchesMD || matchesSM || matchesXS ? "194px" : "194px",
              height: "40px",
            }}
            onClick={addDealClickHandler}
          >
            Add A Deal
          </Button>
        </MuiThemeProvider>
      </Popover>
    </Toolbar>
  );
}

function NumberFormatCustom(props) {
  const { inputRef, onChange, ...other } = props;

  return (
    <NumberFormat
      {...other}
      getInputRef={inputRef}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      thousandSeparator
      isNumericString
      decimalScale={2}
      fixedDecimalScale={true}
    />
  );
}

NumberFormatCustom.propTypes = {
  inputRef: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
};
