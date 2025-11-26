import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
const workspaceStyle = (theme) => ({
  ...customSelectStyle,
  closeButton: {
    color: theme.palette.grey[500],
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },

  dialogActions: {
    margin: "10px",
  },
  btnStyle: {
    textTransform: "none",
  },
  backdrop: {
    color: "#fff",
  },
});
export default workspaceStyle;
