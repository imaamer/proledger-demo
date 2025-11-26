import {
  grayColor,
  whiteColor,
  blackColor,
  hexToRgb,
  dangerColor,
  //primaryColor,
  //primaryBoxShadow,
} from "assets/jss/proledger.js";
import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
import { lighten } from "@material-ui/core/styles";
const filterToolbarStyle = (theme) => ({
  ...customSelectStyle,
  filterSelectMenu: {
    "& > div > ul": {
      border: "0",
      padding: "5px 0",
      margin: "0",
      boxShadow: "none",
      minWidth: "100%",
      borderRadius: "4px",
      boxSizing: "border-box",
      display: "block",
      fontSize: "13px",
      textAlign: "left",
      listStyle: "none",
      backgroundColor: whiteColor,
      backgroundClip: "padding-box",
    },
    "& $selectPaper $selectMenuItemSelectedMultiple": {
      backgroundColor: "inherit",
    },
    "& > div + div": {
      maxHeight: "266px !important",
    },
  },
  filterSelectMenuItem: {
    fontSize: "13px",
    padding: "10px 5px",
    //margin: "0 5px",
    borderRadius: "2px",
    transition: "all 150ms linear",
    display: "block",
    clear: "both",
    fontWeight: "400",
    lineHeight: "2",
    whiteSpace: "nowrap",
    color: grayColor[7],
    paddingRight: "30px",
    /* "&:hover": {
        backgroundColor: primaryColor[0],
        color: whiteColor,
        ...primaryBoxShadow,
      }, */
  },
  filterSelectMenuItemSelected: {
    //backgroundColor: primaryColor[0] + "!important",
    //color: whiteColor,
  },
  enterRecordDivider: {
    height: "1px",
    marginTop: "5px",
    marginBottom: "5px",
    backgroundColor: theme.palette.secondary.main,
  },
  tableWrapper: {
    position: "relative",
    //height: "550px",
    overflow: "auto",
    zIndex: "4",
    overflowScrolling: "touch",
    transitionProperty: "top, bottom, width",
    transitionDuration: ".2s, .2s, .35s",
    transitionTimingFunction: "linear, linear, ease",
    color: "inherit",
    paddingBottom: "0px",
  },
  tableWrapperWithPerfectScrollbar: {
    overflow: "hidden !important",
  },
  subRecordRow: {
    backgroundColor: lighten(theme.palette.primary.light, 0.9),
    marginRight: "20px",
  },
  subRecordText: {
    fontSize: "14px",
    color: lighten(theme.palette.grey[900], 0.4),
  },
  hDividerStyle: {
    borderTop: "1px dashed rgba(224, 224, 224, 1)",
    borderColor: lighten(theme.palette.secondary.light, 0.1),
    backgroundColor: "transparent",
    margin: 0,
    padding: 0,
  },
  vDividerStyle: {
    borderLeft: "2px dashed rgba(224, 224, 224, 1)",
    borderColor: theme.palette.primary.main,
    backgroundColor: "transparent",
  },
  cellText: {
    width: "20px",
  },

  recSelect: {
    padding: "12px 10 7px",
    paddingTop: "10px",
    fontSize: ".75rem",
    fontWeight: "400",
    lineHeight: "1.42857",
    textDecoration: "none",
    textTransform: "uppercase",
    color: grayColor[2],
    letterSpacing: "0",
    "&:focus": {
      backgroundColor: "transparent",
    },
    "&[aria-owns] + input + svg": {
      transform: "rotate(180deg)",
    },
    "& + input + svg": {
      transition: "all 300ms linear",
    },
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
  actionBarRoot: {
    //marginLeft: "3px",
    /* marginLeft: "16px",
      marginRight: "16px", */
  },
  actionBarHighlight:
    theme.palette.type === "light"
      ? {
          color: theme.palette.secondary.main,
          backgroundColor: lighten(theme.palette.secondary.light, 0.85),
        }
      : {
          color: theme.palette.text.primary,
          backgroundColor: theme.palette.secondary.dark,
        },
  title: {
    flex: "1 1 100%",
  },
  addButtonStyle: {
    color: theme.palette.secondary.light,
  },
  formControlStyle: {
    marginRight: "10px",
    //minWidth: "200px",
    //width: "100%",
  },
  selectIcon: {
    position: "relative",
  },
  colorInherit: {
    color: "red",
  },
  actionButton: {
    margin: "0 0 0 5px",
    padding: "5px",
    "& svg,& .fab,& .fas,& .far,& .fal,& .material-icons": {
      marginRight: "0px",
    },
  },
  actionButtonRound: {
    width: "auto",
    height: "auto",
    minWidth: "auto",
  },
  icon: {
    verticalAlign: "middle",
    width: "17px",
    height: "17px",
    top: "-1px",
    position: "relative",
  },
  root: {
    width: "100%",
    height: "100%",
    overflow: "hidden",
  },
  paper: {
    width: "100%",
    height: "100%",
    overflow: "hidden",
    //marginBottom: theme.spacing(1),
    marginTop: theme.spacing(0),
  },
  tableContainerStyle: {
    "&::-webkit-scrollbar": {
      width: "0.4em",
    },
    "&::-webkit-scrollbar-track": {
      "-webkit-box-shadow": "inset 0 0 6px rgba(0,0,0,0.00)",
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: "rgba(0,0,0,.1)",
      outline: "1px solid slategrey",
    },
  },
  table: {
    //minWidth: 750,
    tableLayout: "auto",
  },
  tableCellText: {
    fontSize: "14px",
  },
  visuallyHidden: {
    border: 0,
    clip: "rect(0 0 0 0)",
    height: 1,
    margin: -1,
    overflow: "hidden",
    padding: 0,
    position: "absolute",
    top: 20,
    width: 1,
  },

  filterButton: {
    marginTop: "-3px",
    //fontWeight: 200,
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  popoverStyle: {
    borderRadius: "0px",
    marginLeft: "1px",
    backgroundColor: "transparent",
  },
  dealButton: {
    paddingLeft: -20,
  },
});
export default filterToolbarStyle;
