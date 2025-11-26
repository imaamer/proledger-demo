import React from "react";
import Grid from "@material-ui/core/Grid";
import Typography from "@material-ui/core/Typography";

//// icons

export default function ReportHeader(props) {
  const { filters, setupData, config, title } = props;

  const getHeadingDate = () => {
    if (filters.dateComparatorValue === "All") {
      return "All Dates";
    } else if (filters.dateComparatorValue === "Between") {
      return (
        getFormatedDate(filters.selectedDate1) +
        " To " +
        getFormatedDate(filters.selectedDate2)
      );
    } else if (filters.dateComparatorValue === "On") {
      return getFormatedDate(filters.selectedDate1);
    } else if (filters.dateComparatorValue === "Before") {
      return "Before: " + getFormatedDate(filters.selectedDate1);
    } else if (filters.dateComparatorValue === "After") {
      return "After: " + getFormatedDate(filters.selectedDate1);
    }
  };

  const getFormatedDate = (_date) => {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    let [month, date, year] = new Date(_date)
      .toLocaleDateString("en-US")
      .split("/");
    return monthNames[month - 1] + " " + date + ", " + year;
  };

  return (
    <Grid
      item
      container
      xs={12}
      justify="center"
      style={{ marginBottom: "10px", marginTop: "5px" }}
    >
      <Grid item xs={12} style={{ marginBottom: "0px" }}>
        <div style={{ width: "100%", display: "flex" }}>
          <div style={{ flex: 1 }}>
            <Typography
              style={{
                width: "100%",
                textAlign: "center",
                fontSize: 24,
              }}
            >
              {setupData.businessName}
            </Typography>
          </div>
        </div>
      </Grid>
      <Grid item xs={12} style={{ marginBottom: "0px" }}>
        <Typography
          style={{
            width: "100%",
            textAlign: "center",
            fontSize: 24,
            fontWeight: "bold",
          }}
        >
          {title === "Graphs" ? title + " (" + getHeadingDate() + ")" : title}
        </Typography>
      </Grid>
      {title !== "Graphs" && (
        <Grid item xs={12} style={{ marginBottom: "10px" }}>
          <Typography
            style={{
              width: "100%",
              textAlign: "center",
              fontSize: 20,
            }}
          >
            {getHeadingDate()}
          </Typography>
        </Grid>
      )}
      <Grid item xs={6} sm={6}>
        <div style={{ width: "100%" }}>
          <div style={{ display: "flex" }}>
            <Typography
              style={{
                textAlign: "left",
                fontSize: 14,
                fontWeight: "bold",
              }}
            >
              Accounts:
            </Typography>
            <Typography
              noWrap
              style={{
                marginLeft: "10px",
                textAlign: "left",
                fontSize: 14,
              }}
            >
              {filters.accountValue.find((item) => item === "All")
                ? "All"
                : filters.accountValue.join(", ")}
            </Typography>
          </div>

          <div style={{ display: "flex" }}>
            <Typography
              style={{
                textAlign: "left",
                fontSize: 14,
                fontWeight: "bold",
              }}
            >
              Class:
            </Typography>
            <Typography
              noWrap
              style={{
                marginLeft: "10px",
                textAlign: "left",
                fontSize: 14,
              }}
            >
              {filters.classValue.find((item) => item === "All")
                ? "All"
                : filters.classValue.join(", ")}
            </Typography>
          </div>
        </div>
      </Grid>
      <Grid item xs={6} sm={6}>
        <div>
          <div
            style={{
              display: "flex",
              width: "100%",
              justifyContent: "flex-end",
            }}
          >
            <Typography
              style={{
                textAlign: "right",
                fontSize: 14,
                fontWeight: "bold",
              }}
            >
              File:
            </Typography>
            <Typography
              noWrap
              style={{
                marginLeft: "10px",
                textAlign: "right",
                fontSize: 14,
              }}
            >
              {config && config.name}
            </Typography>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <Typography
              style={{
                textAlign: "right",
                fontSize: 14,
                fontWeight: "bold",
              }}
            >
              Dated:
            </Typography>
            <Typography
              noWrap
              style={{
                marginLeft: "10px",
                textAlign: "right",
                fontSize: 14,
              }}
            >
              {getFormatedDate(new Date())}
            </Typography>
          </div>
        </div>
      </Grid>
    </Grid>
  );
}
