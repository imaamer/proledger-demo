import { dangerColor, successColor } from "assets/jss/proledger.js";
import { lighten } from "@material-ui/core/styles";
import customSelectStyle from "assets/jss/proledger/customSelectStyle.js";
const reportStyle = (theme) => ({
  ...customSelectStyle,
  root1: {
    flexGrow: 1,
    backgroundColor: theme.palette.background.paper,
    display: "flex",
    height: "calc(100vh - 40px)",
    width: "100%",
  },
  root: {
    width: "100%",
    height: "calc(100vh - 75px)",
    backgroundColor: "white",
    //height: "800px",
  },
  mainPaper: {
    marginLeft: "0px",
    marginRight: "0px",
    marginTop: theme.spacing(0),
    overflow: "auto",
    overflowX: "hidden",
    height: "100%",
    width: "calc(100vw - 310px)",
  },
  subPaper: {
    padding: "10px",
    width: "100%",
  },
  summaryInfoContainerIncome: {
    width: "100%",
    height: "80px",
    backgroundColor: theme.palette.primary.main,
    //border: `1px solid ${theme.palette.primary.main}`,
    borderRadius: "4px",
    position: "relative",
  },
  summaryInfoContainerExpense: {
    width: "100%",
    height: "80px",
    backgroundColor: dangerColor[0],
    //border: `1px solid ${theme.palette.primary.main}`,
    borderRadius: "4px",
    position: "relative",
  },
  summaryInfoContainerNetIncome: {
    width: "100%",
    height: "80px",
    backgroundColor: successColor[0],
    //border: `1px solid ${theme.palette.primary.main}`,
    borderRadius: "4px",
    position: "relative",
  },
  reportBadgeHeading: {
    width: "100%",
    alignText: "center",
    position: "absolute",
    color: "white",
    left: "0px",
    right: "0px",
    top: "25px",
    fontSize: "36px",
  },
  reportBadgeTitle: {
    position: "absolute",
    color: "white",
    left: "10px",
    top: "5px",
  },
  tableHead: {
    backgroundColor: lighten(theme.palette.primary.main, 0.9),
  },

  tableRow: {
    height: "40px",
  },
  transactionTypeTitle: {
    fontSize: "18px",
    //fontWeight: "bold",
    height: "50px",
    borderTop: "1px solid rgba(224, 224, 224, 1)",
  },
  netIncomeContainer: {
    backgroundColor: lighten("#6d6875", 0.9),
  },
  costOfGoodsBackground: {
    //backgroundColor: lighten("#e9c46a", 0.5),
  },

  grossIncomeContainer: {
    backgroundColor: lighten("#6d6875", 0.9),
  },

  totalIncomeContainer: {
    borderTop: "1px solid black",
  },

  totalCostOfGoodsSoldContainer: {
    borderTop: "1px solid black",
  },

  totalExpenseContainer: {
    borderTop: "1px solid black",
  },

  mainCatName: {
    paddingLeft: "10px",
    //fontWeight: "bold",
    borderBottom: "none",
    borderTop: "1px solid rgba(224, 224, 224, 1)",
  },
  mainCatValues: {
    //fontWeight: "bold",
    borderBottom: "none",
    borderTop: "1px solid rgba(224, 224, 224, 1)",
  },
  mainCatTotalName: {
    paddingLeft: "10px",
    fontWeight: "bold",
    borderBottom: "none",
    borderTop: "1px solid rgba(224, 224, 224, 1)",
  },
  mainCatTotalValue: {
    fontWeight: "bold",
    borderBottom: "none",
    borderTop: "1px solid rgba(224, 224, 224, 1)",
  },
  subCatName: {
    paddingLeft: "30px",
    //color: lighten("#6d6875", 0),
    borderBottom: "none",
  },
  subCatValues: {
    //color: lighten("#6d6875", 0),
    borderBottom: "none",
  },
  grandCatName: {
    paddingLeft: "10px",
    fontWeight: "bold",
    borderBottom: "none",
    //borderTop: "1px solid rgba(224, 224, 224, 1)",
  },
  grandCatValues: {
    fontWeight: "bold",
    borderBottom: "none",
    //borderTop: "1px solid rgba(224, 224, 224, 1)",
  },
  tabs: {
    borderRight: `1px solid ${theme.palette.divider}`,
    width: "100%",
  },
  headerBtns: {
    position: "absolute",
    right: theme.spacing(1),
    top: theme.spacing(1),
  },
});
export default reportStyle;
