import React, { useState } from "react";
import Typography from "@material-ui/core/Typography";
import Grid from "@material-ui/core/Grid";
import { useHistory } from "react-router-dom";

//// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetup, updateTempFilters } from "store/actions";

/// processor
import { cloneObject } from "processor/dataProcessor";

export default function OutstandingInfo(props) {
  const { records, actionToPdf } = props;
  const dispatch = useDispatch();
  const history = useHistory();
  const setupData = useSelector((state) => state.setupDataReducer);
  const filterIndex = useSelector((state) => state.filterIndex);
  const [outstandings, setOutstandings] = useState({
    payables: 0,
    receivables: 0,
    unreconcilled: 0,
  });

  const calculateOutstandings = () => {
    let updatedOutstandings = {
      payables: 0,
      receivables: 0,
      unreconcilled: 0,
    };
    for (var i = 0; i < records.length; i++) {
      let record = records[i];
      for (var j = 0; j < record.subRecords.length; j++) {
        let subRecord = record.subRecords[j];
        if (record.rec !== "Done") {
          updatedOutstandings.unreconcilled =
            updatedOutstandings.unreconcilled + subRecord.total;
        }
        if (subRecord.account === "Payable") {
          updatedOutstandings.payables =
            updatedOutstandings.payables + subRecord.total;
        } else if (subRecord.account === "Receivable") {
          updatedOutstandings.receivables =
            updatedOutstandings.receivables + subRecord.total;
        }
      }
    }
    setOutstandings(updatedOutstandings);
  };

  const navigateToTransaction = (event, filterType, navigate) => {
    if (navigate) {
      let setup = cloneObject(setupData);
      dispatch(updateTempFilters(setupData.fileFilters[filterIndex].filters));
      if (filterType === "rec") {
        setup.fileFilters[filterIndex].filters.rec = "Unreconciled";
      } else if (filterType === "Payable") {
        setup.fileFilters[filterIndex].filters.accountValue = ["Payable"];
      } else if (filterType === "Receivable") {
        setup.fileFilters[filterIndex].filters.accountValue = ["Receivable"];
      }
      dispatch(updateSetup(setup));
      history.push("/admin/records");
    }
  };

  React.useEffect(() => {
    calculateOutstandings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records]);

  return (
    <div
      style={{
        border: "1px solid rgba(224, 224, 224, 1)",
        marginRight: "10px",
        marginLeft: "10px",
        marginBottom: "10px",
        //width: "100%",
        height: actionToPdf ? "270px" : "350px",
      }}
    >
      <Grid container style={{ marginTop: "10px" }}>
        <Grid item xs={12}>
          <Typography
            style={{
              fontSize: "24px",
              textAlign: "center",
              marginBottom: "10px",
            }}
          >
            Outstandings
          </Typography>
        </Grid>
      </Grid>
      <Grid container style={{ marginTop: "10px" }}>
        <Grid item xs={12}>
          <div
            style={{
              border: "1px solid rgba(224, 224, 224, 1)",
              margin: "5px",
              padding: actionToPdf ? "10px" : "20px",
              display: "flex",

              justifyContent: "space-between",
              backgroundColor: "#edf6f9",
              cursor: outstandings.payables > 0 ? "pointer" : "inherit",
            }}
            onClick={(event) =>
              navigateToTransaction(event, "Payable", outstandings.payables > 0)
            }
          >
            <Typography
              style={{
                fontSize: "20px",
                textAlign: "left",
              }}
            >
              Payables
            </Typography>
            <Typography
              style={{
                fontSize: "20px",
                textAlign: "right",
              }}
            >
              {outstandings.payables.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </div>
        </Grid>
        <Grid item xs={12}>
          <div
            style={{
              border: "1px solid rgba(224, 224, 224, 1)",
              margin: "5px",
              padding: actionToPdf ? "10px" : "20px",
              display: "flex",

              justifyContent: "space-between",
              backgroundColor: "#edf6f9",
              cursor: outstandings.receivables > 0 ? "pointer" : "inherit",
            }}
            onClick={(event) =>
              navigateToTransaction(
                event,
                "Receivable",
                outstandings.receivables > 0
              )
            }
          >
            <Typography
              style={{
                fontSize: "20px",
                textAlign: "left",
              }}
            >
              Receivables
            </Typography>
            <Typography
              style={{
                fontSize: "20px",
                textAlign: "right",
              }}
            >
              {outstandings.receivables.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </div>
        </Grid>
        <Grid item xs={12}>
          <div
            style={{
              border: "1px solid rgba(224, 224, 224, 1)",
              margin: "5px",
              padding: actionToPdf ? "10px" : "20px",
              display: "flex",

              justifyContent: "space-between",
              backgroundColor: "#edf6f9",
              cursor: outstandings.unreconcilled > 0 ? "pointer" : "inherit",
            }}
            onClick={(event) =>
              navigateToTransaction(
                event,
                "rec",
                outstandings.unreconcilled > 0
              )
            }
          >
            <Typography
              style={{
                fontSize: "20px",
                textAlign: "left",
              }}
            >
              Unreconciled
            </Typography>
            <Typography
              style={{
                fontSize: "20px",
                textAlign: "right",
              }}
            >
              {outstandings.unreconcilled.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </div>
        </Grid>
      </Grid>
    </div>
  );
}
