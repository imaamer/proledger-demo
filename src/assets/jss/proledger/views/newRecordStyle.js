import {
  grayColor,
  whiteColor,
  blackColor,
  hexToRgb,
  dangerColor,
} from "assets/jss/proledger.js";
import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
const newRecordStyle = (theme) => ({
  ...customSelectStyle,
  dialogContent: {
    scrollBehavior: "smooth",
  },
  sweetAlertButton: {
    minHeight: "auto",
    minWidth: "100px",
    backgroundColor: theme.palette.primary.main,
    color: whiteColor,
    boxShadow:
      "0 2px 2px 0 rgba(" +
      hexToRgb(grayColor[0]) +
      ", 0.14), 0 3px 1px -2px rgba(" +
      hexToRgb(grayColor[0]) +
      ", 0.2), 0 1px 5px 0 rgba(" +
      hexToRgb(grayColor[0]) +
      ", 0.12)",
    border: "none",
    borderRadius: "3px",
    position: "relative",
    padding: "10px 10px",
    margin: ".3125rem 1px",
    fontSize: "12px",
    fontWeight: "400",
    textTransform: "uppercase",
    letterSpacing: "0",
    willChange: "box-shadow, transform",
    transition:
      "box-shadow 0.2s cubic-bezier(0.4, 0, 1, 1), background-color 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    lineHeight: "1.42857143",
    textAlign: "center",
    whiteSpace: "nowrap",
    verticalAlign: "middle",
    touchAction: "manipulation",
    cursor: "pointer",
    "&:hover,&:focus": {
      color: whiteColor,
      backgroundColor: grayColor[0],
      boxShadow:
        "0 14px 26px -12px rgba(" +
        hexToRgb(grayColor[0]) +
        ", 0.42), 0 4px 23px 0px rgba(" +
        hexToRgb(blackColor) +
        ", 0.12), 0 8px 10px -5px rgba(" +
        hexToRgb(grayColor[0]) +
        ", 0.2)",
    },
    "& .fab,& .fas,& .far,& .fal,& .material-icons": {
      position: "relative",
      display: "inline-block",
      top: "0",
      marginTop: "-1em",
      marginBottom: "-1em",
      fontSize: "1.1rem",
      marginRight: "4px",
      verticalAlign: "middle",
    },
    "& svg": {
      position: "relative",
      display: "inline-block",
      top: "0",
      width: "18px",
      height: "18px",
      marginRight: "4px",
      verticalAlign: "middle",
    },
  },
  success: {
    backgroundColor: theme.palette.primary.main,
    boxShadow:
      "0 2px 2px 0 rgba(" +
      hexToRgb(theme.palette.primary.main) +
      ", 0.14), 0 3px 1px -2px rgba(" +
      hexToRgb(theme.palette.primary.main) +
      ", 0.2), 0 1px 5px 0 rgba(" +
      hexToRgb(theme.palette.primary.main) +
      ", 0.12)",
    "&:hover,&:focus": {
      backgroundColor: theme.palette.primary.main,
      boxShadow:
        "0 14px 26px -12px rgba(" +
        hexToRgb(theme.palette.primary.main) +
        ", 0.42), 0 4px 23px 0px rgba(" +
        hexToRgb(blackColor) +
        ", 0.12), 0 8px 10px -5px rgba(" +
        hexToRgb(theme.palette.primary.main) +
        ", 0.2)",
    },
  },
  danger: {
    backgroundColor: dangerColor[0],
    boxShadow:
      "0 2px 2px 0 rgba(" +
      hexToRgb(dangerColor[0]) +
      ", 0.14), 0 3px 1px -2px rgba(" +
      hexToRgb(dangerColor[0]) +
      ", 0.2), 0 1px 5px 0 rgba(" +
      hexToRgb(dangerColor[0]) +
      ", 0.12)",
    "&:hover,&:focus": {
      backgroundColor: dangerColor[0],
      boxShadow:
        "0 14px 26px -12px rgba(" +
        hexToRgb(dangerColor[0]) +
        ", 0.42), 0 4px 23px 0px rgba(" +
        hexToRgb(blackColor) +
        ", 0.12), 0 8px 10px -5px rgba(" +
        hexToRgb(dangerColor[0]) +
        ", 0.2)",
    },
  },
  splitThumbSelected: {
    borderColor: theme.palette.secondary.main,
    borderWidth: "medium",
  },
  splitThumbNotSelected: {
    borderColor: theme.palette.grey[500],
    borderWidth: "thin",
  },
  adjustTaxContainer: {
    borderColor: theme.palette.secondary.main,
    borderWidth: "thin",
  },
  adjustTaxesLabels: {
    fontSize: "14px",
    paddingLeft: "5px",
  },
  adjustTaxesValues: {
    fontSize: "14px",
    paddingRight: "5px",
    width: "100%",
    textAlign: "right",
  },
  amountContainer: {
    transition: "height .5s ease-in-out",
    paddingBottom: "10px",
  },
  amountLabelStyle: {
    position: "absolute",
    fontSize: "14px",
    left: "10px",
    top: "0px",
  },
  amountValueStyle: {
    position: "absolute",
    textAlign: "right",
    fontSize: "14px",
    right: "10px",
    top: "0px",
  },
  amountWrapper: {
    width: "100%",
    margin: "5px",
    marginBottom: "20px",
  },
  splitThumbnailWrapper: {
    width: "100%",
    margin: "10px",
    transition: "all .5s ease-in-out",
  },
  splitThumbnailHeading: {
    width: "250px",
    paddingLeft: "10px",
    paddingTop: "10px",
    fontSize: "14px",
    userSelect: "none",
  },
  splitThumbnailTotal: {
    textAlign: "right",
    position: "absolute",
    right: "0px",
    bottom: "0px",
    paddingBottom: "7px",
    paddingRight: "10px",
    fontWeight: "bold",
    userSelect: "none",
  },
  splitThumbnailTaxContainer: {
    position: "absolute",
    left: "0px",
    bottom: "0px",
    paddingBottom: "7px",
    paddingLeft: "10px",
    display: "flex",
  },
  splitThumbnailTax: {
    fontSize: "14px",
    userSelect: "none",
    paddingTop: "2px",
  },
  splitThumbnail: {
    width: "100%",
    height: "100%",
    left: "0px",
    top: "0px",
    position: "relative",
  },
  closeIconBtn: {
    position: "absolute",
    right: "7px",
    top: "7px",
  },
  closeIcon: {
    width: "15px",
    height: "15px",
  },
  formControlStyle: {
    //marginRight: "10px",
  },
  closeButton: {
    /* position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1), */
    color: theme.palette.grey[500],
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  autoCompleteRoot: {
    fontSize: "14px",
    color: theme.palette.primary.main,
    borderRadius: "7px",
    position: "relative",
    "& label.Mui-focused": {
      color: theme.palette.primary.main,
    },
  },
  inputLabelRoot: {
    paddingTop: "1px",
    fontSize: "12px",
    color: theme.palette.primary.main,
    "&.focused": {
      color: theme.palette.primary.main,
    },
  },
  helperText: {
    fontSize: "12px",
    color: theme.palette.primary.main,
    marginTop: "-7px",
    marginLeft: "10px",
    paddingLeft: "3px",
    backgroundColor: "white",

    width: "50px",
  },
  formControlLabel: {
    fontSize: "14px",
    color: "#000000de",
  },
  enterRecordSplitButton: {
    padding: 0,
    marginTop: "10px",
    marginBottom: "10px",
    paddingLeft: "12px",
    textTransform: "none",
    "&:hover,&:focus": {
      backgroundColor: "transparent",
    },
  },
  enterRecordChip: {
    margin: "5px",
  },
  enterRecordAttachmentButton: {
    textTransform: "none",
    "&:hover,&:focus": {
      backgroundColor: "transparent",
    },
  },
  dialogActions: {
    margin: "10px",
  },
  submitButton: {
    paddingTop: "2px",
    fontWeight: 200,
  },
  enterRecordLoader: {
    color: "#FFFFFF",
  },
  dialogPaper: {
    //height: "610px",
    height: "620px",
  },
  dialogPaperNoTax: {
    //height: "550px",
    height: "570px",
  },
  backdrop: {
    zIndex: 2000,
    color: "#fff",
  },
  input: {
    "&:disabled": {
      color: "green",
    },
  },
  labelProp: {
    "&:hover,&:focus": {
      fontWeight: "bold",
    },
  },
});

export default newRecordStyle;
