import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";

const resetPasswordStyle = (theme) => ({
  ...customSelectStyle,

  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  closeButton: {
    color: theme.palette.grey[500],
  },
});

export default resetPasswordStyle;
