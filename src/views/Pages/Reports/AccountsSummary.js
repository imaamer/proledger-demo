import React from "react";
import Paper from "@material-ui/core/Paper";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import TableContainer from "@material-ui/core/TableContainer";
import Grid from "@material-ui/core/Grid";
import Typography from "@material-ui/core/Typography";
import { useHistory } from "react-router-dom";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { useTheme } from "@material-ui/core/styles";
import ReportHeader from "./ReportHeader";

import { useRef } from "react";

///// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetup, updateTempFilters } from "store/actions";

/// processor
import { getNormalizedArray, cloneObject } from "processor/dataProcessor";

export default function AccountsSummary(props) {
  const {
    classes,
    accountSummaryItems,
    setInputRef,
    actionToPdf,
    setInitPdfName,
  } = props;

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));
  const inputRef = useRef(null);

  const portraitPage1Limit = 16;
  const portraitPage2Limit = 22;

  var rowCount = 0;

  const setupData = useSelector((state) => state.setupDataReducer);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const filterIndex = useSelector((state) => state.filterIndex);

  const history = useHistory();
  const dispatch = useDispatch();

  const handleAccountChange = (value) => {
    let account = getNormalizedArray(
      value,
      setupData.fileFilters[filterIndex].filters.accountValue,
      setupData.accountCollection
    );
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.accountValue = account;
    dispatch(updateSetup(setup));
  };

  const navigateToTransaction = (event, account, navigate) => {
    if (navigate) {
      dispatch(updateTempFilters(setupData.fileFilters[filterIndex].filters));
      handleAccountChange([account]);
      history.push("/admin/records");
    }
  };

  const getRow = (item, key) => {
    rowCount++;
    return (
      <React.Fragment key={item.id}>
        <TableRow
          key={key}
          className={classes.tableRow}
          style={{
            cursor:
              item.spent === 0 &&
              item.received === 0 &&
              item.in === 0 &&
              item.out === 0
                ? "inherit"
                : "pointer",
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
            navigateToTransaction(
              event,
              item.name,
              !(
                item.spent === 0 &&
                item.received === 0 &&
                item.in === 0 &&
                item.out === 0
              )
            )
          }
          hover
        >
          <TableCell>{item.name}</TableCell>

          <TableCell
            align="right"
            style={{
              borderRight: "1px solid rgba(224, 224, 224, 1)",
            }}
          >
            {(
              item.received -
              item.spent +
              item.in -
              item.out +
              item.openingBalance
            ).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
          <TableCell
            align="right"
            style={{
              borderRight: "1px solid rgba(224, 224, 224, 1)",
            }}
          >
            {item.openingBalance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
          <TableCell
            align="right"
            style={{
              borderRight: "1px solid rgba(224, 224, 224, 1)",
            }}
          >
            {item.received.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
          <TableCell
            align="right"
            style={{
              borderRight: "1px solid rgba(224, 224, 224, 1)",
            }}
          >
            {item.spent.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
          <TableCell
            align="right"
            style={{
              borderRight: "1px solid rgba(224, 224, 224, 1)",
            }}
          >
            {item.in.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
          <TableCell
            align="right"
            style={{
              borderRight: "1px solid rgba(224, 224, 224, 1)",
            }}
          >
            {" "}
            {item.out.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
          <TableCell align="right">
            {(item.in - item.out).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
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

  const getAccount = (acName) => {
    return accountSummaryItems.find((account) => account.name === acName);
  };

  React.useEffect(() => {
    setInputRef(inputRef);
    setInitPdfName("Accounts Report");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputRef]);

  return (
    <div style={{ width: "100%" }}>
      <Paper
        className={classes.subPaper}
        elevation={0}
        style={{ paddingLeft: "20px", paddingRight: "20px" }}
        ref={inputRef}
      >
        <Grid
          container
          //xs={12}
          justify="center"
          style={{ marginBottom: "10px", marginTop: "5px" }}
        >
          <ReportHeader
            filters={setupData.fileFilters[filterIndex].filters}
            config={config}
            setupData={setupData}
            title="Accounts Report"
          />
        </Grid>
        <TableContainer
          id="pro-table"
          style={{
            width: "100%",
            //border: "1px solid rgba(224, 224, 224, 1)",
            marginTop: "25px",
          }}
        >
          <Table size="small">
            <TableHead className={classes.tableHead}>
              <TableRow className={classes.tableRow}>
                <TableCell colSpan={5} align="center">
                  Account Summary
                </TableCell>
                <TableCell
                  colSpan={4}
                  align="center"
                  style={{ borderLeft: "1px solid rgba(224, 224, 224, 1)" }}
                >
                  Transfer of Funds Between Accounts
                </TableCell>
              </TableRow>
              <TableRow className={classes.tableRow}>
                <TableCell style={{ width: "30%" }}>Account</TableCell>
                <TableCell
                  align="right"
                  style={{
                    borderRight: "1px solid rgba(224, 224, 224, 1)",
                    width: "10%",
                  }}
                >
                  Current Balance
                </TableCell>
                <TableCell
                  align="right"
                  style={{
                    borderRight: "1px solid rgba(224, 224, 224, 1)",
                    width: "10%",
                  }}
                >
                  Opening Balance
                </TableCell>
                <TableCell
                  align="right"
                  style={{
                    borderRight: "1px solid rgba(224, 224, 224, 1)",
                    width: "10%",
                  }}
                >
                  Received
                </TableCell>
                <TableCell
                  align="right"
                  style={{
                    borderRight: "1px solid rgba(224, 224, 224, 1)",
                    width: "10%",
                  }}
                >
                  Spent
                </TableCell>
                <TableCell align="right" style={{ width: "10%" }}>
                  In
                </TableCell>
                <TableCell align="right" style={{ width: "10%" }}>
                  Out
                </TableCell>
                <TableCell align="right" style={{ width: "10%" }}>
                  Net
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody style={{ width: "100%" }}>
              {accountSummaryItems.map((account, key) => {
                return (
                  !(
                    account.name === "Receivable" || account.name === "Payable"
                  ) && getRow(account, key)
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        <Grid container style={{ marginTop: "20px", marginBottom: "20px" }}>
          <Grid
            item
            container
            xs={12}
            justify="center"
            spacing={matchesXS || matchesSM || matchesMD ? 1 : 4}
          >
            <Grid item lg={actionToPdf ? 5 : 3} md={4} xs={12}>
              <div
                className={classes.summaryInfoContainerIncome}
                style={{
                  position: "relative",
                  cursor:
                    getAccount("Receivable").receivable > 0
                      ? "pointer"
                      : "inherit",
                }}
                onClick={(event) =>
                  navigateToTransaction(
                    event,
                    "Receivable",
                    getAccount("Receivable").receivable > 0
                  )
                }
              >
                <Typography className={classes.reportBadgeTitle}>
                  Receivable
                </Typography>
                <Typography
                  className={classes.reportBadgeHeading}
                  align="center"
                >
                  {getAccount("Receivable").receivable.toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}
                </Typography>
              </div>
            </Grid>
            <Grid item lg={actionToPdf ? 5 : 3} md={4} xs={12}>
              <div
                className={classes.summaryInfoContainerExpense}
                style={{
                  cursor:
                    getAccount("Payable").payable > 0 ? "pointer" : "inherit",
                }}
                onClick={(event) =>
                  navigateToTransaction(
                    event,
                    "Payable",
                    getAccount("Payable").payable > 0
                  )
                }
              >
                <Typography className={classes.reportBadgeTitle}>
                  Payable
                </Typography>
                <Typography
                  className={classes.reportBadgeHeading}
                  align="center"
                >
                  {getAccount("Payable").payable.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Typography>
              </div>
            </Grid>
          </Grid>
        </Grid>
      </Paper>
    </div>
  );
}
