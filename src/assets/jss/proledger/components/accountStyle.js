import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";

const accountStyle = (theme) => ({
  ...customSelectStyle,

  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  closeButton: {
    color: theme.palette.grey[500],
  },
  root: {
    flexGrow: 1,
    backgroundColor: theme.palette.background.paper,
  },
  loader: {
    color: "#FFFFFF",
  },
});

export default accountStyle;
