import {
  defaultFont,
  //dangerColor,
  //whiteColor,
  grayColor,
  hexToRgb,
} from "assets/jss/proledger.js";

const notificationStyle = (theme) => ({
  menuDropdown: {
    ...defaultFont,
    fontSize: "13px",
    //padding: "10px 20px",
    //margin: "0 5px",
    borderRadius: "2px",
    //position: "relative",
    transition: "all 150ms linear",
    //display: "block",
    //clear: "both",
    //fontWeight: "400",
    //height: "100%",
    color: "white",
    whiteSpace: "normal",
    //minHeight: "unset",
    //backgroundClip: "padding-box",
    "&:hover": {
      backgroundColor: "rgba(" + hexToRgb(grayColor[17]) + ", 0.2)",
    },
  },
});
export default notificationStyle;
