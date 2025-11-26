import React, { useState } from "react";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import TableContainer from "@material-ui/core/TableContainer";
import Typography from "@material-ui/core/Typography";
import Button from "@material-ui/core/Button";
import Icon from "@material-ui/core/Icon";

// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetup } from "store/actions";
import { updateSetupOnServer } from "store/actions/api";
//// processor
import { cloneObject } from "processor/dataProcessor";

export default function HeadingCheck(props) {
  //const { displayPrompt } = props;
  const alphabets = [
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "W",
    "X",
    "Y",
    "Z",
  ];
  const dispatch = useDispatch();
  const setupData = useSelector((state) => state.setupDataReducer);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const [csv, setCsv] = useState([]);

  const getLoopItems = (length) => {
    var items = [];
    for (var i = 0; i <= length; i++) {
      if (i === 0) items.push("");
      else items.push(alphabets[i - 1]);
    }
    return items;
  };

  const selectHeadingFlag = (isHeading) => {
    var setup = cloneObject(setupData);
    setup.importProps.row1IsHeading = isHeading;
    setup.importProps.activeStep = 2;
    dispatch(updateSetup(setup));
    updateSetupOnServer(setup);
  };

  React.useEffect(() => {
    var setup = cloneObject(setupData);
    var csvListString = localStorage.getItem("proledger_csvList");
    if (csvListString) {
      var csvList = JSON.parse(csvListString);
      var csvObj = csvList.find((item) => item.file_id === config.file_id);
      if (csvObj) {
        setCsv(csvObj.csv);
      } else {
        setup.importProps.activeStep = 0;
        dispatch(updateSetup(setup));
        updateSetupOnServer(setup);
      }
    } else {
      setup.importProps.activeStep = 0;
      dispatch(updateSetup(setup));
      updateSetupOnServer(setup);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        //justifyContent: "center",
        //alignItems: "center",
        //marginBottom: "100px",
      }}
    >
      <div
        style={{
          width: "100%",
          //marginBottom: "30px",
          display: "flex",
          justifyContent: "center",
          //alignItems: "center",
        }}
      >
        <Typography>Is row 1 of CSV file a Column Heading?</Typography>
        <Button
          disableElevation
          style={{ marginLeft: "20px", marginRight: "10px" }}
          variant="contained"
          color="primary"
          onClick={() => selectHeadingFlag(true)}
        >
          Yes
        </Button>
        <Button
          disableElevation
          variant="contained"
          onClick={() => selectHeadingFlag(false)}
        >
          No
        </Button>
      </div>
      <div style={{ width: "100%", position: "relative", marginTop: "10px" }}>
        <div
          style={{
            position: "absolute",
            top: "65px",
            left: "-20px",
          }}
        >
          <Icon style={{ fontSize: 30, color: "red" }}>forward</Icon>
        </div>
        <TableContainer style={{ width: "100%" }}>
          <Table size="medium">
            <TableBody style={{ width: "100%" }}>
              {csv && (
                <TableRow>
                  {csv.length > 0 &&
                    getLoopItems(csv[0].length).map((c, i) => {
                      return (
                        <TableCell
                          key={i}
                          style={{
                            borderRight: "1px solid rgba(224, 224, 224, 1)",
                            borderTop:
                              i !== 0
                                ? "1px solid rgba(224, 224, 224, 1)"
                                : "inherit",
                            backgroundColor:
                              i !== 0 ? "rgba(224, 224, 224, 1)" : "inherit",
                          }}
                        >
                          {c}
                        </TableCell>
                      );
                    })}
                </TableRow>
              )}
              {csv &&
                csv.map((row, key1) => {
                  return (
                    key1 < 6 && (
                      <TableRow hover key={key1}>
                        <TableCell
                          style={{
                            borderLeft:
                              key1 === 0
                                ? "3px solid rgba(230, 57, 70, 0)"
                                : "inherit",
                            borderTop:
                              key1 === 0
                                ? "2px solid rgba(230, 57, 70, 1)"
                                : "inherit",
                            borderBottom:
                              key1 === 0
                                ? "2px solid rgba(230, 57, 70, 1)"
                                : "inherit",
                            backgroundColor: "rgba(224, 224, 224, 1)",
                            //borderBottom: "1px solid rgba(224, 224, 224, 0)",
                          }}
                        >
                          {key1 + 1}
                        </TableCell>
                        {row.map((cell, key2) => {
                          return (
                            <TableCell
                              key={key2}
                              style={{
                                borderTop:
                                  key1 === 0
                                    ? "2px solid rgba(230, 57, 70, 1)"
                                    : "inherit",
                                borderBottom:
                                  key1 === 0
                                    ? "2px solid rgba(230, 57, 70, 1)"
                                    : "inherit",
                              }}
                            >
                              {cell}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    )
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>
        <div
          style={{
            width: "100%",
            height: "200px",
            position: "absolute",
            bottom: "0px",
            backgroundImage:
              "linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,1))",
          }}
        ></div>
      </div>
    </div>
  );
}
