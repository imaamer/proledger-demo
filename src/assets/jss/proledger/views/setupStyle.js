import {
  grayColor,
  whiteColor,
  blackColor,
  hexToRgb,
  dangerColor,
} from "assets/jss/proledger.js";
import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
import { lighten } from "@material-ui/core/styles";
const setupStyle = (theme) => ({
  ...customSelectStyle,
  tableHead: {
    backgroundColor: lighten(theme.palette.primary.main, 0.9),
  },
  formControlLabel: {
    fontSize: "14px",
    color: "#000000de",
  },
  helperText: {
    fontSize: "12px",
    color: theme.palette.primary.main,
    marginTop: "-7px",
    marginLeft: "10px",
    paddingLeft: "3px",
    backgroundColor: "white",

    width: "80px",
  },
  tableRootStyle: {
    borderBottom: "1px solid rgba(224, 224, 224, 1)",
    borderRight: "1px solid rgba(224, 224, 224, 1)",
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
  submitButton: {
    paddingTop: "2px",
    fontWeight: 200,
    borderRadius: "0px",
    margin: "auto",
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  newRecordBtn: {
    padding: 0,
    marginTop: "10px",
    marginBottom: "10px",
    paddingLeft: "17px",
    textTransform: "none",
    "&:hover,&:focus": {
      backgroundColor: "transparent",
    },
  },
  tableMainCell: {
    //paddingTop: "13px",
    //paddingBottom: "13px",
    //paddingLeft: "15px",
    //fontSize: "14px",
    fontWeight: "bold",
    borderRight: "1px solid rgba(224, 224, 224, 1)",
  },
  tableCellHead: {
    paddingTop: "8px",
    paddingLeft: "10px",
    fontSize: "14px",
    borderRight: "1px solid rgba(0, 0, 0, .1)",
    borderBottom: "1px solid rgba(0, 0, 0, .1)",
    //"&:hover,&:focus": { display: "none" },
  },
  tableCell: {
    paddingTop: "8px",
    paddingLeft: "10px",
    paddingRight: "10px",
    fontSize: "14px",
    borderRight: "1px solid rgba(224, 224, 224, 1)",
    //"&:hover,&:focus": { display: "none" },
  },
  tableCellMainTitle: {
    paddingTop: "8px",
    paddingLeft: "10px",
    paddingRight: "10px",
    fontSize: "14px",
    fontWeight: "bold",
    borderRight: "1px solid rgba(224, 224, 224, 1)",
  },
  tableCellSubTitle: {
    paddingTop: "8px",
    paddingLeft: "25px",
    paddingRight: "10px",
    fontSize: "14px",
    borderRight: "1px solid rgba(224, 224, 224, 1)",
  },
  subPaper: {
    padding: "10px",
  },
  root: {
    width: "100%",
    //height: "800px",
  },
  mainPaper: {
    /*  width: "100%",
    padding: "20px 10px 10px 10px",
    marginBottom: theme.spacing(1),
    marginTop: theme.spacing(0),
    backgroundColor: "transparent", */
    marginLeft: "0px",
    marginRight: "0px",
    marginTop: theme.spacing(0),
    overflow: "auto",
    overflowX: "hidden",
    height: "calc(100% - 0px)",
    width: "calc(100vw - 310px)",
    //borderTop: "1px solid rgba(224, 224, 224, 1)",
  },
  setupLoader: {
    color: "#FFFFFF",
  },
  chipStyle: {
    margin: "5px",
  },
  cellText: {},
  btnStyle: {
    textTransform: "none",
    /* "&:hover,&:focus": {
          backgroundColor: "transparent",
        }, */
  },
});
export default setupStyle;
