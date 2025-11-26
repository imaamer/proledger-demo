import React, { useState } from "react";
import PropTypes from "prop-types";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import Grid from "@material-ui/core/Grid";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import Autocomplete, {
  createFilterOptions,
} from "@material-ui/lab/Autocomplete";
import TextField from "@material-ui/core/TextField";
import Checkbox from "@material-ui/core/Checkbox";
import { useTheme, makeStyles } from "@material-ui/core/styles";
import FormGroup from "@material-ui/core/FormGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Typography from "@material-ui/core/Typography";
import IconButton from "@material-ui/core/IconButton";
import Chip from "@material-ui/core/Chip";
import Tooltip from "@material-ui/core/Tooltip";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import NumberFormat from "react-number-format";
import Backdrop from "@material-ui/core/Backdrop";
import ReactPlayer from "react-player/youtube";
import Stepper from "@material-ui/core/Stepper";
import Step from "@material-ui/core/Step";
import StepLabel from "@material-ui/core/StepLabel";
//import ListSubheader from "@material-ui/core/ListSubheader";
import firebase from "firebase/app";
import "firebase/analytics";
import DateFnsUtils from "@date-io/date-fns";
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from "@material-ui/pickers";

//import ImagePreview from "./ImagePreview";
import NewRecordAmountList from "./NewRecordAmountList";
import RepeatRecords from "./RepeatRecords";
import DealDetails from "./DealDetails";

//// store
import { useSelector, useDispatch } from "react-redux";
import {
  updateRecords,
  updateActivityTime,
  addRecords,
  updateSetup,
} from "store/actions";
import {
  addRecordsOnServer,
  updateRecordsOnServer,
  updateSetupOnServer,
  getUploadSignedUrl,
  uploadImage,
  getDownloadUrl,
  deleteImage,
} from "store/actions/api";

///// icons
import Send from "@material-ui/icons/Send";
import Save from "@material-ui/icons/Save";
import CloseIcon from "@material-ui/icons/Close";
import DeleteIcon from "@material-ui/icons/Delete";
import BookmarkIcon from "@material-ui/icons/Bookmark";
import BookmarkBorderIcon from "@material-ui/icons/BookmarkBorder";
import AttachmentIcon from "@material-ui/icons/Attachment";
import RepeatIcon from "@material-ui/icons/Repeat";
import NavBeforeIcon from "@material-ui/icons/NavigateBefore";
import NavNextIcon from "@material-ui/icons/NavigateNext";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";
import CircularProgress from "@material-ui/core/CircularProgress";

//// style sheets
import styles from "assets/jss/proledger/views/newRecordStyle.js";

//// processor
import {
  mergeCategories,
  cloneObject,
  calculateRecords,
  calculateNet,
} from "processor/dataProcessor";

const useStyles = makeStyles(styles);

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

const filter = createFilterOptions();

