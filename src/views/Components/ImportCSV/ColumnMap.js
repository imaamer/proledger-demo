import React, { useState } from "react";
import Icon from "@material-ui/core/Icon";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import Typography from "@material-ui/core/Typography";
import IconButton from "@material-ui/core/IconButton";
import TableContainer from "@material-ui/core/TableContainer";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import Dialog from "@material-ui/core/Dialog";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContentText from "@material-ui/core/DialogContentText";
import Slide from "@material-ui/core/Slide";
import LinearProgress from "@material-ui/core/LinearProgress";
import Box from "@material-ui/core/Box";
import PropTypes from "prop-types";

///// icons
import CloseIcon from "@material-ui/icons/Close";

//// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetup, addTempRecords } from "store/actions";
import { updateSetupOnServer, addTempRecordsOnServer } from "store/actions/api";

//// processor
import { checkTransactionType,cloneObject } from "processor/dataProcessor";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function ColumnMap(props) {
  const {
    classes,
    displayPrompt,
    nextBtnTriggered,
    setNextBtnTriggered,
    setTempRecordsUploading,
  } = props;

  const dispatch = useDispatch();

  const dateFormatList = [
    "dd/mm/yyyy",
    "mm/dd/yyyy",
    "yyyy/mm/dd",
    "yyyy/dd/mm",
  ];
  const setupData = useSelector((state) => state.setupDataReducer);
  const config = useSelector((state) => state.ledgerFileConfigReducer);

  const [waitDialogOpen, setWaitDialogOpen] = useState(false);
  const [progressValue, setProgressValue] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  var uploadSliceIndex = 0;

  const getDropdownMenu = (items, value, label, onChange, index) => {
    const getLabel = (str) => {
      if (str === "Tax 1") {
        return setupData.taxCollection[0].name;
      } else if (str === "Tax 2") {
        return setupData.taxCollection[1].name;
      } else {
        return str;
      }
    };

    return (
      <FormControl fullWidth variant="outlined" size="small">
        <InputLabel className={classes.selectLabel}>{label}</InputLabel>
        <Select
          MenuProps={{
            className: classes.selectMenu,
          }}
          classes={{
            select: classes.select,
          }}
          value={value}
          onChange={(event) => onChange(event, index)}
          label={label}
        >
          {items.map((item, index) => {
            return (
              <MenuItem
                key={index}
                classes={{
                  root: classes.selectMenuItem,
                  selected: classes.selectMenuItemSelected,
                }}
                value={label === "Account" ? item.name : item}
              >
                {label === "Account" ? item.name : getLabel(item)}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const onDropdownChange = (event, index) => {
    let value = event.target.value;
    var setup = cloneObject(setupData);

    for (var i = 0; i < setup.importProps.dataColumns.length; i++) {
      if (
        setup.importProps.dataColumns[i].matchedColumn === value &&
        value !== "Description"
      ) {
        setup.importProps.dataColumns[i].matchedColumn = "";
      }
    }
    setup.importProps.dataColumns[index].matchedColumn = value;
    dispatch(updateSetup(setup));
  };

  const onDateChange = (event) => {
    var setup = cloneObject(setupData);
    setup.importProps.defaultDateFormat = event.target.value;
    dispatch(updateSetup(setup));
  };

  const onAccountChange = (event) => {
    var setup = cloneObject(setupData);
    setup.importProps.defaultAccount = event.target.value;
    dispatch(updateSetup(setup));
  };

  const removeMatchedColumn = (index) => {
    var setup = cloneObject(setupData);
    setup.importProps.dataColumns[index].matchedColumn = "";
    dispatch(updateSetup(setup));
  };

  const finalizeColumnMatch = () => {
    if (!minimumColumnMatch()) {
      displayPrompt(
        <Typography>
          Map atleast 1 <strong>Column</strong>
        </Typography>
      );
    } else if (setupData.importProps.defaultAccount === "") {
      displayPrompt(
        <Typography>
          Please choose csv file <strong>Account</strong>
        </Typography>
      );
    } else if (setupData.importProps.defaultDateFormat === "") {
      displayPrompt(
        <Typography>
          Please choose <strong>Date Format</strong>
        </Typography>
      );
    } else {
      consolidateData();
    }
  };

  //// Converts raw csv data into proper data objects
  const consolidateData = () => {
    var csvListString = localStorage.getItem("proledger_csvList");
    var csvList = JSON.parse(csvListString);
    var csvObj = csvList.find((item) => item.file_id === config.file_id);
    if (csvObj) {
      const csv = csvObj.csv;
      var records = [];
      var indexes = getMappedIndexes();
      if (csv.length > 0) {
        for (
          var i = setupData.importProps.row1IsHeading ? 1 : 0;
          i < csv.length - 1;
          i++
        ) {
          var recordObj = {};
          var row = csv[i];

          ///// id
          recordObj.id = new Date().getTime() + "_" + i.toString();

          ///// rec
          recordObj.rec = "Select";

          ///// date
          recordObj.date =
            indexes["Date"].length === 0
              ? { data: "NA", status: "invalid" }
              : getDate(row, indexes["Date"]);

          ///// class
          recordObj.class =
            indexes["Class"].length === 0
              ? { data: "NA", status: "invalid" }
              : getClass(row, indexes["Class"]);

          ///// transaction type
          recordObj.transactionType = "Expense";

          ///// category
          recordObj.category =
            indexes["Category"].length === 0
              ? { data: "NA", status: "invalid" }
              : getCategory(row, indexes["Category"]);

          ///// description
          recordObj.description =
            indexes["Description"].length === 0
              ? { data: "", status: "valid" }
              : getDescription(row, indexes["Description"]);

          ///// total
          recordObj.total =
            indexes["Total"].length === 0
              ? { data: 0, status: "valid" }
              : getTotal(row, indexes["Total"]);

          ///// tax 1
          if (config.taxType === "2 Tax") {
            recordObj.tax1 =
              indexes["Tax 1"].length === 0
                ? { data: 0, status: "valid" }
                : getTax(row, indexes["Tax 1"]);

            ///// tax 2
            recordObj.tax2 =
              indexes["Tax 2"].length === 0
                ? { data: 0, status: "valid" }
                : getTax(row, indexes["Tax 2"]);
          } else if (config.taxType === "1 Tax") {
            ///// tax 1
            recordObj.tax1 =
              indexes["Tax 1"].length === 0
                ? { data: 0, status: "valid" }
                : getTax(row, indexes["Tax 1"]);
          }

          ///// tax figures
          recordObj.taxFigures = calculateTaxValues(recordObj);

          records.push(recordObj);
        }
      }
      setNextBtnTriggered("");
      setTotalRecords(records.length);
      sliceRecords(records);
    } else {
      var setup = cloneObject(setupData);
      setup.importProps.activeStep = 0;
      dispatch(updateSetup(setup));
      updateSetupOnServer(setup);
    }
  };

  const sliceRecords = (records) => {
    setTempRecordsUploading(true);
    let slices = [];
    uploadSliceIndex = 0;
    const sliceCount = Math.floor(records.length / 100);
    const sliceRemainder = records.length % 100;
    for (var i = 0; i < sliceCount; i++) {
      let lower = i * 100;
      let upper = i * 100 + 100;
      let slice = records.slice(lower, upper);
      slices.push(slice);
    }
    slices.push(
      records.slice(sliceCount * 100, sliceCount * 100 + sliceRemainder)
    );

    setWaitDialogOpen(true);
    setProgressValue(0);
    uploadRecordSlice(records, slices);
  };

  const uploadRecordSlice = (records, recordSlices) => {
    if (uploadSliceIndex < recordSlices.length) {
      addTempRecordsOnServer(recordSlices[uploadSliceIndex], config.file_id)
        .then((response) => {
          dispatch(addTempRecords(response.data));
          //let uploadMessage = "Uploading Records";
          if (recordSlices.length > 1) {
            const uploadPerc = Math.round(
              ((uploadSliceIndex + 1) / recordSlices.length) * 100
            );
            setProgressValue(uploadPerc);
            //uploadMessage = "Uploading Records: " + uploadPerc + "%";
          }
          uploadSliceIndex++;
          uploadRecordSlice(records, recordSlices);
        })
        .catch((error) => {
          setTempRecordsUploading(false);
          displayPrompt("Unable to load records");
          //console.log(error.message);
        });
    } else {
      allRecordsUploaded(records);
    }
  };

  const allRecordsUploaded = (records) => {
    var setup = cloneObject(setupData);
    setup.importProps.activeStep = 3;
    updateSetupOnServer(setup)
      .then((response) => {
        closeWaitDialog();
        gotoNextSteup(records, setup);
      })
      .catch((error) => {
        closeWaitDialog();
        gotoNextSteup(records, setup);
      });
  };

  const gotoNextSteup = (records, setup) => {
    setTempRecordsUploading(false);
    dispatch(updateSetup(setup));
  };

  const getMappedIndexes = () => {
    var indexes = {};
    for (var i = 0; i < setupData.importProps.defaultHeadings.length; i++) {
      indexes[setupData.importProps.defaultHeadings[i]] = [];
      for (var j = 0; j < setupData.importProps.dataColumns.length; j++) {
        if (
          setupData.importProps.dataColumns[j].matchedColumn ===
          setupData.importProps.defaultHeadings[i]
        ) {
          indexes[setupData.importProps.defaultHeadings[i]].push(j);
        }
      }
    }
    return indexes;
  };

  const getDate = (row, cellIndex) => {
    var obj = {};
    if (row[cellIndex[0]] === "" || row[cellIndex[0]] === undefined) {
      obj.data = "NA";
      obj.status = "invalid";
    } else {
      var date = new Date();

      var dateString = row[cellIndex[0]];
      if (!(dateString === undefined || dateString === "NaN")) {
        var dateArray = dateString.split("/");
        if (dateArray.length === 3) {
          if (setupData.importProps.defaultDateFormat === "dd/mm/yyyy") {
            date.setDate(dateArray[0]);
            date.setMonth(dateArray[1] - 1);
            date.setFullYear(dateArray[2]);
          } else if (setupData.importProps.defaultDateFormat === "mm/dd/yyyy") {
            date.setMonth(dateArray[0] - 1);
            date.setDate(dateArray[1]);
            date.setFullYear(dateArray[2]);
          } else if (setupData.importProps.defaultDateFormat === "yyyy/mm/dd") {
            date.setFullYear(dateArray[0]);
            date.setMonth(dateArray[1] - 1);
            date.setDate(dateArray[2]);
          } else if (setupData.importProps.defaultDateFormat === "yyyy/dd/mm") {
            date.setFullYear(dateArray[0]);
            date.setDate(dateArray[1]);
            date.setMonth(dateArray[2] - 1);
          }
          if (date.toDateString() === "Invalid Date") {
            obj.data = date.toDateString();
            obj.status = "invalid";
          } else {
            obj.data = date.getTime();
            obj.status = "valid";
          }
        } else {
          obj.data = "NA";
          obj.status = "invalid";
        }
      } else {
        obj.data = "NA";
        obj.status = "invalid";
      }
    }
    return obj;
  };

  const getClass = (row, cellIndex) => {
    var obj = {};
    if (row[cellIndex[0]] === "" || row[cellIndex[0]] === undefined) {
      obj.data = "NA";
      obj.status = "invalid";
    } else if (
      !setupData.classCollection.find(
        (_class) => _class.name === row[cellIndex[0]]
      )
    ) {
      obj.data = row[cellIndex[0]];
      obj.status = "invalid";
    } else {
      obj.data = row[cellIndex[0]];
      obj.status = "valid";
    }

    return obj;
  };

  const getCategory = (row, cellIndex) => {
    var obj = {};
    if (row[cellIndex[0]] === "" || row[cellIndex[0]] === undefined) {
      obj.data = "NA";
      obj.status = "invalid";
    } else if (checkTransactionType(row[cellIndex[0]], setupData) === "") {
      obj.data = row[cellIndex[0]];
      obj.status = "invalid";
    } else {
      obj.data = row[cellIndex[0]];
      obj.status = "valid";
    }
    return obj;
  };

  const getDescription = (row, cellIndex) => {
    var obj = {};
    var str = "";
    for (var i = 0; i < cellIndex.length; i++) {
      str =
        str +
        (!(row[cellIndex[i]] === undefined || row[cellIndex[i]] === "")
          ? row[cellIndex[i]] + (i < cellIndex.length - 1 ? ", " : "")
          : "");
    }
    obj.data = str;
    obj.status = "valid";
    return obj;
  };

  const getTotal = (row, cellIndex) => {
    var obj = {};
    if (
      row[cellIndex] === "" ||
      row[cellIndex] === undefined ||
      row[cellIndex] === "NaN"
    ) {
      obj.data = 0;
    } else {
      if (row[cellIndex]) {
        obj.data = Number(row[cellIndex].split(",").join(""));
        if (isNaN(obj.data)) {
          obj.data = 0;
        }
      } else {
        obj.data = 0;
      }
    }
    obj.data = Math.abs(obj.data);
    obj.status = "valid";
    return obj;
  };

  const getTax = (row, cellIndex) => {
    var obj = {};
    if (row[cellIndex] === "" || row[cellIndex] === undefined) {
      obj.data = 0;
    } else {
      if (row[cellIndex]) {
        obj.data = Number(row[cellIndex].split(",").join(""));
      } else {
        obj.data = 0;
      }
    }
    obj.status = "valid";
    return obj;
  };

  const calculateTaxValues = (record) => {
    let tax1 = 0;
    let tax2 = 0;
    let tax1Rate = parseFloat(setupData.taxCollection[0].rate);
    let tax2Rate = parseFloat(setupData.taxCollection[1].rate);
    let tax1Perc = tax1Rate / 100;
    let tax2Perc = tax2Rate / 100;
    let taxes = [
      {
        id: "0",
        name: setupData.taxCollection[0].name,
        value: 0,
        adjustment: 0,
        selected: false,
      },
      {
        id: "1",
        name: setupData.taxCollection[1].name,
        value: 0,
        adjustment: 0,
        selected: false,
      },
    ];

    if (config.taxType === "1 Tax") {
      taxes[0].selected = record.tax1.data === 0 ? false : true;
    } else if (config.taxType === "2 Tax") {
      taxes[0].selected = record.tax1.data === 0 ? false : true;
      taxes[1].selected = record.tax2.data === 0 ? false : true;
    }
    /////////////////////////////
    if (!taxes[0].selected) {
      tax1Perc = 0;
    }
    if (!taxes[1].selected) {
      tax2Perc = 0;
    }
    /////////////////////////////
    let totalTax = tax1Perc + tax2Perc + 1;
    let net = record.total.data / totalTax;
    tax1 = net * tax1Perc;
    tax2 = net * tax2Perc;
    /////////////////////////////
    taxes[0].value = tax1;
    taxes[1].value = tax2;

    ///////////
    if (config.taxType === "1 Tax") {
      taxes[0].adjustment = Number(record.tax1.data) - tax1;
    }
    if (config.taxType === "2 Tax") {
      taxes[0].adjustment = Number(record.tax1.data) - tax1;
      taxes[1].adjustment = Number(record.tax2.data) - tax2;
    }
    net = net - (taxes[0].adjustment + taxes[1].adjustment);
    return { taxes: taxes, net: net };
  };

  const minimumColumnMatch = () => {
    for (var i = 0; i < setupData.importProps.dataColumns.length; i++) {
      if (setupData.importProps.dataColumns[i].matchedColumn !== "") {
        return true;
      }
    }
    return false;
  };

  const closeWaitDialog = () => {
    setWaitDialogOpen(false);
  };

  React.useEffect(() => {
    if (nextBtnTriggered !== "") {
      finalizeColumnMatch();
      //setActiveStep(3);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextBtnTriggered]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "space-around",
      }}
    >
      <div
        id="column-map"
        style={{
          width: "700px",
          paddingLeft: "20px",
          paddingRight: "20px",
        }}
      >
        <div
          style={{
            width: "100%",
            marginRight: "26px",
            marginBottom: "20px",
            //borderBottom: "1px solid rgba(224, 224, 224, 1)",
          }}
        >
          <Typography
            style={{
              fontSize: "18px",
              fontWeight: "bold",
              color: "rgba(0, 0, 0, 0.6)",
            }}
          >
            Map CSV columns by selecting data points from dropdown menu
          </Typography>
        </div>
        <div style={{ paddingBottom: "20px" }}>
          {setupData.importProps.dataColumns.map((dataColumn, index) => {
            return (
              <div
                key={index}
                style={{
                  width: "100%px",
                  height: "162px",
                  display: "flex",
                  justifyContent: "space-between",

                  marginBottom: "20px",
                }}
              >
                <TableContainer
                  style={{
                    width: "60%",
                    border: "1px solid rgba(224, 224, 224, 1)",
                  }}
                >
                  <Table size="small">
                    <TableBody style={{ width: "100%" }}>
                      {dataColumn.data.map((row, index2) => {
                        return (
                          <TableRow
                            key={index2}
                            hover
                            style={{
                              height: "40px",
                              backgroundColor:
                                index2 === 0 && "rgba(224, 224, 224, .5)",
                            }}
                          >
                            <TableCell
                              align="center"
                              style={{
                                width: "60px",
                                borderRight:
                                  index2 === 0
                                    ? null
                                    : "1px solid rgba(224, 224, 224, 1)",
                                borderBottom:
                                  index2 !== dataColumn.data.length - 1
                                    ? null
                                    : "inherit",
                                backgroundColor: "rgba(224, 224, 224, .5)",
                              }}
                            >
                              <Typography style={{ fontSize: "14px" }}>
                                {row.rowTitle}
                              </Typography>
                            </TableCell>
                            <TableCell
                              style={{
                                borderBottom:
                                  index2 !== dataColumn.data.length - 1
                                    ? null
                                    : "inherit",
                              }}
                            >
                              <Typography
                                style={{
                                  fontSize: "14px",
                                  paddingLeft: "10px",
                                }}
                              >
                                {row.itemName}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Icon
                  id="arrow-icon"
                  style={{
                    fontSize: 30,
                    color: "#0093d6",
                    marginTop: "5px",
                  }}
                >
                  forward
                </Icon>
                <div
                  id="column-dropdown"
                  style={{
                    width: "30%",
                    display: "flex",
                  }}
                >
                  {getDropdownMenu(
                    setupData.importProps.defaultHeadings,
                    dataColumn.matchedColumn,
                    "Select Heading",
                    onDropdownChange,
                    index
                  )}
                  <div>
                    {dataColumn.matchedColumn !== "" && (
                      <IconButton
                        style={{
                          padding: 0,
                          backgroundColor: "transparent",
                          marginTop: "10px",
                          marginLeft: "10px",
                        }}
                        size="small"
                        onClick={() => removeMatchedColumn(index)}
                      >
                        <CloseIcon
                          color="primary"
                          style={{ fontSize: "18px" }}
                        />
                      </IconButton>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div
        id="divider"
        style={{
          width: "2px",
          height: "265px",
          borderRight: "1px solid rgba(224, 224, 224, 1)",
          marginTop: "5px",
        }}
      ></div>
      <div
        id="default-values"
        style={{
          width: "300px",
          height: "500px",
          //border: "1px solid rgba(224, 224, 224, 1)",
          padding: "20px",
          paddingTop: "0px",
        }}
      >
        <div
          style={{
            width: "100%",
            marginRight: "26px",
            marginBottom: "20px",
            paddingBottom: "10px",
          }}
        >
          <Typography
            style={{
              fontSize: "18px",
              fontWeight: "bold",
              marginBottom: "20px",
              color: "rgba(0, 0, 0, 0.6)",
            }}
          >
            Select CSV Account
          </Typography>
          {getDropdownMenu(
            setupData.accountCollection,
            setupData.importProps.defaultAccount,
            "Account",
            onAccountChange
          )}
        </div>
        <div
          style={{
            width: "100%",
            marginRight: "26px",
            marginBottom: "20px",
            paddingBottom: "10px",
          }}
        >
          <Typography
            style={{
              fontSize: "18px",
              fontWeight: "bold",
              marginBottom: "20px",
              color: "rgba(0, 0, 0, 0.6)",
            }}
          >
            Select CSV Date Format
          </Typography>
          {getDropdownMenu(
            dateFormatList,
            setupData.importProps.defaultDateFormat,
            "Date Format",
            onDateChange
          )}
        </div>
      </div>
      <Dialog
        open={waitDialogOpen}
        TransitionComponent={Transition}
        keepMounted
        //onClose={closePrompt}
        style={{ zIndex: 3000 }}
      >
        <DialogTitle>Processing records</DialogTitle>
        <DialogContent style={{ minWidth: "400px" }}>
          <DialogContentText>
            Please wait while we process the records
          </DialogContentText>
          <div style={{ marginBottom: "10px" }}>
            {totalRecords > 100 ? (
              <LinearProgressWithLabel value={progressValue} />
            ) : (
              <LinearProgress />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LinearProgressWithLabel(props) {
  return (
    <Box display="flex" alignItems="center">
      <Box width="100%" mr={1}>
        <LinearProgress variant="determinate" {...props} />
      </Box>
      <Box minWidth={35}>
        <Typography variant="body2" color="textSecondary">{`${Math.round(
          props.value
        )}%`}</Typography>
      </Box>
    </Box>
  );
}

LinearProgressWithLabel.propTypes = {
  /**
   * The value of the progress indicator for the determinate and buffer variants.
   * Value between 0 and 100.
   */
  value: PropTypes.number.isRequired,
};
