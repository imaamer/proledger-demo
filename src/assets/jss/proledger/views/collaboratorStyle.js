import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
const collaboratorStyle = (theme) => ({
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
});
export default collaboratorStyle;
