import React, { useState } from "react";
import Paper from "@material-ui/core/Paper";
import Grid from "@material-ui/core/Grid";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import TableContainer from "@material-ui/core/TableContainer";
import { useHistory } from "react-router-dom";
import ReportHeader from "./ReportHeader";

import { useRef } from "react";

///// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetup, updateTempFilters } from "store/actions";

//// processor
import { cloneObject } from "processor/dataProcessor";

export default function BusinessOnlySummary(props) {
  const setupData = useSelector((state) => state.setupDataReducer);
  const {
    classes,
    expenseSummaryItems,
    costOfGoodsSoldSummaryItems,
    incomeSummaryItems,
    getMainCatTotal,
    getAllTotal,
    calculateGrossIncome,
    calculateNetIncome,
    setInputRef,
    actionToPdf,
    setInitPdfName,
  } = props;

  const inputRef = useRef(null);

  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const filterIndex = useSelector((state) => state.filterIndex);

  const history = useHistory();
  const dispatch = useDispatch();

  const portraitPage1Limit = 17;
  const portraitPage2Limit = 22;

  const [totalIncome, setTotalIncome] = useState({
    name: "Total Income",
    total: 0,
    tax1Total: 0,
    tax2Total: 0,
    businessTotal: 0,
    personalTotal: 0,
  });
  const [totalCostOfGoodsSold, setTotalCostOfGoodsSold] = useState({
    name: "Total Cost of Goods Sold",
    total: 0,
    tax1Total: 0,
    tax2Total: 0,
    businessTotal: 0,
    personalTotal: 0,
  });
  const [grossIncome, setGrossIncome] = useState({
    name: "Gross Profit",
    total: 0,
    tax1Total: 0,
    tax2Total: 0,
    businessTotal: 0,
    personalTotal: 0,
  });
  const [totalExpense, setTotalExpense] = useState({
    name: "Total Expense",
    total: 0,
    tax1Total: 0,
    tax2Total: 0,
    businessTotal: 0,
    personalTotal: 0,
  });
  const [netIncome, setNetIncome] = useState({
    name: "Net Income",
    total: 0,
    tax1Total: 0,
    tax2Total: 0,
    businessTotal: 0,
    personalTotal: 0,
  });

  var rowCount = 0;

  const navigateToTransaction = (event, category, navigate) => {
    if (navigate) {
      dispatch(updateTempFilters(setupData.fileFilters[filterIndex].filters));
      let setup = cloneObject(setupData);
      setup.fileFilters[filterIndex].filters.categoryValue = [category];
      dispatch(updateSetup(setup));
      history.push("/admin/records");
    }
  };

  const getRow = (item, type, pointer) => {
    rowCount++;
    return (
      <React.Fragment key={item.id}>
        <TableRow
          key={item.id}
          //className={classes.tableRow}
          hover={type === "grand" ? false : true}
          className={
            item.name === "Gross Profit"
              ? classes.grossIncomeContainer
              : item.name === "Net Income"
              ? classes.netIncomeContainer
              : item.name === "Total Income"
              ? classes.totalIncomeContainer
              : item.name === "Total Cost of Goods Sold"
              ? classes.totalCostOfGoodsSoldContainer
              : item.name === "Total Expense"
              ? classes.totalExpenseContainer
              : "inherit"
          }
          style={{
            height: "40px",
            cursor: item.total !== 0 && pointer ? "pointer" : "inherit",
            borderLeft: "1px solid rgba(224, 224, 224, 1)",
            borderRight: "1px solid rgba(224, 224, 224, 1)",
            borderBottom:
              actionToPdf && rowCount === getRowLimit()
                ? "1px solid rgba(224, 224, 224, 1)"
                : "1px solid rgba(224, 224, 224, 0)",
            borderTop:
              actionToPdf &&
              (rowCount === portraitPage1Limit + 1 ||
                rowCount === portraitPage1Limit + portraitPage2Limit + 1 ||
                rowCount ===
                  portraitPage1Limit +
                    portraitPage2Limit +
                    portraitPage2Limit +
                    1)
                ? "1px solid rgba(224, 224, 224, 1)"
                : "1px solid rgba(224, 224, 224, 0)",
          }}
          onClick={(event) =>
            navigateToTransaction(event, item.name, item.total !== 0 && pointer)
          }
        >
          <TableCell
            className={
              type === "grand"
                ? classes.grandCatName
                : type === "main"
                ? classes.mainCatName
                : type === "main_total"
                ? classes.mainCatTotalName
                : classes.subCatName
            }
            style={{
              cursor: item.total !== 0 && pointer ? "pointer" : "inherit",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "100px",
            }}
            onClick={(event) =>
              navigateToTransaction(
                event,
                item.name,
                item.total !== 0 && pointer
              )
            }
          >
            {item.name}
          </TableCell>
          <TableCell
            align="right"
            className={
              type === "grand"
                ? classes.grandCatValues
                : type === "main"
                ? classes.mainCatValues
                : type === "main_total"
                ? classes.mainCatTotalValue
                : classes.subCatValues
            }
          >
            {config &&
              (config.taxType === "1 Tax"
                ? item.businessTotal + item.tax2Total
                : item.businessTotal
              ).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </TableCell>
          {config &&
            (config.taxType === "1 Tax" || config.taxType === "2 Tax") && (
              <TableCell
                align="right"
                className={
                  type === "grand"
                    ? classes.grandCatValues
                    : type === "main"
                    ? classes.mainCatValues
                    : type === "main_total"
                    ? classes.mainCatTotalValue
                    : classes.subCatValues
                }
              >
                {item.tax1Total.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </TableCell>
            )}
          {config && config.taxType === "2 Tax" && (
            <TableCell
              align="right"
              className={
                type === "grand"
                  ? classes.grandCatValues
                  : type === "main"
                  ? classes.mainCatValues
                  : type === "main_total"
                  ? classes.mainCatTotalValue
                  : classes.subCatValues
              }
            >
              {item.tax2Total.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </TableCell>
          )}
        </TableRow>
        {rowCount === getRowLimit() && (
          <div className="html2pdf__page-break"></div>
        )}
        {actionToPdf && rowCount === getRowLimit() && (
          <div style={{ height: "50px" }}></div>
        )}
      </React.Fragment>
    );
  };

  const getRowLimit = () => {
    if (rowCount <= portraitPage1Limit) {
      if (rowCount === portraitPage1Limit) {
        return rowCount;
      }
    } else {
      var remainder = Math.floor(
        (rowCount - portraitPage1Limit) % portraitPage2Limit
      );
      if (remainder === 0) {
        return rowCount;
      }
    }
    return -1;
  };

  const getSummaryTableTable = (summaryItems, title) => {
    rowCount++;
    return (
      <React.Fragment>
        <TableRow>
          <TableCell
            align="left"
            className={classes.transactionTypeTitle}
            colSpan={4}
          >
            {title.toUpperCase()}
          </TableCell>
        </TableRow>
        {summaryItems.map((summaryItem, index) => {
          return (
            <React.Fragment key={index}>
              {getRow(summaryItem, "main", true)}
              {summaryItem.subCategories.map((subSummaryItem) => {
                return getRow(subSummaryItem, "sub", true);
              })}
              {summaryItem.subCategories.length > 0 &&
                getRow(getMainCatTotal(summaryItem), "main_total", false)}
            </React.Fragment>
          );
        })}
        {getRow(
          title === "Income"
            ? totalIncome
            : title === "Cost of Goods Sold"
            ? totalCostOfGoodsSold
            : totalExpense,
          "grand",
          false
        )}
      </React.Fragment>
    );
  };

  React.useEffect(() => {
    let _totalIncome = getAllTotal(incomeSummaryItems, "Income");
    let _totalCostOfGoodsSold = getAllTotal(
      costOfGoodsSoldSummaryItems,
      "Cost of Goods Sold"
    );
    let _totalExpense = getAllTotal(expenseSummaryItems, "Expense");
    setTotalIncome(_totalIncome);
    setTotalCostOfGoodsSold(_totalCostOfGoodsSold);
    setTotalExpense(_totalExpense);
    let _grossIncome = calculateGrossIncome(
      _totalIncome,
      _totalCostOfGoodsSold
    );
    setGrossIncome(_grossIncome);
    let _netIncome = calculateNetIncome(_grossIncome, _totalExpense);
    setNetIncome(_netIncome);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomeSummaryItems, expenseSummaryItems, costOfGoodsSoldSummaryItems]);

  React.useEffect(() => {
    setInputRef(inputRef);
    setInitPdfName("Business Only Report");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputRef]);

  return (
    <div>
      <Paper
        className={classes.subPaper}
        elevation={0}
        style={{ paddingLeft: "20px" }}
        ref={inputRef}
      >
        <Grid
          container
          spacing={2}
          direction="column"
          style={{ width: "100%" }}
        >
          <ReportHeader
            filters={setupData.fileFilters[filterIndex].filters}
            config={config}
            setupData={setupData}
            title="Profit and Loss Report (Business Only)"
          />

          <Grid item xs={12}>
            <div style={{ width: "100%" }}>
              <TableContainer
                id="pro-table"
                style={{
                  width: "100%",
                  overflow: "hidden",
                  //border: "1px solid rgba(224, 224, 224, 1)",
                }}
              >
                <Table size="small">
                  <TableHead className={classes.tableHead}>
                    <TableRow className={classes.tableRow}>
                      <TableCell style={{ width: "30%" }}>Name</TableCell>
                      <TableCell align="right">Business</TableCell>
                      {config &&
                        (config.taxType === "1 Tax" ||
                          config.taxType === "2 Tax") && (
                          <TableCell align="right">
                            {config.taxType === "2 Tax" ? "Tax 1" : "Tax"}
                          </TableCell>
                        )}
                      {config && config.taxType === "2 Tax" && (
                        <TableCell align="right">Tax 2</TableCell>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody style={{ width: "100%" }}>
                    {getSummaryTableTable(incomeSummaryItems, "Income")}
                    {getSummaryTableTable(
                      costOfGoodsSoldSummaryItems,
                      "Cost of Goods Sold"
                    )}
                    {getRow(grossIncome, "grand", false)}
                    {getSummaryTableTable(expenseSummaryItems, "Expense")}
                    {getRow(netIncome, "grand", false)}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </Grid>
        </Grid>
      </Paper>
    </div>
  );
}
