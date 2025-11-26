import React, { useState } from "react";
import Chart from "chart.js";
import Typography from "@material-ui/core/Typography";
import Grid from "@material-ui/core/Grid";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";

export default function TopExpensesChart(props) {
  const { records, actionToPdf } = props;
  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const [chartRef, setChartRef] = useState(null);
  const [expenseLength, setExpenseLength] = useState(0);

  const initializeGraph = () => {
    var ctx = document.getElementById("expenseChart").getContext("2d");
    setChartRef(
      new Chart(ctx, {
        type: "pie",
        data: {
          labels: [
            "Advertising & Promotion",
            "Gas & Oil",
            "Bank Charges",
            "Accounting",
            "Legal",
          ],
          datasets: [
            {
              label: "Total",
              data: [8000, 1000, 2000, 5000, 3000],
              backgroundColor: [
                "#e07a5f",
                "#3d405b",
                "#81b29a",
                "#ffb703",
                "#219ebc",
              ],
            },
          ],
        },
        options: {
          tooltips: {
            callbacks: {
              label: function (tooltipItem, data) {
                return (
                  data.labels[tooltipItem.index] +
                  " = " +
                  data.datasets[0].data[tooltipItem.index].toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )
                );
              },
            },
          },
          legend: {
            display: false,
            position: "right",
          },
          maintainAspectRatio: false,
        },
      })
    );
  };

  const prepareGraphData = () => {
    let expenses = [];
    for (var i = 0; i < records.length; i++) {
      let record = records[i];
      for (var j = 0; j < record.subRecords.length; j++) {
        let subRecord = record.subRecords[j];
        if (subRecord.transactionType === "Expense") {
          let expense = expenses.find(
            (_expense) => _expense.name === subRecord.category
          );
          if (expense) {
            expense.total = expense.total + subRecord.net;
          } else {
            expenses.push({ name: subRecord.category, total: subRecord.net });
          }
        }
      }
    }
    expenses.sort((a, b) => {
      return b.total - a.total;
    });
    setExpenseLength(expenses.length);
    loadChartData(expenses);
  };

  const loadChartData = (expenses) => {
    let upperLoopLimit = expenses.length > 5 ? 5 : expenses.length;
    let chartLabels = [];
    let chartData = [];
    for (var i = 0; i < upperLoopLimit; i++) {
      chartLabels.push(expenses[i].name);
      chartData.push(expenses[i].total);
    }
    let updatedChart = chartRef;
    updatedChart.data.labels = chartLabels;
    updatedChart.data.datasets[0].data = chartData;
    updatedChart.update();
    setChartRef(updatedChart);
  };

  const generateLegend = () => {
    let legend = <div></div>;
    if (chartRef && expenseLength > 0) {
      legend = chartRef.data.labels.map((item, key) => {
        return (
          <div
            key={key}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              marginRight: "10px",
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                backgroundColor: chartRef.data.datasets[0].backgroundColor[key],
                marginRight: "5px",
              }}
            />
            <Typography style={{ fontSize: "12px" }}>{item}</Typography>
          </div>
        );
      });
    }
    return legend;
  };

  React.useEffect(() => {
    initializeGraph();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (chartRef) prepareGraphData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, chartRef]);

  return (
    <div
      style={{
        border: "1px solid rgba(224, 224, 224, 1)",
        //margin: "10px",
        marginLeft: actionToPdf ? "10px" : matchesXS ? "10px" : "0px",
        marginRight: matchesXS ? "10px" : "0px",
        marginBottom: "10px",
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
            Top Expenses
          </Typography>
        </Grid>
      </Grid>
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          marginTop: "5px",
        }}
      >
        <div
          style={{
            width: actionToPdf ? "70%" : matchesXS ? "70%" : "100%",
            height: actionToPdf ? "200px" : matchesXS ? "230px" : "280px",
            marginRight: "10px",
            position: "relative",
          }}
        >
          <canvas
            id="expenseChart"
            width="100%"
            height={actionToPdf ? "200" : "280"}
          ></canvas>
        </div>
        <div
          style={{ width: actionToPdf ? "100%" : matchesXS ? "100%" : "50%" }}
        >
          {generateLegend()}
        </div>
      </div>
    </div>
  );
}
