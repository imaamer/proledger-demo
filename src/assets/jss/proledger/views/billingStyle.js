import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
const billingStyle = (theme) => ({
  ...customSelectStyle,
  closeButton: {
    color: theme.palette.grey[500],
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  subscriptionTitleContainer: {
    borderBottom: "1px solid rgba(224, 224, 224, 1)",
    //marginBottom: "5px",
    paddingBottom: "10px",
  },
  subscriptionTitle: {
    fontSize: "16px",
    fontWeight: "bold",
    //marginBottom: "10px",
    color: "black",
  },
  subscriptionSubTitle: {
    fontSize: "13px",
  },
  subscriptionItemContainer: {
    marginTop: "5px",
    display: "flex",
    width: "100%",
  },
  subscriptionItemName: {
    fontSize: "14px",
    width: "150px",
    //fontWeight: "lighter",
  },
  subscriptionItemValue: {
    fontSize: "14px",
    //fontWeight: "lighter",
  },
  dialogActions: {
    margin: "10px",
  },
  btnStyle: {
    textTransform: "none",
  },
});
export default billingStyle;
