import React from "react";
import Paper from "@material-ui/core/Paper";
import Grid from "@material-ui/core/Grid";
import Typography from "@material-ui/core/Typography";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { useHistory } from "react-router-dom";
import { useTheme } from "@material-ui/core/styles";
import ReportHeader from "./ReportHeader";

import { useRef } from "react";

///// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetup, updateTempFilters } from "store/actions";

//// processor
import { cloneObject } from "processor/dataProcessor";

export default function ReconciliationSummary(props) {
  const {
    classes,
    reconciliationSummary,
    setInputRef,
    actionToPdf,
    setInitPdfName,
  } = props;

  const history = useHistory();
  const dispatch = useDispatch();

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));

  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const setupData = useSelector((state) => state.setupDataReducer);
  const filterIndex = useSelector((state) => state.filterIndex);

  const inputRef = useRef(null);

  const navigateToTransaction = (event, recValue, navigate) => {
    if (navigate) {
      dispatch(updateTempFilters(setupData.fileFilters[filterIndex].filters));
      let setup = cloneObject(setupData);
      setup.fileFilters[filterIndex].filters.rec = recValue;
      dispatch(updateSetup(setup));
      history.push("/admin/records");
    }
  };

  React.useEffect(() => {
    setInputRef(inputRef);
    setInitPdfName("Reconciliation Report");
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
        <Grid container style={{ marginTop: "0px", marginBottom: "20px" }}>
          <ReportHeader
            filters={setupData.fileFilters[filterIndex].filters}
            config={config}
            setupData={setupData}
            title="Reconciliation Report"
          />

          <Grid
            item
            container
            xs={12}
            spacing={matchesXS || matchesSM || matchesMD ? 1 : 4}
            justify="center"
            style={{ marginTop: "25px" }}
          >
            <Grid item lg={actionToPdf ? 5 : 3} md={4} xs={12}>
              <div
                className={classes.summaryInfoContainerIncome}
                style={{
                  cursor:
                    reconciliationSummary.totalAmount > 0
                      ? "pointer"
                      : "inherit",
                }}
                onClick={(event) =>
                  navigateToTransaction(
                    event,
                    "Unreconciled",
                    reconciliationSummary.totalAmount > 0
                  )
                }
              >
                <Typography className={classes.reportBadgeTitle}>
                  Total Unreconciled
                </Typography>
                <Typography
                  className={classes.reportBadgeHeading}
                  align="center"
                >
                  {reconciliationSummary.totalAmount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Typography>
              </div>
            </Grid>
            <Grid item lg={actionToPdf ? 5 : 3} md={4} xs={12}>
              <div
                className={classes.summaryInfoContainerExpense}
                style={{
                  cursor:
                    reconciliationSummary.totalEntries > 0
                      ? "pointer"
                      : "inherit",
                }}
                onClick={(event) =>
                  navigateToTransaction(
                    event,
                    "Unreconciled",
                    reconciliationSummary.totalEntries > 0
                  )
                }
              >
                <Typography className={classes.reportBadgeTitle}>
                  Number of Unreconciled Entries
                </Typography>
                <Typography
                  className={classes.reportBadgeHeading}
                  align="center"
                >
                  {reconciliationSummary.totalEntries}
                </Typography>
              </div>
            </Grid>
          </Grid>
        </Grid>
      </Paper>
    </div>
  );
}
