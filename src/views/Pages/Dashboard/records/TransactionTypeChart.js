import React, { useState } from "react";
import Chart from "chart.js";
import Typography from "@material-ui/core/Typography";
import Grid from "@material-ui/core/Grid";

export default function TransactionTypeChart(props) {
  const { records, actionToPdf } = props;
  const incomeColor = "#0093d6";
  const expenseColor = "#ec407a";
  const costOfGoodsColor = "#ff6e40";
  const netIncomeColor = "#2a9d8f";
  const [chartRef, setChartRef] = useState(null);

  const initializeGraph = () => {
    var ctx = document.getElementById("tChart").getContext("2d");
    setChartRef(
      new Chart(ctx, {
        type: "horizontalBar",
        data: {
          labels: ["Income", "Cost of Goods Sold", "Expense", "Net Income"],
          datasets: [
            {
              barPercentage: 0.8,
              categoryPercentage: 0.6,
              label: "Total",
              data: [8000, 1000, 2000, 5000],
              backgroundColor: [
                incomeColor,
                costOfGoodsColor,
                expenseColor,
                netIncomeColor,
              ],
            },
          ],
        },
        options: {
          tooltips: {
            callbacks: {
              label: function (tooltipItem, data) {
                return tooltipItem.xLabel.toLocaleString(undefined, {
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
                ticks: {
                  beginAtZero: true,
                },
              },
            ],
            yAxes: [
              {
                display: false,
                scaleLabel: {
                  display: false,
                  labelString: "Amount",
                },
              },
            ],
          },
        },
      })
    );
  };

  const prepareGraphData = () => {
    let tData = [0, 0, 0, 0];
    for (var i = 0; i < records.length; i++) {
      let record = records[i];
      for (var j = 0; j < record.subRecords.length; j++) {
        let subRecord = record.subRecords[j];
        if (subRecord.transactionType === "Income") {
          tData[0] = tData[0] + subRecord.total;
        } else if (subRecord.transactionType === "Cost of Goods Sold") {
          tData[1] = tData[1] + subRecord.total;
        } else if (subRecord.transactionType === "Expense") {
          tData[2] = tData[2] + subRecord.total;
        }
      }
    }
    tData[3] = tData[0] - tData[1] - tData[2];
    let updatedChart = chartRef;
    if (updatedChart) {
      updatedChart.data.datasets[0].data = tData;
      updatedChart.update();
      setChartRef(updatedChart);
    }
  };

  const generateLegend = () => {
    const legendData = [
      { label: "Income", color: incomeColor },
      { label: "COGS", color: costOfGoodsColor },
      { label: "Expense", color: expenseColor },
      { label: "Net Income", color: netIncomeColor },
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
  }, [records, chartRef]);

  return (
    <div
      style={{
        border: "1px solid rgba(224, 224, 224, 1)",
        marginRight: "10px",
        marginLeft: "10px",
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
            Transaction Types
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <div
            style={{ width: "100%", display: "flex", justifyContent: "center" }}
          >
            {generateLegend()}
          </div>
        </Grid>
      </Grid>
      <div
        style={{
          width: "100%",
          height: actionToPdf ? "200px" : "280px",
          position: "relative",
        }}
      >
        <canvas
          id="tChart"
          width="400"
          height={actionToPdf ? "200" : "280"}
        ></canvas>
      </div>
      <div className="html2pdf__page-break"></div>
    </div>
  );
}
