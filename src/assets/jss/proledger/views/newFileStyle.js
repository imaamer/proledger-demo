import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
const newFileStyle = (theme) => ({
  ...customSelectStyle,
  root: {
    width: "100%",
    height: "calc(100vh - 100px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  cardContent: {
    width: "600px",
    [theme.breakpoints.down("sm")]: {
      width: "calc(100vw - 30px)",
    },
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  closeButton: {
    color: theme.palette.grey[500],
  },
  dialogActions: {
    margin: "10px",
  },
  enterRecordLoader: {
    color: "#FFFFFF",
  },
});
export default newFileStyle;
