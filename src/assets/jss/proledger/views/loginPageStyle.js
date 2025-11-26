import {
  container,
  cardTitle,
  whiteColor,
  grayColor,
} from "assets/jss/proledger.js";
import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
const loginPageStyle = (theme) => ({
  ...customSelectStyle,
  container: {
    ...container,
    zIndex: "4",
    [theme.breakpoints.down("sm")]: {
      paddingBottom: "100px",
    },
  },
  cardTitle: {
    ...cardTitle,
    color: whiteColor,
  },
  textCenter: {
    textAlign: "center",
  },
  justifyContentCenter: {
    justifyContent: "center !important",
  },
  customButtonClass: {
    "&,&:focus,&:hover": {
      color: whiteColor,
    },
    marginLeft: "5px",
    marginRight: "5px",
  },
  inputAdornment: {
    marginRight: "18px",
  },
  inputAdornmentIcon: {
    color: grayColor[6],
  },
  cardHidden: {
    opacity: "0",
    transform: "translate3d(0, -60px, 0)",
  },
  cardHeader: {
    marginBottom: "20px",
  },
  socialLine: {
    padding: "0.9375rem 0",
  },
  loginBtn: {
    marginTop: "10px",
    textTransform: "none",
    "&:hover,&:focus": {
      backgroundColor: "transparent",
    },
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
});

export default loginPageStyle;
