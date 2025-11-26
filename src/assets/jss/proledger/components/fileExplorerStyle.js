import { primaryColor, grayColor, dangerColor } from "assets/jss/proledger.js";
import dashboardStyle from "assets/jss/proledger/views/dashboardStyle2.js";
import sweetAlertStyle from "assets/jss/proledger/views/sweetAlertStyle.js";
//import { lighten } from "@material-ui/core/styles";
import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";

const fileExplorerStyle = (theme) => ({
  ...customSelectStyle,
  ...dashboardStyle,
  ...sweetAlertStyle,

  cardTitle: {
    marginTop: "0",
    minHeight: "auto",
    fontWeight: "300",
    fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
    marginBottom: "3px",
    textDecoration: "none",
    color: "#3C4858",
  },
  pageSubcategoriesTitle: {
    color: "#3C4858",
    textDecoration: "none",
    textAlign: "center",
  },
  cardCategory: {
    margin: "0",
    color: "#999999",
  },
  root: {
    flexGrow: 1,
    marginBottom: "20px",
  },
  expansionPanel: {
    boxShadow: "none",
    backgroundColor: "transparent",
    "&:before": {
      display: "none !important",
    },
    //marginTop: "30px",
  },
  expansionPanelExpanded: {
    //margin: "0 !important",
    marginTop: "30px",
    marginBottom: "30px",
  },
  expansionPanelSummary: {
    minHeight: "auto !important",
    backgroundColor: "transparent",
    borderBottom: "1px solid " + grayColor[5],
    padding: "25px 10px 5px 0px",
    borderTopLeftRadius: "3px",
    borderTopRightRadius: "3px",
    color: grayColor[2],
    "&:hover": {
      color: primaryColor[0],
    },
  },
  expansionPanelSummaryExpaned: {
    color: primaryColor[0],
    "& $expansionPanelSummaryExpandIcon": {
      [theme.breakpoints.up("md")]: {
        top: "auto !important",
      },
      transform: "rotate(180deg)",
      [theme.breakpoints.down("sm")]: {
        top: "10px !important",
      },
    },
  },
  expansionPanelSummaryContent: {
    margin: "0 !important",
  },
  expansionPanelSummaryExpandIcon: {
    [theme.breakpoints.up("md")]: {
      top: "auto !important",
    },
    transform: "rotate(0deg)",
    color: "inherit",
    position: "absolute",
    right: "20px",
    [theme.breakpoints.down("sm")]: {
      top: "10px !important",
    },
  },
  expansionPanelSummaryExpandIconExpanded: {},
  title: {
    fontSize: "15px",
    width: "100%",
    fontWeight: "bold",
    marginTop: "0",
    marginBottom: "0",
    color: "inherit",
  },
  expansionPanelDetails: {
    padding: "2px 0px 5px",
  },

  thumb: {
    cursor: "pointer",
    "&:hover": {
      //backgroundColor: "blue",
    },
  },
  favouriteIconTrue: {
    cursor: "pointer",
    color: dangerColor[0],
    //marginLeft: "5px",
    width: "20px",
    height: "20px",
    display: "inline-flex",
    transition: "transform 300ms ease 0s, transform 300ms ease 0s",
    "&:hover": {
      //color: grayColor[0],
    },
    "&:active": {
      //transform: "scale(2, 2)",
    },
  },

  favouriteIconFalse: {
    cursor: "pointer",
    color: grayColor[0],
    //marginLeft: "5px",
    width: "20px",
    height: "20px",
    display: "inline-flex",
    transition: "transform 300ms ease 0s, transform 300ms ease 0s",
    "&:hover": {
      //color: dangerColor[0],
    },
    "&:active": {
      //transform: "scale(2,2)",
    },
  },
  footerIcons: {
    cursor: "pointer",
    color: grayColor[0],
    //marginLeft: "5px",
    width: "20px",
    height: "20px",
    display: "inline-flex",
    transition: "transform 300ms ease 0s, transform 300ms ease 0s",
    "&:active": {
      color: grayColor[5],
      //transform: "scale(2, 2)",
    },
  },
  backdrop: {
    zIndex: theme.zIndex.drawer + 1,
    color: "#fff",
  },
  table: {
    //backgroundColor: lighten(theme.palette.primary.main, 0.9),
  },
  tableHead: {
    //backgroundColor: lighten(theme.palette.primary.main, 0.9),
  },
  tableCell: {
    paddingTop: "8px",
    paddingLeft: "10px",
    paddingRight: "10px",
    fontSize: "14px",
    borderBottom: "none",
    //borderRight: "1px solid rgba(224, 224, 224, 1)",
    //"&:hover,&:focus": { display: "none" },
  },
  newFile: {
    paddingTop: "2px",
    marginLeft: "15px",
    opacity: 0.5,
  },
  newFileMouseOver: {
    opacity: 1,
  },
  fileIconContainer: {
    width: "32px",
    height: "32px",
    padding: 0,
    borderRadius: 6,
  },
  headingCell: {
    paddingLeft: "10px",
    paddingTop: "10px",
    paddingBottom: "10px",
  },
  fileIcon: {
    color: "white",
    fontSize: 22,
    marginLeft: 5,
    marginTop: 5,
  },
  addFileIconContainer: {
    width: "32px",
    height: "32px",
    border: "2px solid #0093d6",
    borderStyle: "dashed",
    padding: 0,
    borderRadius: 6,
  },
  addFileIcon: {
    color: "#0093d6",
    padding: 0,
    fontSize: 22,
    marginLeft: 3,
    marginTop: 3,
  },
  dialogHeaderBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  btnStyle: {
    textTransform: "none",
    /* "&:hover,&:focus": {
          backgroundColor: "transparent",
        }, */
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
});

export default fileExplorerStyle;
