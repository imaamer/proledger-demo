import {
  drawerWidth,
  drawerMiniWidth,
  transition,
  containerFluid,
  grayColor,
  hexToRgb,
} from "assets/jss/proledger.js";

const appStyle = (theme) => ({
  wrapper: {
    position: "relative",
    top: "0",
    height: "100vh",
    "&:after": {
      display: "table",
      clear: "both",
      content: '" "',
    },
  },
  mainPanel: {
    transitionProperty: "top, bottom, width",
    transitionDuration: ".2s, .2s, .35s",
    transitionTimingFunction: "linear, linear, ease",
    [theme.breakpoints.up("md")]: {
      width: `calc(100% - ${drawerWidth}px)`,
    },
    overflow: "auto",
    position: "relative",
    float: "right",
    ...transition,
    maxHeight: `calc(100%)`,
    width: "100%",
    overflowScrolling: "touch",
  },
  content: {
    marginTop: "45px",
    //padding: "30px 15px",
    //padding: "15px 0px",
    paddingTop: "15px",

    //minHeight: "calc(100vh - 123px)",
  },
  container: {
    ...containerFluid,
    [theme.breakpoints.down("sm")]: {
      padding: "0px 0px",
    },
  },
  map: {
    marginTop: "70px",
  },
  mainPanelSidebarMini: {
    [theme.breakpoints.up("md")]: {
      width: `calc(100% - ${drawerMiniWidth}px)`,
    },
  },
  mainPanelSidebarMiniHide: {
    [theme.breakpoints.up("md")]: {
      width: `calc(100% - ${0}px)`,
    },
  },
  mainPanelWithPerfectScrollbar: {
    overflow: "hidden !important",
  },
  popoverStyle: {
    borderRadius: "0px",
    marginLeft: "1px",
    backgroundColor: "#343a40",
  },
  themePopoverStyle: {
    borderRadius: "0px",
    marginLeft: "1px",
    backgroundColor: "#ffffff",
  },
  itemIcon: {
    color: "white",
    width: "30px",
    height: "24px",
    float: "center",
    position: "inherit",
    top: "3px",
    marginLeft: "10px",
    textAlign: "center",
    verticalAlign: "middle",
    opacity: "0.8",

    /* transform: "rotate(180deg)", */
  },
  listItemStyle: {
    "&:hover": {
      backgroundColor: "rgba(" + hexToRgb(grayColor[17]) + ", 0.2)",
    },
  },
  listItemText: {
    marginTop: "5px",
    fontSize: "12px",
    width: "100%",
    textAlign: "center",
    paddingRight: "5px",
    color: "white",
  },
  backdrop: {
    zIndex: 2000,
    color: "#fff",
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
});

export default appStyle;