export default function NewRecord(props) {
  const dispatch = useDispatch();
  const classes = useStyles();
  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));
  const matchesLG = useMediaQuery(theme.breakpoints.up("lg"));
  const matchesXL = useMediaQuery(theme.breakpoints.up("xl"));
  const [dialogTitle, setDialogTitle] = useState("Add New Record");
  const {
    newRecordOpen,
    setNewRecordOpen,
    isNewRecord,
    activeRecord,
    setActiveRecord,
    validationActivated,
    setValidationActivated,
    deleteSelectedRecords,
    setParentSnackbarMessage,
    setParentSnackbarOpen,
    setParentSnackbarType,
    recordType,
    setRecordType,
  } = props;
  let dcRef = React.createRef();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("error");
  const [repeatRecordOpen, setRepeatRecordOpen] = useState(false);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);
  const recData = ["Done", "No Receipt", "Foreign $$"];

  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const setupData = useSelector((state) => state.setupDataReducer);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const currentRecords = useSelector((state) => state.currentRecords);
  const user = useSelector((state) => state.user.data);
  const activeFileEditable = useSelector((state) => state.activeFileEditable);
  const [recordLoading, setRecordLoading] = useState(false);
  const transactionTypes = [
    "Expense",
    "Cost of Goods Sold",
    "Income",
    "Transfer",
  ];
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState({
    id: "0",

    type: "",
    name: "",
    src: null,
  });

  const [subRecordValidated, setSubRecordValidated] = useState(false);
  var [selectedSubRecord, setSelectedSubRecord] = useState({
    id: "",
    rec: "",
    class: "",
    transactionType: "Expense",
    category: "",
    description: "",
    total: 0,
    taxes: [
      { id: 0, name: "GST/HST", value: 0, adjustment: 0, selected: true },
      { id: 1, name: "PST", value: 0, adjustment: 0, selected: true },
    ],
    net: 0,
  });
  const emptyRecord = {
    id: new Date().getTime(),
    rec: "Select",
    date: localStorage.getItem("proledger-last-date")
      ? new Date(Number(localStorage.getItem("proledger-last-date"))).getTime()
      : new Date().getTime(),

    bookmark: false,
    subRecords: [
      {
        id: "",
        class: "",
        account: "",
        transactionType: "Expense",
        category: "",
        description: "",
        taxIncluded: true,
        total: 0,
        taxes: [
          { id: 0, name: "GST/HST", value: 0, adjustment: 0, selected: true },
          { id: 1, name: "PST", value: 0, adjustment: 0, selected: true },
        ],
        net: 0,
      },
    ],
    class: "",
    category: "",
    account: "",
    description: "",
    total: 0,
    tax1: 0,
    tax2: 0,
    net: 0,
    attachments: [],
    collapseIn: true,
    recordType: "general", ////// general, deal
    propertyDealDetails: {
      propertyAddress: "",
      dealDate: null,
      dealCloseDate: null,
      payoutDate: null,
      dealStatus: "Outstanding", ///// Outstanding, Paid
      client1: { name: "", email: "", phone: "" },
      client2: { name: "", email: "", phone: "" },
      notes: "",
    },
  };
  const [newRecord, setNewRecord] = useState({});
  const taxOptions = ["Incl. Tax", "Excl. Tax"];
  const [totalValue, setTotalValue] = useState(0);

  const [repeatingDates, setRepeatingDates] = useState([]);
  const [taxAdjustDialogOpen, setTaxAdjustDialogOpen] = useState(false);
  const [backdropOpen, setBackdropOpen] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [showIFrame, setShowIFrame] = useState(false);
  const [newAttachments, setNewAttachments] = useState([]);
  const [deletedAttachments, setDeletedAttachments] = useState([]);
  const [grossFigures, setGrossFigures] = useState({
    income: [0, 0, 0, 0],
    expense: [0, 0, 0, 0],
    transferIn: [0, 0, 0, 0],
    transferOut: [0, 0, 0, 0],
    grossIncome: 0,
    displayMode: [0, 0, 0, 0, 0],
    netTax1: 0,
    netTax2: 0,
  });
  const [currentContent, setCurrentContent] = useState(0); //// 0 => deal, 1 => record

  const [dealValidationActivated, setDealValidationActivated] = useState(false);

  let attachmentUploadIndex = 0;

  let fileInput = React.createRef();

  const goToPreviousRecord = () => {
    let index = getCurrentRecordIndex();
    if (index > 0) setActiveRecord(currentRecords[index - 1]);
  };

  const goToNextRecord = () => {
    let index = getCurrentRecordIndex();
    if (index < currentRecords.length - 1)
      setActiveRecord(currentRecords[index + 1]);
  };

  const adjustmentTaxButtonClicked = () => {
    setTaxAdjustDialogOpen(true);
  };

  const repeatRecordBtnClicked = () => {
    setRepeatRecordOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const handleDialogClose = () => {
    setNewRecordOpen(false);
  };

  const normalizeRecord = (updatedRecord) => {
    let _newRecord = cloneObject(updatedRecord);
    for (var i = 0; i < updatedRecord.subRecords.length; i++) {
      if (checkUniqueEntries(updatedRecord, "account")) {
        _newRecord.account = updatedRecord.subRecords[0].account;
      } else {
        _newRecord.account = "--- Split Invoice ---";
      }
      /////////////////
      if (checkUniqueEntries(updatedRecord, "class")) {
        _newRecord.class = updatedRecord.subRecords[0].class;
      } else {
        _newRecord.class = "--- Split Invoice ---";
      }
      ////////////////
      if (checkUniqueEntries(updatedRecord, "category")) {
        _newRecord.category = updatedRecord.subRecords[0].category;
      } else {
        _newRecord.category = "--- Split Invoice ---";
      }
      /////////////////
      if (checkUniqueEntries(updatedRecord, "description")) {
        _newRecord.description = updatedRecord.subRecords[0].description;
      } else {
        _newRecord.description = "--- Split Invoice ---";
      }
    }
    setNewRecord(_newRecord);
    return _newRecord;
  };

  const checkUniqueEntries = (record, property) => {
    var propertyCheck = record.subRecords[0][property];
    for (var i = 0; i < record.subRecords.length; i++) {
      if (propertyCheck !== record.subRecords[i][property]) {
        return false;
      }
    }
    return true;
  };

  const verifyRequiredDealProps = () => {
    if (
      newRecord.propertyDealDetails &&
      (newRecord.propertyDealDetails.propertyAddress === "" ||
        !newRecord.propertyDealDetails.dealDate)
    ) {
      return false;
    }
    return true;
  };

  const handleDialogSubmit = () => {
    if (recordType === "deal" && currentContent === 0) {
      setDealValidationActivated(true);
      if (verifyRequiredDealProps()) {
        setCurrentContent(1);
      } else {
        promptUser("Please enter required fields", "error", "current");
      }
    } else {
      handleDescriptionChange(
        null,
        document.getElementById("description").value
      );
      setValidationActivated(true);
      if (!subRecordValidated) {
        promptUser("Missing Transaction Entries", "error", "current");
      } else {
        setRecordLoading(true);
        if (newAttachments.length === 0 && deletedAttachments.length === 0) {
          let _newRecord = normalizeRecord(newRecord);
          if (isNewRecord) {
            addNewRecord(_newRecord);
          } else {
            updateRecord(_newRecord);
          }
        } else if (newAttachments.length > 0) {
          uploadAttachmentOnServer();
        } else if (deletedAttachments.length > 0) {
          deleteAttachmentOnServer();
        }
      }
    }
  };

  const addNewRecord = (_newRecord) => {
    let newRecords = [];
    newRecords.push(cloneObject(_newRecord));
    for (var i = 0; i < repeatingDates.length; i++) {
      let repeatingRecord = cloneObject(_newRecord);
      repeatingRecord.id = repeatingDates[i].id;
      repeatingRecord.date = repeatingDates[i].date.getTime();
      newRecords.push(repeatingRecord);
    }

    addRecordsOnServer(newRecords, config.file_id)
      .then((response) => {
        dispatch(updateActivityTime(new Date().getTime()));
        dispatch(addRecords(response.data));
        //dispatch(addRecords(newRecords));
        setValidationActivated(false);
        setDealValidationActivated(false);
        setActiveRecord(null);
        setNewAttachments([]);
        setDeletedAttachments([]);
        attachmentUploadIndex = 0;
        promptUser("New Record Added", "success", "current");
        if (recordType === "deal") {
          emptyRecord.recordType = "deal";
          setCurrentContent(0);
        }

        setNewRecord(emptyRecord);
        setDialogTitle("Add New Record");
        setSubRecord(emptyRecord.subRecords[0]);
        updateCalculatedRecords(emptyRecord);
        setRecordLoading(false);
        logAnalytics();
      })
      .catch((error) => {
        promptUser(error.message, "error", "current");
        setRecordLoading(false);
      });
  };

  const logAnalytics = () => {
    firebase.analytics().logEvent("record_added");
  };

  const updateRecord = (_newRecord) => {
    updateRecordsOnServer([{ ..._newRecord }])
      .then((response) => {
        dispatch(updateRecords([{ ..._newRecord }]));
        dispatch(updateActivityTime(new Date().getTime()));
        promptUser("Record Updated", "success", "parent");
        setNewRecordOpen(false);
        //setRecordLoading(false);
      })
      .catch((error) => {
        promptUser(error.message, "error", "current");
        setRecordLoading(false);
      });
  };

  const promptUser = (message, type, container) => {
    if (container === "parent") {
      setParentSnackbarMessage(message);
      setParentSnackbarType(type);
      setParentSnackbarOpen(true);
    } else if (container === "current") {
      setSnackbarMessage(message);
      setSnackbarType(type);
      setSnackbarOpen(true);
    }
  };

  const handleDateChange = (date) => {
    localStorage.setItem("proledger-last-date", date.getTime());

    setNewRecord({ ...newRecord, date: date.getTime() });
  };

  const handleRecChange = (event) => {
    let value = event.target.value;
    setNewRecord({ ...newRecord, rec: value });
  };
  const handleAccountChange = (event) => {
    let value = event.target.value;
    selectThisAccount(value);
  };

  const handleChangeInTaxOptions = (event) => {
    let value = event.target.value;
    selectedSubRecord.taxIncluded = value === "Incl. Tax" ? true : false;
    let record = { ...newRecord };
    record.subRecords.map((subRecord, index) => {
      if (subRecord.id === selectedSubRecord.id) {
        subRecord.taxIncluded = value === "Incl. Tax" ? true : false;
      }
      return subRecord;
    });
    setNewRecord(record);
    updateTotalValueChange(totalValue);
  };

  const selectThisAccount = (value) => {
    if (value === "Receivable") {
      selectThisClass("");
    }
    //setNewRecord({ ...newRecord, account: value });
    selectedSubRecord.account = value;
    let newSubRecords = [];
    for (var i = 0; i < newRecord.subRecords.length; i++) {
      if (newRecord.subRecords[i].id === selectedSubRecord.id) {
        newSubRecords.push(selectedSubRecord);
      } else {
        newSubRecords.push(newRecord.subRecords[i]);
      }
    }
    setNewRecord({ ...newRecord, subRecords: newSubRecords });
  };

  const handleClassChange = (event) => {
    let value = event.target.value;
    selectThisClass(value);
  };

  const selectThisClass = (value) => {
    selectedSubRecord.class = value;
    if (value === "Personal") {
      selectedSubRecord.taxes[0].selected = false;
      selectedSubRecord.taxes[1].selected = false;
    } else {
      selectedSubRecord.taxes[0].selected = true;
      selectedSubRecord.taxes[1].selected = true;
    }
    let newSubRecords = [];
    for (var i = 0; i < newRecord.subRecords.length; i++) {
      if (newRecord.subRecords[i].id === selectedSubRecord.id) {
        newSubRecords.push(selectedSubRecord);
      } else {
        newSubRecords.push(newRecord.subRecords[i]);
      }
    }
    var _record = { ...newRecord };
    _record.subRecords = newSubRecords;
    _record = calculateRecords(_record, setupData, config);

    setNewRecord(_record);
  };

  const handleCategoryChange = (event) => {
    let value = event.target.value;
    selectThisCategory(value);
  };

  const getCorrectAccount = (defaultAccount) => {
    const searchedAccount = setupData.accountCollection.find(
      (accountObj) => accountObj.name === defaultAccount
    );
    if (searchedAccount) {
      return defaultAccount;
    } else {
      return "";
    }
  };

  const selectThisCategory = (value) => {
    let newRecordStr = JSON.stringify(newRecord);
    let _newRecord = JSON.parse(newRecordStr);
    selectedSubRecord.category = value;
    let setupCategory = getSetupCategory(value);
    if (setupCategory) {
      selectedSubRecord.account = getCorrectAccount(
        setupCategory.defaultAccount
      );
      selectedSubRecord.class = setupCategory.defaultClass;

      if (selectedSubRecord.class === "Personal") {
        selectedSubRecord.taxes[0].selected = false;
        selectedSubRecord.taxes[1].selected = false;
        selectedSubRecord.taxes[0].value = 0;
        selectedSubRecord.taxes[1].value = 0;
        selectedSubRecord.taxes[0].adjustment = 0;
        selectedSubRecord.taxes[1].adjustment = 0;
      } else {
        selectedSubRecord.taxes[0].selected = setupCategory.defaultTaxes[0];
        selectedSubRecord.taxes[1].selected = setupCategory.defaultTaxes[1];
      }
    }
    let newSubRecords = [];
    for (var i = 0; i < newRecord.subRecords.length; i++) {
      if (newRecord.subRecords[i].id === selectedSubRecord.id) {
        newSubRecords.push(selectedSubRecord);
      } else {
        newSubRecords.push(newRecord.subRecords[i]);
      }
    }
    _newRecord.subRecords = newSubRecords;
    setNewRecord(_newRecord);
    updateCalculatedRecords(_newRecord);
  };

  const getSetupCategory = (value) => {
    let setupCategories = mergeCategories(
      selectedSubRecord.transactionType,
      setupData
    );

    let category = setupCategories.find((cat) => {
      return cat.name === value;
    });

    return category;
  };

  const handleTransactionTypeChange = (event) => {
    let value = event.target.value;
    selectedSubRecord.transactionType = value;
    let newSubRecords = [];
    for (var i = 0; i < newRecord.subRecords.length; i++) {
      if (newRecord.subRecords[i].id === selectedSubRecord.id) {
        newSubRecords.push(selectedSubRecord);
      } else {
        newSubRecords.push(newRecord.subRecords[i]);
      }
    }
    setNewRecord({ ...newRecord, subRecords: newSubRecords });

    selectThisCategory("");
    selectThisClass("");
    if (value === "Income" && selectedSubRecord.account === "Payable") {
      selectThisAccount("");
    } else if (
      (value === "Cost of Goods Sold" || value === "Expense") &&
      selectedSubRecord.account === "Receivable"
    ) {
      selectThisAccount("");
    } else if (
      value === "Transfer" &&
      (selectedSubRecord.account === "Receivable" ||
        selectedSubRecord.account === "Payable")
    ) {
      selectThisAccount("");
    }
  };

  const saveSetupData = (updatedSetup) => {
    updateSetupOnServer(updatedSetup)
      .then((response) => {
        if (response.status === 201) {
          dispatch(updateSetup(updatedSetup));
        } else {
        }
      })
      .catch((error) => {});
  };

  const addNewDescriptionToSetup = (value) => {
    var setup = cloneObject(setupData);
    setup.descriptionCollection.unshift(value);
    saveSetupData(setup);
  };

  const handleDescriptionChange = (event, value) => {
    if (value) {
      if (value.search('Add "') !== -1) {
        value = value.slice(5);
        value = value.slice(0, -1);
        var _date = new Date();
        let newDescription = {
          id: _date.getTime().toString(),
          name: value,
          categoryTags: [],
        };
        if (selectedSubRecord.category !== "") {
          newDescription.categoryTags.push({
            id: _date.getTime().toString(),
            type: selectedSubRecord.transactionType,
            category: selectedSubRecord.category,
          });
        }
        addNewDescriptionToSetup(newDescription);
      }
    }
    selectedSubRecord.description = value;
    let newSubRecords = [];
    for (var i = 0; i < newRecord.subRecords.length; i++) {
      if (newRecord.subRecords[i].id === selectedSubRecord.id) {
        newSubRecords.push(selectedSubRecord);
      } else {
        newSubRecords.push(newRecord.subRecords[i]);
      }
    }

    setNewRecord({ ...newRecord, subRecords: newSubRecords });
  };

  const handleTotalOnBlur = (event) => {
    if (event.target.value === "") {
      updateTotalValueChange(parseFloat("0"));
    }
  };

  const handleTotalFocus = (event) => {
    event.preventDefault();
    const { target } = event;
    //const extensionStarts = target.value.lastIndexOf(".");
    target.focus();
    target.setSelectionRange(0, target.value.length);
  };

  const handleTotalValueChange = (event) => {
    let value = 0;
    /* if (event.target.value === "") {
      value = 0;
    } else {
      value = parseFloat(event.target.value);
    } */
    value = parseFloat(event.target.value);
    updateTotalValueChange(value);
  };

  const updateTotalValueChange = (value) => {
    setTotalValue(value);
    if (selectedSubRecord.taxIncluded) {
      selectedSubRecord.total = value;
    } else {
      selectedSubRecord.total = calculateTotalFromNet(
        value,
        selectedSubRecord.taxes
      );
    }

    let newSubRecords = [];
    for (var i = 0; i < newRecord.subRecords.length; i++) {
      if (newRecord.subRecords[i].id === selectedSubRecord.id) {
        newSubRecords.push(selectedSubRecord);
      } else {
        newSubRecords.push(newRecord.subRecords[i]);
      }
    }
    var record = { ...newRecord };
    record.subRecords = newSubRecords;
    updateCalculatedRecords(record);
  };

  const handleSelectedTaxChange = (event) => {
    let taxName = event.target.name;
    let selected = event.target.checked;

    for (var i = 0; i < selectedSubRecord.taxes.length; i++) {
      let tax = selectedSubRecord.taxes[i];
      if (tax.name === taxName) {
        tax.selected = selected;
      }
    }

    ///////////////////
    if (selectedSubRecord.taxIncluded) {
      selectedSubRecord.total = totalValue;
    } else {
      selectedSubRecord.total = calculateTotalFromNet(
        totalValue,
        selectedSubRecord.taxes
      );
    }
    ///////////////////
    let newSubRecords = [];
    let record = { ...newRecord };
    for (var j = 0; j < newRecord.subRecords.length; j++) {
      if (newRecord.subRecords[j].id === selectedSubRecord.id) {
        newSubRecords.push(selectedSubRecord);
      } else {
        newSubRecords.push(newRecord.subRecords[j]);
      }
    }
    setNewRecord({ ...newRecord, subRecords: newSubRecords });
    updateCalculatedRecords(record);
  };

  const handleAttachmentClick = (attachment) => {
    setImageLoading(true);
    if (attachment.type === "application/pdf") {
      setShowIFrame(true);
    } else {
      setShowIFrame(false);
    }
    setPreviewOpen(true);
    if (attachment.srcType === "file") {
      let reader = new FileReader();
      reader.onloadend = () => {
        setPreviewData({ name: attachment.name, src: reader.result });
      };
      reader.readAsDataURL(attachment.src);
    } else {
      getDownloadUrl([attachment.key]).then((response) => {
        setBackdropOpen(false);
        setPreviewData({ name: attachment.name, src: response.data.url[0] });
      });
    }
  };

  const imageLoaded = () => {
    setImageLoading(false);
  };

  const closePreviewDialog = () => {
    setPreviewOpen(false);
    setPreviewData({ name: "", src: null });
  };

  const handleAttachmentDelete = (attachment) => {
    if (attachment.srcType === "url") {
      let _deletedAttachments = [...deletedAttachments];
      _deletedAttachments.push(attachment.key);
      setDeletedAttachments(_deletedAttachments);
      var attachments = newRecord.attachments.filter((data) => {
        if (data.key !== attachment.key) {
          return data;
        } else {
          return null;
        }
      });
      setNewRecord({ ...newRecord, attachments: attachments });
    } else {
      let atcs = newAttachments.filter((atc) => atc.key !== attachment.key);
      setNewAttachments(atcs);
    }
  };

  const handleAddAttachment = (event) => {
    fileInput.current.click();
  };

  const handleImageChange = (event) => {
    let file = event.target.files[0];
    if (file) {
      setBackdropOpen(true);

      if (file.type === "application/pdf") {
        getUploadUrl(file);
      } else {
        let reader = new FileReader();
        reader.onloadend = () => {
          var img = new Image();
          img.src = reader.result;
          img.onload = function () {
            if (img.width > 1000) {
              resizeImage(img, file);
            } else {
              getUploadUrl(file);
            }
          };
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const resizeImage = (img, file) => {
    const elem = document.createElement("canvas");
    const width = Math.min(1000, img.width);
    const scaleFactor = width / img.width;
    elem.width = width;
    elem.height = img.height * scaleFactor;

    const ctx = elem.getContext("2d");
    // img.width and img.height will contain the original dimensions
    ctx.drawImage(img, 0, 0, width, img.height * scaleFactor);
    return ctx.canvas.toBlob(
      (blob) => {
        const smartfile = new File([blob], file.name, {
          type: file.type,
          lastModified: Date.now(),
        });
        getUploadUrl(smartfile);
      },
      file.type,
      1
    );
  };

  const getUploadUrl = (file) => {
    getUploadSignedUrl(file, config.file_id)
      .then((response) => {
        let nAttachments = [...newAttachments];
        nAttachments.push({
          key: response.data.key,
          uploadUrl: response.data.url,
          type: file.type,
          name: response.data.name,
          srcType: "file",
          src: file,
        });
        setNewAttachments(nAttachments);
        setBackdropOpen(false);
      })
      .catch((error) => {
        openSnackBar(error.message, "error");
        setBackdropOpen(false);
      });
  };

  const deleteAttachmentOnServer = () => {
    deleteImage(deletedAttachments)
      .then((response) => {
        let _newRecord = normalizeRecord(newRecord);
        handleRecordSubmit(_newRecord);
      })
      .catch((error) => {
        openSnackBar(error.message, "error");
        setRecordLoading(false);
      });
  };

  const uploadAttachmentOnServer = () => {
    if (attachmentUploadIndex < newAttachments.length) {
      const nAttachment = newAttachments[attachmentUploadIndex];

      uploadImage(nAttachment.uploadUrl, nAttachment.src)
        .then((uploadResponse) => {
          attachmentUploadIndex++;
          uploadAttachmentOnServer();
        })
        .catch((error) => {
          openSnackBar(error.message, "error");
          setBackdropOpen(false);
        });
    } else {
      let nRecord = { ...newRecord };
      let attachments = nRecord.attachments;
      for (var i = 0; i < newAttachments.length; i++) {
        attachments.push({
          key: newAttachments[i].key,
          type: newAttachments[i].type,
          name: newAttachments[i].name,
          srcType: "url",
        });
      }
      setNewAttachments([]);
      nRecord.attachments = attachments;
      if (deletedAttachments.length > 0) {
        deleteAttachmentOnServer();
      } else {
        let _newRecord = normalizeRecord(nRecord);
        handleRecordSubmit(_newRecord);
      }
    }
  };

  const handleRecordSubmit = (_newRecord) => {
    if (isNewRecord) {
      addNewRecord(_newRecord);
    } else {
      updateRecord(_newRecord);
    }
  };

  const openSnackBar = (message, type) => {
    setSnackbarMessage(message);
    setSnackbarType(type);
    setSnackbarOpen(true);
  };

  const getAttachmentChip = (attachment) => {
    return (
      <Chip
        key={attachment.key}
        size="small"
        onDelete={() => handleAttachmentDelete(attachment)}
        onClick={() => handleAttachmentClick(attachment)}
        label={attachment.name}
        className={classes.enterRecordChip}
        variant="outlined"
        color="secondary"
      ></Chip>
    );
  };

  const handleDatePickerClick = (event) => {
    setDatePickerOpen(true);
  };

  const handleDatePickerClose = (event) => {
    setDatePickerOpen(false);
  };

  const getCategoriesDropdown = () => {
    let merged = mergeCategories(selectedSubRecord.transactionType, setupData);
    return (
      <FormControl
        error={
          validationActivated && selectedSubRecord.category === ""
            ? true
            : false
        }
        fullWidth
        className={classes.formControlStyle}
        variant="outlined"
        size="small"
      >
        <InputLabel className={classes.selectLabel}>* Categories</InputLabel>
        <Select
          MenuProps={{
            className: classes.selectMenu,
          }}
          classes={{
            select: classes.select,
          }}
          value={selectedSubRecord.category}
          onChange={handleCategoryChange}
          label="* Categories"
        >
          {merged.map((item, index) => {
            return (
              <MenuItem
                key={index}
                classes={{
                  root: classes.selectMenuItem,
                  selected: classes.selectMenuItemSelected,
                }}
                style={{
                  fontWeight: item.categoryType === "main" ? "bold" : "inherit",
                  paddingLeft: item.categoryType === "sub" ? "20px" : "10px",
                }}
                value={item.name}
              >
                {item.name}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const getDropdownMenu = (items, label, width, value, onChange, important) => {
    const classFilter = (item) => {
      if (
        (selectedSubRecord.transactionType === "Income" ||
          selectedSubRecord.transactionType === "Cost of Goods Sold" ||
          selectedSubRecord.transactionType === "Transfer" ||
          selectedSubRecord.account === "Receivable") &&
        label === "* Class" &&
        item.name === "Split"
      ) {
        return false;
      }
      return true;
    };

    const itemDisabled = (item) => {
      if (label !== "* Class") {
        return false;
      } else {
        if (
          item.name === items[0].name ||
          item.name === "Split" ||
          item.name === "Personal"
        ) {
          return false;
        } else {
          return true;
        }
      }
    };

    const accountFilter = (item) => {
      if (label === "* Account") {
        if (
          selectedSubRecord.transactionType === "Income" &&
          item.name === "Payable"
        ) {
          return false;
        } else if (
          (selectedSubRecord.transactionType === "Expense" ||
            selectedSubRecord.transactionType === "Cost of Goods Sold") &&
          item.name === "Receivable"
        ) {
          return false;
        } else if (
          selectedSubRecord.transactionType === "Transfer" &&
          (item.name === "Receivable" || item.name === "Payable")
        ) {
          return false;
        }
      }
      return true;
    };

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
          {label !== "Transaction Type" && label !== "Tax Options" && (
            <MenuItem
              classes={{
                root: classes.selectMenuItem,
                selected: classes.selectMenuItemSelected,
              }}
              value="Select"
            >
              Select
            </MenuItem>
          )}
          {items.map((item, index) => {
            return (
              classFilter(item) &&
              accountFilter(item) && (
                <MenuItem
                  disabled={
                    user && user.subscription_type.toLowerCase() === "basic"
                      ? itemDisabled(item)
                      : false
                  }
                  key={index}
                  classes={{
                    root: classes.selectMenuItem,
                    selected: classes.selectMenuItemSelected,
                  }}
                  value={
                    label === "* Category"
                      ? item.name
                      : label === "* Account"
                      ? item.name
                      : label === "* Class"
                      ? item.name
                      : item
                  }
                >
                  {label === "* Category"
                    ? item.name
                    : label === "* Account"
                    ? item.name
                    : label === "* Class"
                    ? item.name
                    : item}
                </MenuItem>
              )
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const updateCalculatedRecords = (record) => {
    setNewRecord(calculateRecords(record, setupData, config));
    let figures = calculateNet(record);
    setGrossFigures(figures);
  };

  const addAnotherItem = () => {
    var id = new Date().getTime().toString();
    var subRecord = emptyRecord.subRecords[0];
    subRecord.id = id;
    var newSubRecords = newRecord.subRecords;
    newSubRecords.push(subRecord);
    setNewRecord({ ...newRecord, subRecords: newSubRecords });
    setSubRecord(subRecord);
    setValidationActivated(false);
  };

  const validateSubRecord = () => {
    let valid = true;
    if (
      selectedSubRecord.class === "" ||
      selectedSubRecord.class === "Select"
    ) {
      valid = false;
    } else if (
      selectedSubRecord.transactionType === "" ||
      selectedSubRecord.transactionType === "Select"
    ) {
      valid = false;
    } else if (
      selectedSubRecord.category === "" ||
      selectedSubRecord.category === "Select"
    ) {
      valid = false;
    } else if (
      selectedSubRecord.account === "" ||
      selectedSubRecord.account === "Select"
    ) {
      valid = false;
    } else if (
      selectedSubRecord.total === "" ||
      selectedSubRecord.total === 0
    ) {
      valid = false;
    }
    setSubRecordValidated(valid);
  };

  const handleBookmarkClick = (event) => {
    setNewRecord({ ...newRecord, bookmark: !newRecord.bookmark });
  };

  const handleDeleteRecord = () => {
    deleteSelectedRecords([newRecord]);
  };

  const cloneIt = (sArray) => {
    let arr = [];
    for (var i = 0; i < sArray.length; i++) {
      arr.push({ ...sArray[i] });
    }
    return arr;
  };

  const getCurrentRecordIndex = () => {
    for (var i = 0; i < currentRecords.length; i++) {
      if (currentRecords[i].id === activeRecord.id) {
        return i;
      }
    }
  };

  const getDescriptions = () => {
    let descriptionList = [];
    for (var i = 0; i < setupData.descriptionCollection.length; i++) {
      let flag = false;
      if (setupData.descriptionCollection[i].categoryTags.length === 0) {
        descriptionList.push(setupData.descriptionCollection[i].name);
      } else {
        for (
          var j = 0;
          j < setupData.descriptionCollection[i].categoryTags.length;
          j++
        ) {
          const tag = setupData.descriptionCollection[i].categoryTags[j];
          if (tag.category === selectedSubRecord.category) {
            flag = true;
          }
        }
        if (flag) {
          descriptionList.push(setupData.descriptionCollection[i].name);
        }
      }
    }
    return descriptionList;
  };

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  const checkForInvalidAccount = (subRecords) => {
    for (var i = 0; i < subRecords.length; i++) {
      const subRecord = subRecords[i];
      const searchAccount = setupData.accountCollection.find(
        (accountObj) => accountObj.name === subRecord.account
      );
      if (!searchAccount) {
        subRecord.account = "";
      }
    }
  };

  const checkForSubrecordsTaxOptions = (subRecords) => {
    for (var i = 0; i < subRecords.length; i++) {
      const subRecord = subRecords[i];
      if (!subRecord.hasOwnProperty("taxIncluded")) {
        subRecord.taxIncluded = true;
      }
    }
  };

  const handleOnKeyDown = (event) => {
    if (event.key === "Enter") {
      handleDialogSubmit();
    }
  };

  const handleChangeStep = (step) => {
    if (currentContent === 0 && !verifyRequiredDealProps()) {
      promptUser("Please enter required fields", "error", "current");
    } else {
      setCurrentContent(step);
    }
  };

  const setSubRecord = (subRecord) => {
    setSelectedSubRecord(subRecord);
    if (subRecord.taxIncluded) {
      setTotalValue(subRecord.total);
    } else {
      setTotalValue(calculateNetFromTotal(subRecord.total, subRecord.taxes));
    }
  };

  const calculateNetFromTotal = (total, taxes) => {
    let tax1Rate = parseFloat(setupData.taxCollection[0].rate);
    let tax2Rate = parseFloat(setupData.taxCollection[1].rate);
    let tax1Perc = tax1Rate / 100;
    if (!taxes[0].selected) {
      tax1Perc = 0;
    }
    let tax2Perc = tax2Rate / 100;
    if (!taxes[1].selected) {
      tax2Perc = 0;
    }
    let totalTax = tax1Perc + tax2Perc + 1;
    let net = total / totalTax;
    return net;
  };

  const calculateTotalFromNet = (net, taxes) => {
    let tax1Rate = parseFloat(setupData.taxCollection[0].rate);
    let tax2Rate = parseFloat(setupData.taxCollection[1].rate);
    let tax1Perc = tax1Rate / 100;
    if (!taxes[0].selected) {
      tax1Perc = 0;
    }
    let tax2Perc = tax2Rate / 100;
    if (!taxes[1].selected) {
      tax2Perc = 0;
    }
    let totalTax = tax1Perc + tax2Perc + 1;
    let total = net * totalTax;
    return total;
  };

  React.useEffect(() => {
    validateSubRecord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newRecord]);

  React.useEffect(() => {
    if (newRecordOpen) {
      if (isNewRecord) {
        emptyRecord.recordType = recordType;
        setNewRecord(emptyRecord);
        if (recordType === "general") {
          setDialogTitle("Add New Record");
        } else {
          setDialogTitle("Add New Deal");
        }

        setSubRecord(emptyRecord.subRecords[0]);
        updateCalculatedRecords(emptyRecord);
      } else {
        let record = { ...activeRecord };
        setRecordType(record.recordType);
        if (record.recordType === "general") {
          setDialogTitle("Edit Record");
          setCurrentContent(1);
        } else {
          setDialogTitle("Edit Deal");
          setCurrentContent(0);
        }
        let subRecords = cloneIt(activeRecord.subRecords);
        for (var i = 0; i < activeRecord.subRecords.length; i++) {
          subRecords[i].taxes = cloneIt(activeRecord.subRecords[i].taxes);
        }

        let attachments = cloneIt(activeRecord.attachments);
        checkForInvalidAccount(subRecords);
        checkForSubrecordsTaxOptions(subRecords);
        record.subRecords = subRecords;

        record.attachments = attachments;
        setNewRecord(record);

        setSubRecord(subRecords[0]);
        updateCalculatedRecords(record);
        return () => {};
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newRecordOpen, isNewRecord, activeRecord]);

  return (
    <div>
      <input
        style={{
          display: "hidden",
          width: "0px",
          height: "0px",
          position: "absolute",
        }}
        type="file"
        accept="image/*,application/pdf"
        onChange={handleImageChange}
        ref={fileInput}
      />
      <Dialog
        fullScreen={matchesMD}
        //fullWidth={true}
        maxWidth="md"
        //style={{ height: "800px" }}
        classes={{
          paper:
            matchesXL || matchesLG
              ? config.taxType === "No Tax"
                ? classes.dialogPaperNoTax
                : classes.dialogPaper
              : "inherit",
        }}
        open={newRecordOpen}
        onClose={handleDialogClose}

        //style={{ padding: matchesLG&&"30px" }}
      >
        <DialogTitle
          style={{ borderBottom: "1px solid rgba(224, 224, 224, 1)" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography style={{ fontSize: "20px", fontWeight: "bold" }}>
              {dialogTitle}
            </Typography>
            {/* <Typography color="primary" style={{ fontSize: "12px" }}>
              * Required Items
            </Typography> */}
            {recordType === "deal" && (
              <div>
                <Stepper
                  size="small"
                  activeStep={currentContent}
                  nonLinear
                  style={{
                    width: "300px",
                    padding: 0,
                  }}
                >
                  <Step
                    onClick={() => handleChangeStep(0)}
                    style={{ cursor: "pointer" }}
                    completed={verifyRequiredDealProps()}
                  >
                    <StepLabel
                      style={{ opacity: currentContent === 0 ? 1 : 0.7 }}
                      classes={{ label: classes.labelProp }}
                    >
                      Deal Details
                    </StepLabel>
                  </Step>
                  <Step
                    onClick={() => handleChangeStep(1)}
                    style={{ cursor: "pointer" }}
                    completed={subRecordValidated}
                  >
                    <StepLabel
                      style={{
                        opacity: currentContent === 1 ? 1 : 0.7,
                      }}
                      classes={{ label: classes.labelProp }}
                    >
                      Record Details
                    </StepLabel>
                  </Step>
                </Stepper>
              </div>
            )}

            <div>
              <Tooltip
                arrow
                title={
                  currentContent === 0 ? "Enter Deal Tour" : "Enter Record Tour"
                }
              >
                <IconButton
                  tabIndex={999}
                  color="primary"
                  onClick={() => setVideoDialogOpen(true)}
                  style={{ padding: 5, backgroundColor: "transparent" }}
                >
                  <PlayCircleFilledIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              {!isNewRecord && activeFileEditable && (
                <Tooltip arrow title="Delete Record">
                  <IconButton
                    tabIndex={998}
                    aria-label="delete record"
                    onClick={handleDeleteRecord}
                    style={{ padding: 5, backgroundColor: "transparent" }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
              {activeFileEditable && (
                <Tooltip arrow title="Bookmark">
                  <IconButton
                    tabIndex={997}
                    aria-label="Bookmark"
                    onClick={handleBookmarkClick}
                    style={{ padding: 5, backgroundColor: "transparent" }}
                  >
                    {newRecord.bookmark ? (
                      <BookmarkIcon
                        color="secondary"
                        fontSize="small"
                      ></BookmarkIcon>
                    ) : (
                      <BookmarkBorderIcon fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip arrow title="Close">
                <IconButton
                  tabIndex={996}
                  onClick={handleDialogClose}
                  aria-label="close"
                  className={classes.closeButton}
                  style={{ padding: 5, backgroundColor: "transparent" }}
                >
                  <CloseIcon color="primary" />
                </IconButton>
              </Tooltip>
            </div>
          </div>
        </DialogTitle>

        <DialogContent
          ref={dcRef}
          className={classes.dialogContent}
          style={{
            overflow: matchesXS || matchesSM ? "auto" : "hidden",
            marginTop: 15,
          }}
        >
          {recordType === "deal" && currentContent === 0 ? (
            <DealDetails
              classes={classes}
              newRecord={newRecord}
              setNewRecord={setNewRecord}
              dealValidationActivated={dealValidationActivated}
            />
          ) : (
            <Grid container spacing={4} id="record-detail-container">
              <Grid
                item
                container
                spacing={1}
                md={7}
                xs={12}
                id="leftContainer"
                style={{ margin: 0, padding: 10, paddingRight: 10 }}
              >
                <Grid
                  item
                  container
                  lg={12}
                  md={12}
                  xs={12}
                  style={{ paddingLeft: 0, paddingRight: 0 }}
                >
                  <Grid item lg={4} md={4} xs={4}>
                    {getDropdownMenu(
                      recData,
                      "Rec",
                      "95%",
                      newRecord.rec,
                      handleRecChange,
                      false
                    )}
                  </Grid>
                  <Grid item lg={8} xs={8}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Tooltip
                        arrow
                        title={
                          validationActivated &&
                          (newRecord.date === "" || newRecord.date === null)
                            ? "Please select * Date"
                            : ""
                        }
                      >
                        <div style={{ width: "100%" }}>
                          <MuiPickersUtilsProvider utils={DateFnsUtils}>
                            <KeyboardDatePicker
                              error={
                                validationActivated &&
                                (newRecord.date === "" ||
                                  newRecord.date === null)
                                  ? true
                                  : false
                              }
                              style={{ marginTop: "0px", marginBottom: "0px" }}
                              onClick={handleDatePickerClick}
                              onClose={handleDatePickerClose}
                              contentEditable={false}
                              fullWidth
                              inputVariant="outlined"
                              format={setupData.dateFormat}
                              margin="dense"
                              open={datePickerOpen}
                              variant="inline"
                              id="date-1"
                              label={
                                "* Date (" +
                                setupData.dateFormat.toLowerCase() +
                                ")"
                              }
                              value={newRecord.date}
                              onChange={handleDateChange}
                              InputProps={{
                                style: { fontSize: "14px" },
                                readOnly: true,
                              }}
                              InputLabelProps={{
                                className: classes.selectLabel,
                              }}
                              KeyboardButtonProps={{
                                "aria-label": "change date",
                                style: {
                                  marginRight: "-20px",
                                  backgroundColor: "transparent",
                                },
                              }}
                            />
                          </MuiPickersUtilsProvider>
                        </div>
                      </Tooltip>
                      {isNewRecord && (
                        <Tooltip title="Repeat Record">
                          <IconButton
                            tabIndex={995}
                            color="primary"
                            onClick={(event) => repeatRecordBtnClicked()}
                            style={{
                              marginLeft: "10px",
                              padding: 0,
                              backgroundColor: "transparent",
                            }}
                          >
                            <RepeatIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                    </div>
                  </Grid>
                </Grid>
                <Grid
                  container
                  item
                  lg={12}
                  xs={12}
                  style={{ paddingLeft: 0, paddingRight: 0 }}
                >
                  <Grid item lg={6} xs={6}>
                    {getDropdownMenu(
                      transactionTypes,
                      "Transaction Type",
                      "95%",
                      selectedSubRecord.transactionType,
                      handleTransactionTypeChange,
                      false
                    )}
                  </Grid>
                  <Tooltip
                    arrow
                    placement="right"
                    title={
                      validationActivated &&
                      (selectedSubRecord.class === "" ||
                        selectedSubRecord.class === "Select")
                        ? "Please select * Class"
                        : ""
                    }
                  >
                    <Grid item lg={6} xs={6}>
                      {getDropdownMenu(
                        setupData.classCollection,
                        "* Class",
                        "100%",
                        selectedSubRecord.class,
                        handleClassChange,
                        true
                      )}
                    </Grid>
                  </Tooltip>
                </Grid>

                <Tooltip
                  arrow
                  placement="right"
                  title={
                    validationActivated &&
                    (selectedSubRecord.category === "" ||
                      selectedSubRecord.category === "Select")
                      ? "Please select * Category"
                      : ""
                  }
                >
                  <Grid
                    item
                    lg={12}
                    xs={12}
                    style={{ paddingLeft: 0, paddingRight: 0 }}
                  >
                    {getCategoriesDropdown()}
                  </Grid>
                </Tooltip>
                <Grid
                  item
                  container
                  lg={12}
                  xs={12}
                  style={{ paddingLeft: 0, paddingRight: 0 }}
                >
                  <Tooltip
                    placement="right"
                    arrow
                    title={
                      validationActivated &&
                      (selectedSubRecord.account === "" ||
                        selectedSubRecord.account === "Select")
                        ? "Please select * Account"
                        : ""
                    }
                  >
                    <Grid item lg={12} xs={12}>
                      {getDropdownMenu(
                        setupData.accountCollection,
                        "* Account",
                        "100%",
                        selectedSubRecord.account,
                        handleAccountChange,
                        true
                      )}
                    </Grid>
                  </Tooltip>
                </Grid>
                <Grid
                  item
                  lg={12}
                  xs={12}
                  style={{ paddingLeft: 0, paddingRight: 0 }}
                >
                  <Autocomplete
                    id="description"
                    size="small"
                    value={selectedSubRecord.description}
                    onChange={handleDescriptionChange}
                    //onInputChange={handleDescriptionChange}
                    //inputValue={selectedSubRecord.description}
                    filterOptions={(options, params) => {
                      const filtered = filter(options, params);

                      // Suggest the creation of a new value
                      if (params.inputValue !== "") {
                        filtered.push(`Add "${params.inputValue}"`);
                      }

                      return filtered;
                    }}
                    options={getDescriptions()}
                    getOptionLabel={(option) => {
                      // Value selected with enter, right from the input
                      if (typeof option === "string") {
                        return option;
                      }
                      // Add "xxx" option created dynamically
                      if (option.inputValue) {
                        return option.inputValue;
                      }
                      // Regular option
                      return option;
                    }}
                    renderOption={(option) => <div>{option}</div>}
                    freeSolo
                    listbox={{ fontSize: "20px" }}
                    autoHighlight
                    renderInput={(params) => (
                      <TextField
                        label="DESCRIPTION"
                        variant="outlined"
                        multiline
                        classes={{ root: classes.autoCompleteRoot }}
                        {...params}
                        InputLabelProps={{
                          classes: { root: classes.inputLabelRoot },
                        }}
                        InputProps={{
                          ...params.InputProps,
                          style: {
                            fontSize: "14px",
                          },
                        }}
                      ></TextField>
                    )}
                  />
                </Grid>
                <Grid
                  item
                  lg={12}
                  xs={12}
                  style={{ paddingLeft: 0, paddingRight: 0 }}
                >
                  <div style={{ width: "100%", display: "flex" }}>
                    <div style={{ flex: 1 }}>
                      <Tooltip
                        placement="right"
                        arrow
                        title={
                          validationActivated && selectedSubRecord.total === 0
                            ? "Please enter * Amount"
                            : ""
                        }
                      >
                        <TextField
                          error={
                            validationActivated && selectedSubRecord.total === 0
                              ? true
                              : false
                          }
                          fullWidth
                          InputProps={{
                            style: { fontSize: "14px" },
                            inputComponent: NumberFormatCustom,
                          }} // font size of input text
                          InputLabelProps={{
                            className: classes.selectLabel,
                          }} // font size of input label
                          label="* Amount"
                          //type={"number"}
                          variant="outlined"
                          size="small"
                          value={totalValue}
                          onChange={handleTotalValueChange}
                          onBlur={handleTotalOnBlur}
                          onFocus={handleTotalFocus}
                          onKeyDown={(event) => handleOnKeyDown(event)}
                        />
                      </Tooltip>
                    </div>
                    {(config.taxType === "1 Tax" ||
                      config.taxType === "2 Tax") && (
                      <div style={{ width: "130px", marginLeft: 10 }}>
                        {getDropdownMenu(
                          taxOptions,
                          "Tax Options",
                          "100%",
                          selectedSubRecord.taxIncluded
                            ? "Incl. Tax"
                            : "Excl. Tax",
                          handleChangeInTaxOptions,
                          true
                        )}
                      </div>
                    )}
                  </div>
                </Grid>
                {(config.taxType === "1 Tax" || config.taxType === "2 Tax") && (
                  <Grid
                    item
                    container
                    lg={12}
                    xs={12}
                    style={{ paddingLeft: 0, paddingRight: 0 }}
                  >
                    <Grid item lg={7} xs={7}>
                      <div
                        style={{
                          width: "100%",
                          height: "50px",
                          borderStyle: "solid",
                          borderWidth: "thin",
                          borderColor: theme.palette.grey["400"],
                          borderRadius: 5,
                        }}
                      >
                        <Typography
                          variant="h1"
                          classes={{ root: classes.helperText }}
                        >
                          Taxes
                        </Typography>
                        <FormControl component="fieldset">
                          <FormGroup aria-label="position" row>
                            {selectedSubRecord.taxes.map((tax, index) => {
                              return (
                                <FormControlLabel
                                  key={index}
                                  control={
                                    <Checkbox
                                      disabled={
                                        selectedSubRecord.class === "Personal"
                                          ? true
                                          : false
                                      }
                                      checked={tax.selected}
                                      name={setupData.taxCollection[index].name}
                                      onChange={handleSelectedTaxChange}
                                      size="small"
                                      color="secondary"
                                    />
                                  }
                                  label={setupData.taxCollection[index].name}
                                  classes={{
                                    label: classes.formControlLabel,
                                  }}
                                  labelPlacement="start"
                                />
                              );
                            })}
                          </FormGroup>
                        </FormControl>
                      </div>
                    </Grid>
                    <Grid item lg={5} xs={5}>
                      <Button
                        tabIndex={992}
                        disabled={
                          selectedSubRecord.taxes[0].selected ||
                          selectedSubRecord.taxes[1].selected
                            ? false
                            : true
                        }
                        color="primary"
                        variant="outlined"
                        style={{
                          height: "50px",
                          marginLeft: "10px",
                          width: "calc(100% - 10px)",
                        }}
                        onClick={adjustmentTaxButtonClicked}
                      >
                        Adjust Tax
                      </Button>
                    </Grid>
                  </Grid>
                )}
                <Grid
                  item
                  lg={12}
                  xs={12}
                  style={{ paddingLeft: 0, paddingRight: 0 }}
                >
                  <div
                    style={{
                      width: "100%",
                      borderStyle: "solid",
                      borderWidth: "thin",
                      borderColor: theme.palette.grey["400"],
                      borderRadius: 5,
                    }}
                  >
                    <Typography
                      variant="h1"
                      classes={{ root: classes.helperText }}
                      style={{ width: "75px" }}
                    >
                      Attachments
                    </Typography>
                    <div
                      style={{
                        width: "100%",
                        height: "70px",
                        overflow: "auto",
                      }}
                    >
                      {newRecord.attachments &&
                        newRecord.attachments.map((attachment) => {
                          return getAttachmentChip(attachment);
                        })}
                      {newAttachments.map((nAttachment) => {
                        return getAttachmentChip(nAttachment);
                      })}
                      {activeFileEditable && (
                        <Button
                          tabIndex={993}
                          disableRipple
                          color="primary"
                          classes={{
                            root: classes.enterRecordAttachmentButton,
                          }}
                          startIcon={<AttachmentIcon />}
                          onClick={handleAddAttachment}
                        >
                          Add
                        </Button>
                      )}
                    </div>
                  </div>
                </Grid>
              </Grid>
              <Grid
                item
                container
                md={5}
                xs={12}
                id="rightContainer"
                style={{ padding: 10, paddingLeft: 10 }}
              >
                <NewRecordAmountList
                  classes={classes}
                  selectedSubRecord={selectedSubRecord}
                  setSubRecord={setSubRecord}
                  record={newRecord}
                  setRecord={setNewRecord}
                  updateCalculatedRecords={updateCalculatedRecords}
                  subRecordValidated={subRecordValidated}
                  setSnackbarOpen={setSnackbarOpen}
                  setSnackbarMessage={setSnackbarMessage}
                  setSnackbarType={setSnackbarType}
                  addAnotherItem={addAnotherItem}
                  dcRef={dcRef}
                  taxAdjustDialogOpen={taxAdjustDialogOpen}
                  setTaxAdjustDialogOpen={setTaxAdjustDialogOpen}
                  config={config}
                  grossFigures={grossFigures}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions classes={{ root: classes.dialogActions }}>
          {!isNewRecord && (
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                //justifyContent: "center",
              }}
            >
              <IconButton
                onClick={goToPreviousRecord}
                size="small"
                style={{ backgroundColor: "transparent", padding: 0 }}
              >
                <NavBeforeIcon color="primary" />
              </IconButton>
              <Typography style={{ marginLeft: "5px", marginRight: "5px" }}>
                Record
              </Typography>
              <Typography style={{ marginLeft: "5px", marginRight: "5px" }}>
                {getCurrentRecordIndex() + 1}/{currentRecords.length}
              </Typography>
              <IconButton
                onClick={goToNextRecord}
                size="small"
                style={{ backgroundColor: "transparent", padding: 0 }}
              >
                <NavNextIcon color="primary" />
              </IconButton>
            </div>
          )}
          <Button
            tabIndex={994}
            onClick={() =>
              recordType === "deal" && currentContent === 1
                ? setCurrentContent(0)
                : handleDialogClose()
            }
            color="primary"
          >
            {recordType === "deal" && currentContent === 1 ? "Back" : "Cancel"}
          </Button>
          {activeFileEditable && (
            <div style={{ position: "relative" }}>
              <Button
                variant="contained"
                color="primary"
                disableElevation
                onClick={() => handleDialogSubmit()}
                classes={{ label: classes.submitButton }}
                startIcon={
                  isNewRecord ? (
                    <Send style={{ opacity: recordLoading ? 0 : 1 }} />
                  ) : (
                    <Save style={{ opacity: recordLoading ? 0 : 1 }} />
                  )
                }
              >
                {recordType === "deal" && currentContent === 0
                  ? "Next"
                  : isNewRecord
                  ? "Submit"
                  : "Save"}
              </Button>

              {recordLoading && (
                <CircularProgress
                  size={24}
                  color="primary"
                  style={{ position: "absolute", left: "10px", top: "8px" }}
                  classes={{ colorPrimary: classes.enterRecordLoader }}
                />
              )}
            </div>
          )}
        </DialogActions>
      </Dialog>
      <Dialog
        maxWidth="md"
        fullScreen={false}
        open={previewOpen}
        onClose={() => closePreviewDialog()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginRight: "100px",
          }}
        >
          <Typography
            noWrap
            style={{
              fontSize: "20px",
              marginTop: "10px",
              marginLeft: "10px",
              fontWeight: "bold",
            }}
          >
            {previewData.name}
          </Typography>
        </div>
        <div className={classes.headerBtns}>
          <Tooltip arrow title="Close">
            <IconButton
              onClick={() => closePreviewDialog()}
              aria-label="close"
              className={classes.closeButton}
              size="small"
              style={{ backgroundColor: "transparent" }}
            >
              <CloseIcon color="primary" />
            </IconButton>
          </Tooltip>
        </div>
        <DialogContent style={{ overflow: "auto" }}>
          <div
            style={{
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              height: "100%",
              display: imageLoading ? "none" : "flex",
              paddingTop: "15px",
              paddingBottom: "15px",
            }}
          >
            <img
              src={previewData.src}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: imageLoading ? "none" : showIFrame ? "none" : "flex",
              }}
              alt=""
              onLoad={() => imageLoaded()}
            />
            <iframe
              title={previewData.name}
              style={{
                width: "100%",
                height: "100%",
                display: imageLoading
                  ? "none"
                  : showIFrame
                  ? "inherit"
                  : "none",
              }}
              onLoad={() => imageLoaded()}
              src={previewData.src}
            ></iframe>
          </div>
          <div
            style={{
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              height: "100%",
              display: imageLoading ? "flex" : "none",
            }}
          >
            <CircularProgress color="primary" />
          </div>
        </DialogContent>
      </Dialog>

      {repeatRecordOpen && (
        <RepeatRecords
          repeatingDates={repeatingDates}
          setRepeatingDates={setRepeatingDates}
          setRepeatRecordOpen={setRepeatRecordOpen}
          classes={classes}
        />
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
      <Backdrop className={classes.backdrop} open={backdropOpen}>
        <CircularProgress color="inherit" />
      </Backdrop>
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            How to Enter Record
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
              url={
                currentContent === 0
                  ? "https://youtu.be/PXAJrvLnggs"
                  : "https://youtu.be/6h_ZzdeIVtQ"
              }
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

NewRecord.propTypes = {
  newRecordOpen: PropTypes.bool.isRequired,
  setNewRecordOpen: PropTypes.func.isRequired,
};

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
