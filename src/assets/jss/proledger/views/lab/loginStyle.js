import { blackColor, hexToRgb } from "assets/jss/proledger.js";
//import { darken } from "@material-ui/core/styles";
import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
const loginStyle = (theme) => ({
  ...customSelectStyle,
  root: {
    display: "flex",
    flexDirection: "column",
    flex: "1 1 auto",
    alignItems: "center",
    justifyContent: "center",
    //width: "100%",
    //height: "100vh",
    minHeight: "100%",
    //backgroundColor: darken("#009444", 0.7),
    flexShrink: 0,
    padding: "1.6rem",
    "@media (min-width: 960px)": {
      padding: "2.4rem",
    },
  },
  motion: {
    display: "flex",
    width: "100%",
    maxWidth: "30rem",
    "@media (min-width: 960px)": {
      maxWidth: "70rem",
    },
    borderRadius: "2rem",
    overflow: "hidden",
    boxShadow:
      "0 16px 24px 2px rgba(" +
      hexToRgb(blackColor) +
      ", 0.14), 0 6px 30px 5px rgba(" +
      hexToRgb(blackColor) +
      ", 0.12), 0 8px 10px -5px rgba(" +
      hexToRgb(blackColor) +
      ", 0.2)",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    maxWidth: "30rem",
    alignItems: "center",
    justifyContent: "center",
    //backgroundColor: theme.palette.primary.dark,
    //color: theme.palette.primary.contrastText,
  },
  cardContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingTop: "4rem",
    paddingBottom: "4rem",
    maxWidth: "32rem",
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
  errorText: {
    color: "red",
  },
});
export default loginStyle;
