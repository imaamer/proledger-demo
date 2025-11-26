import React, { useEffect, useState } from "react";
import Paper from "@material-ui/core/Paper";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import TableContainer from "@material-ui/core/TableContainer";
import Grid from "@material-ui/core/Grid";
import ReportHeader from "./ReportHeader";

import { useRef } from "react";

/// store
import { useSelector } from "react-redux";

export default function TaxSummary(props) {
  const {
    classes,
    expenseSummaryItems,
    costOfGoodsSoldSummaryItems,
    incomeSummaryItems,
    getAllTotal,
    calculateGrossIncome,
    setInputRef,
    setInitPdfName,
  } = props;

  const inputRef = useRef(null);

  const setupData = useSelector((state) => state.setupDataReducer);
  const filterIndex = useSelector((state) => state.filterIndex);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const [taxValues, setTaxValues] = useState([
    { collected: 13, paid: 5 },
    { collected: 0, paid: 0 },
  ]);

  useEffect(() => {
    let _totalIncome = getAllTotal(incomeSummaryItems, "Income");
    let _totalCostOfGoodsSold = getAllTotal(
      costOfGoodsSoldSummaryItems,
      "Cost of Goods Sold"
    );
    let _totalExpense = getAllTotal(expenseSummaryItems, "Expense");
    let _grossIncome = calculateGrossIncome(
      _totalIncome,
      _totalCostOfGoodsSold
    );
    let _taxValues = [
      { collected: _grossIncome.tax1Total, paid: _totalExpense.tax1Total },
      { collected: _grossIncome.tax2Total, paid: _totalExpense.tax2Total },
    ];
    setTaxValues(_taxValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    setInputRef(inputRef);
    setInitPdfName("Tax Report");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputRef]);

  return (
    <div>
      <Paper
        className={classes.subPaper}
        elevation={0}
        style={{ paddingLeft: "20px", paddingRight: "20px" }}
        ref={inputRef}
      >
        <Grid
          container
          justify="center"
          style={{ marginBottom: "10px", marginTop: "5px" }}
        >
          <ReportHeader
            filters={setupData.fileFilters[filterIndex].filters}
            config={config}
            setupData={setupData}
            title="Tax Report"
          />
        </Grid>
        <TableContainer
          id="pro-table"
          style={{
            width: "100%",
            border: "1px solid rgba(224, 224, 224, 1)",
            marginTop: "25px",
          }}
        >
          <Table size="small">
            <TableHead className={classes.tableHead}>
              <TableRow className={classes.tableRow}>
                <TableCell style={{ width: "30%" }}>Tax</TableCell>
                <TableCell align="right">Collected</TableCell>
                <TableCell align="right">Paid</TableCell>
                <TableCell align="right">Net</TableCell>
              </TableRow>
            </TableHead>
            <TableBody style={{ width: "100%" }}>
              <TableRow className={classes.tableRow} hover>
                <TableCell>{setupData.taxCollection[0].name}</TableCell>
                <TableCell align="right">
                  {taxValues[0].collected.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell align="right">
                  {taxValues[0].paid.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell align="right">
                  {(taxValues[0].collected - taxValues[0].paid).toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}
                </TableCell>
              </TableRow>
              <TableRow className={classes.tableRow} hover>
                <TableCell>{setupData.taxCollection[1].name}</TableCell>
                <TableCell align="right">
                  {taxValues[1].collected.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell align="right">
                  {taxValues[1].paid.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell align="right">
                  {(taxValues[1].collected - taxValues[1].paid).toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </div>
  );
}
