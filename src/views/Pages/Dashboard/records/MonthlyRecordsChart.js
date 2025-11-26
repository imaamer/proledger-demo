import React, { useState } from "react";
import Chart from "chart.js";
import Typography from "@material-ui/core/Typography";
import Grid from "@material-ui/core/Grid";
import IconButton from "@material-ui/core/IconButton";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { useTheme } from "@material-ui/core/styles";

//// store
import { useSelector, useDispatch } from "react-redux";

import { updateSetupOnServer } from "store/actions/api";
import { updateSetup } from "store/actions";

import { cloneObject } from "processor/dataProcessor";

//////// icons
import NavBeforeIcon from "@material-ui/icons/NavigateBefore";
import NavNextIcon from "@material-ui/icons/NavigateNext";

export default function MonthlyRecordsChart(props) {
  const { records, actionToPdf } = props;

  const dispatch = useDispatch();

  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesXM = useMediaQuery(theme.breakpoints.down("xs"));

  const setupData = useSelector((state) => state.setupDataReducer);
  const [graphData, setGraphData] = useState([]);
  const [mixedChart, setMixedChart] = useState(null);

  const incomeColor = "#0093d6";
  const expenseColor = "#ec407a";
  const costOfGoodsColor = "#ff6e40";
  const netColor = "#2a9d8f";
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const initializeGraph = () => {
    var ctx = document.getElementById("myChart").getContext("2d");
    setMixedChart(
      new Chart(ctx, {
        type: "bar",
        data: {
          datasets: [
            {
              label: "Net Income",
              data: [],
              backgroundColor: netColor,
              borderColor: netColor,
              lineTension: 0,
              fill: "true",
              type: "line",
            },
            {
              barPercentage: 0.8,
              categoryPercentage: 0.6,
              label: "Income",
              stack: "Stack 0",
              data: [],
              backgroundColor: [
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
                incomeColor,
              ],
            },
            {
              barPercentage: 0.8,
              categoryPercentage: 0.6,
              label: "Expense",
              stack: "Stack 1",
              data: [],
              backgroundColor: [
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
                expenseColor,
              ],
            },
            {
              barPercentage: 0.8,
              categoryPercentage: 0.6,
              label: "Cost of Goods Sold",
              stack: "Stack 1",
              data: [],
              backgroundColor: [
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
                costOfGoodsColor,
              ],
            },
          ],
          labels: [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Aug",
            "Nov",
            "Dec",
          ],
        },
        options: {
          tooltips: {
            callbacks: {
              label: function (tooltipItem, data) {
                return tooltipItem.yLabel.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                });
              },
            },
          },
          legend: {
            display: false,
            position: "top",
          },
          layout: {
            padding: 20,
          },
          maintainAspectRatio: false,
          scales: {
            xAxes: [
              {
                display: true,
                scaleLabel: {
                  display: false,
                  labelString: "Month",
                },
                stacked: true,
              },
            ],
            yAxes: [
              {
                stacked: true,
                display: true,
                scaleLabel: {
                  display: false,
                  labelString: "Amount",
                },
                ticks: {
                  beginAtZero: true,
                },
              },
            ],
          },
        },
      })
    );
  };

  const prepareGraphData = () => {
    let years = [];
    let currentYear = new Date().getFullYear();
    if (records.length > 0) {
      records.sort((a, b) => {
        return a.date - b.date;
      });
      let firstYear = new Date(records[0].date).getFullYear();
      let lastYear = new Date(records[records.length - 1].date).getFullYear();
      let totalYears = lastYear - firstYear + 1;
      currentYear = lastYear;
      if (setupData.financialMonth > 0) {
        totalYears++;
      }
      if (
        setupData.selectedDashboardYear < firstYear ||
        setupData.selectedDashboardYear > lastYear
      ) {
        let _setup = cloneObject(setupData);
        _setup.selectedDashboardYear = lastYear;
        dispatch(updateSetup(_setup));
        updateSetupOnServer(_setup);
      } else {
        currentYear = setupData.selectedDashboardYear;
      }

      for (var i = 0; i < totalYears; i++) {
        let year = lastYear - i;
        var yearObj = {
          year: year,
          income: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          expense: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          costOfGoodsSold: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          net: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        };
        years.push(yearObj);
      }
      calculateGraphData(years, currentYear);
    } else {
      if (mixedChart) {
        let updateMixedChart = mixedChart;
        updateMixedChart.data.datasets[0].data = [];
        updateMixedChart.data.datasets[1].data = [];
        updateMixedChart.data.datasets[2].data = [];

        ////////// Graph Labels /////////////////
        let months = [];
        let trackingIndex = setupData.financialMonth;
        for (var j = 0; j < 12; j++) {
          let month = monthNames[trackingIndex];

          if (setupData.financialMonth > 0) {
            if (trackingIndex >= setupData.financialMonth) {
              month = month + "-" + currentYear;
            } else {
              month = month + "-" + (currentYear + 1);
            }
          }
          months.push(month);
          trackingIndex++;
          if (trackingIndex > 11) {
            trackingIndex = 0;
          }
        }
        updateMixedChart.data.labels = months;

        //////// Update Graph ////////////

        updateMixedChart.update();
        setMixedChart(updateMixedChart);
        setGraphData([]);
      }
    }
  };

  const calculateGraphData = (years, currentYear) => {
    for (var i = 0; i < records.length; i++) {
      let record = records[i];
      let date = new Date(records[i].date);
      let yearObj = years.find((year) => year.year === date.getFullYear());
      for (var j = 0; j < record.subRecords.length; j++) {
        let subRecord = record.subRecords[j];
        if (subRecord.transactionType === "Expense") {
          yearObj.expense[date.getMonth()] =
            yearObj.expense[date.getMonth()] + subRecord.net;
        } else if (subRecord.transactionType === "Cost of Goods Sold") {
          yearObj.costOfGoodsSold[date.getMonth()] =
            yearObj.costOfGoodsSold[date.getMonth()] + subRecord.net;
        } else if (subRecord.transactionType === "Income") {
          yearObj.income[date.getMonth()] =
            yearObj.income[date.getMonth()] + subRecord.net;
        }
      }
    }
    calculateNetGraphData(years, currentYear);
  };

  const calculateNetGraphData = (years, currentYear) => {
    for (var i = 0; i < years.length; i++) {
      let yearObj = years[i];
      for (var j = 0; j < 12; j++) {
        yearObj.net[j] =
          yearObj.income[j] - yearObj.expense[j] - yearObj.costOfGoodsSold[j];
      }
    }
    setGraphData(years);
    loadGraphData(compileDataObj(currentYear, years));
  };

  const switchYear = (year) => {
    if (graphData.length > 0) {
      if (
        year < graphData[0].year + 1 &&
        year > graphData[graphData.length - 1].year - 1
      ) {
        let _setup = cloneObject(setupData);
        _setup.selectedDashboardYear = year;
        dispatch(updateSetup(_setup));
        updateSetupOnServer(_setup);

        loadGraphData(compileDataObj(year, graphData));
      }
    }
  };

  const compileDataObj = (year, sourceData) => {
    let dataObj = {
      year: 0,
      income: [],
      expense: [],
      costOfGoodsSold: [],
      net: [],
    };
    if (setupData.financialMonth === 0) {
      dataObj = sourceData.find((dataObj) => dataObj.year === year);
    } else {
      let year1Obj = sourceData.find((dataObj) => dataObj.year === year);
      let year2Obj = sourceData.find((dataObj) => dataObj.year === year + 1);
      for (var i = setupData.financialMonth; i < 12; i++) {
        dataObj.year = year;
        dataObj.income.push(year1Obj.income[i]);
        dataObj.expense.push(year1Obj.expense[i]);
        dataObj.costOfGoodsSold.push(year1Obj.costOfGoodsSold[i]);
        dataObj.net.push(year1Obj.net[i]);
      }
      for (var j = 0; j < setupData.financialMonth; j++) {
        if (year2Obj) {
          dataObj.income.push(year2Obj.income[j]);
          dataObj.expense.push(year2Obj.expense[j]);
          dataObj.costOfGoodsSold.push(year2Obj.costOfGoodsSold[j]);
          dataObj.net.push(year2Obj.net[j]);
        } else {
          dataObj.income.push(0);
          dataObj.expense.push(0);
          dataObj.costOfGoodsSold.push(0);
          dataObj.net.push(0);
        }
      }
    }
    return dataObj;
  };

  const loadGraphData = (dataObj) => {
    let updateMixedChart = mixedChart;
    if (mixedChart) {
      updateMixedChart.data.datasets[0].data = dataObj.net;
      updateMixedChart.data.datasets[1].data = dataObj.income;
      updateMixedChart.data.datasets[2].data = dataObj.expense;
      updateMixedChart.data.datasets[3].data = dataObj.costOfGoodsSold;

      ////////// Graph Labels /////////////////
      let months = [];
      let trackingIndex = setupData.financialMonth;
      for (var i = 0; i < 12; i++) {
        let month = monthNames[trackingIndex];

        if (setupData.financialMonth > 0) {
          if (trackingIndex >= setupData.financialMonth) {
            month = month + "-" + dataObj.year;
          } else {
            month = month + "-" + (dataObj.year + 1);
          }
        }
        months.push(month);
        trackingIndex++;
        if (trackingIndex > 11) {
          trackingIndex = 0;
        }
      }
      updateMixedChart.data.labels = months;

      //////// Update Graph ////////////
      updateMixedChart.update();
      setMixedChart(updateMixedChart);
    }
  };

  const generateLegend = () => {
    const legendData = [
      { label: "Income", color: incomeColor },
      { label: "COGS", color: costOfGoodsColor },
      { label: "Expense", color: expenseColor },
      { label: "Net Income", color: netColor },
    ];
    let legend = legendData.map((item, key) => {
      return (
        <div
          key={key}
          style={{ display: "flex", alignItems: "center", marginRight: "10px" }}
        >
          <div
            style={{
              width: "10px",
              height: "10px",
              backgroundColor: item.color,
              marginRight: "5px",
            }}
          />
          <Typography style={{ fontSize: "12px" }}>{item.label}</Typography>
        </div>
      );
    });
    return legend;
  };

  React.useEffect(() => {
    initializeGraph();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useEffect(() => {
    prepareGraphData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, mixedChart]);

  return (
    <div
      style={{
        border: "1px solid rgba(224, 224, 224, 1)",
        margin: "10px",
      }}
    >
      <Grid container style={{ marginTop: "10px" }}>
        {!(matchesSM || matchesXM) && <Grid item xs={3}></Grid>}
        <Grid item xs={matchesSM ? 9 : 6}>
          <Typography
            style={{
              fontSize: "24px",
              textAlign: matchesSM ? "left" : "center",
              marginBottom: "10px",
              marginLeft: matchesSM ? "10px" : "inherit",
            }}
          >
            Income vs Expense
          </Typography>
        </Grid>
        <Grid item xs={3}>
          <div
            style={{
              display: "flex",
              paddingRight: "10px",
              marginTop: "5px",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <IconButton
              onClick={() => switchYear(setupData.selectedDashboardYear - 1)}
              style={{ padding: 0, backgroundColor: "transparent" }}
            >
              <NavBeforeIcon color="primary" />
            </IconButton>
            <Typography
              color="primary"
              style={{
                fontSize: "16px",
                fontWeight: "bold",
                paddingTop: "2px",
              }}
            >
              {setupData.financialMonth === 0
                ? setupData.selectedDashboardYear
                : setupData.selectedDashboardYear +
                  "-" +
                  (setupData.selectedDashboardYear + 1)}
            </Typography>
            <IconButton
              onClick={() => switchYear(setupData.selectedDashboardYear + 1)}
              style={{ padding: 0, backgroundColor: "transparent" }}
            >
              <NavNextIcon color="primary" />
            </IconButton>
          </div>
        </Grid>
      </Grid>
      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        {generateLegend()}
      </div>
      <div
        style={{
          width: "100%",
          height: actionToPdf ? "200px" : "350px",
          position: "relative",
        }}
      >
        <canvas
          id="myChart"
          width="400"
          height={actionToPdf ? "200" : "350"}
        ></canvas>
      </div>
    </div>
  );
}
