import React, { useState } from "react";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import TextField from "@material-ui/core/TextField";
import PropTypes from "prop-types";
import NumberFormat from "react-number-format";
import Typography from "@material-ui/core/Typography";
import Grid from "@material-ui/core/Grid";
import IconButton from "@material-ui/core/IconButton";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import Button from "@material-ui/core/Button";

import DateFnsUtils from "@date-io/date-fns";
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from "@material-ui/pickers";

//// processor
import {
  mergeCategories,
  checkTransactionType,
  cloneObject,
} from "processor/dataProcessor";

//// store
import { useSelector, useDispatch } from "react-redux";

import { updateSetupOnServer } from "store/actions/api";
import { updateSetup } from "store/actions";

//// icons
import AddCircleOutlineIcon from "@material-ui/icons/AddCircleOutline";
import CloseIcon from "@material-ui/icons/Close";
import CircularProgress from "@material-ui/core/CircularProgress";
import Save from "@material-ui/icons/Save";

export default function Criteria(props) {
  const {
    handleCloseCriteria,
    classes,
    displaySnackbar,
    criteriaEditMode,
    editingStatement,
  } = props;
  const dispatch = useDispatch();
  const setupData = useSelector((state) => state.setupDataReducer);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const ifList = ["Description", "Total", "Date"];
  const [thenList, setThenList] = useState(["Rec", "Class", "Category"]);
  const recList = ["Select", "Done", "No Receipt", "Foreign $$"];
  const [classList, setClassList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [setupSaving, setSetupSaving] = useState(false);
  const [validationFlag, setValidationFlag] = useState(false);

  const [criteriaData, setCriteriaData] = useState({
    ifData: [
      { id: "0", selector: "Description", comparator: "Contains", value: "" },
    ],
    thenData: [{ id: "0", selector: "Rec", value: "Select", info: "" }],
  });

  const textComparators = ["Contains", "Equals"];
  const numberComparators = ["Equals", "Greater Than", "Less Than"];
  const dateComparator = ["On", "Before", "After"];

  const getDropdown = (value, func, items, index, type = "") => {
    return (
      <FormControl
        fullWidth
        className={classes.formControlStyle}
        variant="outlined"
        size="small"
      >
        <Select
          MenuProps={{
            className: classes.selectMenu,
          }}
          classes={{
            select: classes.select,
          }}
          value={value}
          onChange={(event) => func(event, index)}
          input={null}
        >
          {items.map((item, index) => {
            return (
              <MenuItem
                key={index}
                classes={{
                  root: classes.selectMenuItem,
                  selected: classes.selectMenuItemSelected,
                }}
                value={item}
              >
                {item}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const getTextField = (value, func, type, index) => {
    return (
      <TextField
        error={validationFlag && value === "" ? true : false}
        autoFocus
        fullWidth
        InputProps={{
          style: { fontSize: "14px" },
          inputComponent: type !== "text" ? NumberFormatCustom : "input",
        }} // font size of input text
        InputLabelProps={{
          className: classes.selectLabel,
        }} // font size of input label
        id="outlined-search"
        //type={type}
        variant="outlined"
        size="small"
        value={value}
        onChange={(event) => func(event, index)}
      />
    );
  };

  const getDatePicker = (value, func, index) => {
    var date = new Date(value);
    return (
      <KeyboardDatePicker
        style={{ minWidth: "100px", marginTop: "0px" }}
        fullWidth
        inputVariant="outlined"
        disableToolbar
        format={setupData.dateFormat}
        margin="dense"
        //label={label}
        value={date}
        onChange={(event) => func(event, index)}
        InputProps={{
          style: { fontSize: "14px" },
        }}
        InputLabelProps={{
          className: classes.selectLabel,
        }}
        KeyboardButtonProps={{
          "aria-label": "change date",
        }}
      />
    );
  };

  const handleChangeInIfSelector = (event, index) => {
    const selectedValue = event.target.value;
    var criteria = { ...criteriaData };
    criteria.ifData[index].selector = selectedValue;

    if (selectedValue === "Description") {
      criteria.ifData[index].comparator = "Contains";
    } else if (selectedValue === "Total") {
      criteria.ifData[index].comparator = "Equals";
    } else {
      criteria.ifData[index].comparator = "On";
    }
    criteria.ifData[index].value =
      selectedValue === "Date" ? new Date().getTime() : "";
    setCriteriaData(criteria);
  };

  const handleChangeInIfComparator = (event, index) => {
    var criteria = { ...criteriaData };
    criteria.ifData[index].comparator = event.target.value;
    setCriteriaData(criteria);
  };

  const handleChangeInTextField = (event, index) => {
    var criteria = { ...criteriaData };
    criteria.ifData[index].value =
      criteria.ifData[index].selector === "Total"
        ? parseFloat(event.target.value)
        : event.target.value;
    setCriteriaData(criteria);
  };

  const handleDateChange = (date, index) => {
    var criteria = { ...criteriaData };
    criteria.ifData[index].value = date.getTime();
    setCriteriaData(criteria);
  };

  const handleChangeInThenSelector = (event, index) => {
    const selectedValue = event.target.value;
    var criteria = { ...criteriaData };
    criteria.thenData[index].selector = selectedValue;
    if (
      thenList.findIndex((item) => item === selectedValue) === 3 ||
      thenList.findIndex((item) => item === selectedValue) === 4
    ) {
      criteria.thenData[index].value = "True";
    } else if (selectedValue === "Rec") {
      criteria.thenData[index].value = recList[0];
    } else if (selectedValue === "Class") {
      criteria.thenData[index].value = classList[0];
    } else if (selectedValue === "Category") {
      criteria.thenData[index].value = categoryList[0];
      criteria.thenData[index].info = checkTransactionType(
        categoryList[0],
        setupData
      );
    }
    setCriteriaData(criteria);
  };

  const handleChangeInThenvalue = (event, index) => {
    const selectedValue = event.target.value;
    var criteria = { ...criteriaData };
    criteria.thenData[index].value = selectedValue;
    if (criteria.thenData[index].selector === "Category") {
      criteria.thenData[index].info = checkTransactionType(
        selectedValue,
        setupData
      );
    }
    setCriteriaData(criteria);
  };

  const addIfData = () => {
    var criteria = { ...criteriaData };
    const id = new Date().getTime().toString();
    if (criteria.ifData.find((_data) => _data.selector === "Description")) {
      criteria.ifData.push({
        id: id,
        selector: "Total",
        comparator: "Equals",
        value: "",
      });
    } else if (criteria.ifData.find((_data) => _data.selector === "Total")) {
      criteria.ifData.push({
        id: id,
        selector: "Date",
        comparator: "On",
        value: new Date().getTime(),
      });
    } else {
      criteria.ifData.push({
        id: id,
        selector: "Description",
        comparator: "Contains",
        value: "",
      });
    }

    setCriteriaData(criteria);
  };

  const removeIfData = (index) => {
    var criteria = { ...criteriaData };
    criteria.ifData.splice(index, 1);
    setCriteriaData(criteria);
  };

  const addThenData = () => {
    var criteria = { ...criteriaData };
    const id = new Date().getTime().toString();
    const selector = getNextThenSelector();
    var thenObj = {
      id: id,
      selector: selector,
      value: "",
    };
    if (
      thenList.findIndex((item) => item === selector) === 3 ||
      thenList.findIndex((item) => item === selector) === 4
    ) {
      thenObj.value = "True";
    } else if (selector === "Rec") {
      thenObj.value = recList[0];
    } else if (selector === "Class") {
      thenObj.value = classList[0];
    } else if (selector === "Category") {
      thenObj.value = categoryList[0];
      thenObj.info = checkTransactionType(categoryList[0], setupData);
    }
    criteria.thenData.push(thenObj);
    setCriteriaData(criteria);
  };

  const getNextThenSelector = () => {
    var parkedList = [];
    for (var i = 0; i < thenList.length; i++) {
      const selector = thenList[i];
      if (!criteriaData.thenData.find((_data) => _data.selector === selector)) {
        parkedList.push(selector);
      }
    }
    return parkedList.length > 0 ? parkedList[0] : thenList[0];
  };

  const removeThenData = (index) => {
    var criteria = { ...criteriaData };
    criteria.thenData.splice(index, 1);
    setCriteriaData(criteria);
  };

  const getClassList = () => {
    var _classList = setupData.classCollection.map((_class) => _class.name);
    return _classList;
  };

  const getCategoryList = () => {
    let merged = mergeCategories("All", setupData, true);
    var _categoryList = merged.map((category) => category.name);
    return _categoryList;
  };

  const isItTax = (thenItem) => {
    return (
      thenList.findIndex((item) => item === thenItem.selector) === 3 ||
      thenList.findIndex((item) => item === thenItem.selector) === 4
    );
  };

  const getFormattedDate = (_date) => {
    var date = new Date(_date);
    if (setupData.dateFormat === "dd/MM/yyyy") {
      return (
        date.getDate() + "/" + (date.getMonth() + 1) + "/" + date.getFullYear()
      );
    } else {
      return (
        date.getMonth() + 1 + "/" + date.getDate() + "/" + date.getFullYear()
      );
    }
  };

  const saveCriteria = () => {
    setValidationFlag(true);
    if (checkMissingEntries()) {
      displaySnackbar("error", "Missing criteria entries");
    } else if (checkDuplicateEntries()) {
      displaySnackbar("error", "Duplicate criteria entries");
    } else {
      var setup = cloneObject(setupData);
      if (criteriaEditMode) {
        var index = setup.criteriaStatements.findIndex(
          (statement) => statement.id === editingStatement.id
        );
        setup.criteriaStatements[index] = {
          id: editingStatement.id,
          data: criteriaData,
          accounts: editingStatement.accounts,
        };
      } else {
        setup.criteriaStatements.push({
          id: new Date().getTime().toString(),
          data: criteriaData,
          accounts: [setupData.importProps.defaultAccount],
        });
      }

      saveSetupData(setup);
    }
  };

  const checkDuplicateEntries = () => {
    var ifSelectors = [];
    var thenSelectors = [];
    for (var i = 0; i < criteriaData.ifData.length; i++) {
      const ifSelector = criteriaData.ifData[i].selector;
      if (ifSelectors.find((item) => item === ifSelector)) {
        return true;
      }
      ifSelectors.push(ifSelector);
    }

    for (var j = 0; j < criteriaData.ifData.length; j++) {
      const thenSelector = criteriaData.thenData[j].selector;
      if (thenSelectors.find((item) => item === thenSelector)) {
        return true;
      }
      thenSelectors.push(thenSelector);
    }
    return false;
  };

  const checkMissingEntries = () => {
    for (var i = 0; i < criteriaData.ifData.length; i++) {
      if (
        (criteriaData.ifData[i].selector === "Description" ||
          criteriaData.ifData[i].selector === "Total") &&
        criteriaData.ifData[i].value === ""
      ) {
        return true;
      }
    }
    return false;
  };

  const saveSetupData = (updatedSetup) => {
    setSetupSaving(true);
    updateSetupOnServer(updatedSetup)
      .then((response) => {
        if (response.status === 201) {
          dispatch(updateSetup(updatedSetup));
          displaySnackbar(
            "success",
            criteriaEditMode
              ? "Criteria statement updated"
              : "Criteria statement saved"
          );
          handleCloseCriteria();
        } else {
          displaySnackbar("error", "Unable to save criteria statement");
          setSetupSaving(false);
        }
      })
      .catch((error) => {
        displaySnackbar("error", "Unable to save criteria statement");
        setSetupSaving(false);
      });
  };

  React.useEffect(() => {
    var tList = [...thenList];
    if (config.taxType !== "No Tax") {
      tList.push(setupData.taxCollection[0].name);
      if (config.taxType === "2 Tax") {
        tList.push(setupData.taxCollection[1].name);
      }
      setThenList(tList);
    }
    setClassList(getClassList());
    setCategoryList(getCategoryList());
    if (criteriaEditMode) {
      setCriteriaData(editingStatement.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Dialog
      /* PaperProps={{
        style: {
          backgroundColor: "transparent",
          boxShadow: "none",
        },
      }} */
      BackdropProps={{ style: { backgroundColor: "transparent" } }}
      maxWidth={false}
      open={true}
      onClose={handleCloseCriteria}
    >
      <DialogTitle>
        <div style={{ display: "flex" }}>
          <Typography
            style={{
              fontWeight: "bold",
              marginTop: "5px",
              fontSize: "20px",
            }}
          >
            {criteriaEditMode ? "Edit" : "Create"} Criteria
          </Typography>
          <div className={classes.headerBtns}>
            <IconButton
              onClick={handleCloseCriteria}
              aria-label="close"
              className={classes.closeButton}
            >
              <CloseIcon color="primary" />
            </IconButton>
          </div>
        </div>
      </DialogTitle>
      <DialogContent>
        <div style={{ width: "900px", height: "600px" }}>
          <div
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "#f8f9fa",
              border: "1px solid rgba(224, 224, 224, 1)",
              marginBottom: "20px",
            }}
          >
            {criteriaData.ifData.map((ifItem, ifIndex) => {
              return (
                <div
                  key={ifIndex}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "10px",
                  }}
                >
                  <Typography
                    style={{
                      width: "70px",
                      fontWeight: "bold",
                    }}
                  >
                    {ifIndex === 0 ? "IF" : "AND"}
                  </Typography>
                  <Grid container spacing={1} style={{ width: "100%" }}>
                    <Grid item xs={4}>
                      {getDropdown(
                        ifItem.selector,
                        handleChangeInIfSelector,
                        ifList,
                        ifIndex
                      )}
                    </Grid>
                    <Grid item xs={4}>
                      {getDropdown(
                        ifItem.comparator,
                        handleChangeInIfComparator,
                        ifItem.selector === "Description"
                          ? textComparators
                          : ifItem.selector === "Total"
                          ? numberComparators
                          : dateComparator,
                        ifIndex
                      )}
                    </Grid>
                    <Grid item xs={4}>
                      {ifItem.selector === "Date" ? (
                        <MuiPickersUtilsProvider utils={DateFnsUtils}>
                          {getDatePicker(
                            ifItem.value,
                            handleDateChange,
                            ifIndex
                          )}
                        </MuiPickersUtilsProvider>
                      ) : (
                        getTextField(
                          ifItem.value,
                          handleChangeInTextField,
                          ifItem.selector === "Description" ? "text" : "number",
                          ifIndex
                        )
                      )}
                    </Grid>
                  </Grid>
                  <div style={{ marginLeft: "10px", width: "40px" }}>
                    {ifIndex === 0 && criteriaData.ifData.length === 1 && (
                      <IconButton size="small" onClick={addIfData}>
                        <AddCircleOutlineIcon color="primary"></AddCircleOutlineIcon>
                      </IconButton>
                    )}
                    {criteriaData.ifData.length > 1 && (
                      <IconButton
                        size="small"
                        onClick={() => removeIfData(ifIndex)}
                      >
                        <CloseIcon color="primary"></CloseIcon>
                      </IconButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "#f8f9fa",
              border: "1px solid rgba(224, 224, 224, 1)",
            }}
          >
            {criteriaData.thenData.map((thenItem, thenIndex) => {
              return (
                <div
                  key={thenIndex}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "10px",
                  }}
                >
                  <Typography
                    style={{
                      width: "70px",
                      fontWeight: "bold",
                    }}
                  >
                    {thenIndex === 0 ? "THEN" : "AND"}
                  </Typography>
                  <Grid
                    container
                    justify="space-between"
                    alignItems="center"
                    style={{ width: "100%" }}
                  >
                    <Grid item xs={5}>
                      {getDropdown(
                        thenItem.selector,
                        handleChangeInThenSelector,
                        thenList,
                        thenIndex
                      )}
                    </Grid>
                    <Grid item>
                      <Typography
                        style={{
                          fontWeight: "bold",
                          textAlign: "center",
                          fontSize: "24px",
                        }}
                      >
                        =
                      </Typography>
                    </Grid>
                    <Grid item xs={5}>
                      {getDropdown(
                        thenItem.value,
                        handleChangeInThenvalue,
                        thenItem.selector === "Class"
                          ? classList
                          : thenItem.selector === "Category"
                          ? categoryList
                          : isItTax(thenItem)
                          ? ["True", "False"]
                          : recList,
                        thenIndex,
                        thenItem.selector
                      )}
                    </Grid>
                  </Grid>
                  <div
                    style={{
                      marginLeft: "10px",
                      width:
                        criteriaData.thenData.length === 1 ? "40px" : "80px",
                    }}
                  >
                    {criteriaData.thenData.length > 1 && (
                      <IconButton
                        size="small"
                        onClick={() => removeThenData(thenIndex)}
                      >
                        <CloseIcon color="primary"></CloseIcon>
                      </IconButton>
                    )}
                    {thenIndex === criteriaData.thenData.length - 1 &&
                      thenIndex < thenList.length - 1 && (
                        <IconButton size="small" onClick={addThenData}>
                          <AddCircleOutlineIcon color="primary"></AddCircleOutlineIcon>
                        </IconButton>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
          <div
            style={{
              marginTop: "50px",
              width: "100%",
              //backgroundColor: "#f8f9fa",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Typography style={{ textAlign: "center", fontSize: "18px" }}>
              {criteriaData.ifData.map((ifItem, index1) => {
                return (
                  <React.Fragment key={index1}>
                    <strong style={{ color: "#0093d6", fontSize: "20px" }}>
                      {index1 === 0 ? "If" : " And"}{" "}
                    </strong>
                    <span style={{ color: "#6c757d" }}>{ifItem.selector} </span>
                    <span style={{ color: "#6c757d" }}>
                      {" "}
                      {ifItem.comparator}
                    </span>
                    <span style={{ fontWeight: "bold" }}>
                      {" "}
                      {ifItem.value === "" || ifItem.value === "NaN"
                        ? '" "'
                        : ifItem.selector === "Total"
                        ? ifItem.value.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })
                        : ifItem.selector === "Date"
                        ? getFormattedDate(ifItem.value)
                        : ifItem.value}
                    </span>
                  </React.Fragment>
                );
              })}
              {criteriaData.thenData.map((thenItem, index2) => {
                return (
                  <React.Fragment key={index2}>
                    <strong style={{ color: "#009444", fontSize: "20px" }}>
                      {index2 === 0 ? " Then" : " And"}{" "}
                    </strong>
                    <span style={{ color: "#6c757d" }}>
                      {thenItem.selector} is{" "}
                    </span>
                    <span style={{ fontWeight: "bold" }}>{thenItem.value}</span>
                    {thenItem.selector === "Category" && (
                      <span> ({thenItem.info})</span>
                    )}
                  </React.Fragment>
                );
              })}
            </Typography>
          </div>
        </div>
      </DialogContent>
      <DialogActions style={{ margin: "10px" }}>
        <Button onClick={handleCloseCriteria} color="primary">
          Cancel
        </Button>
        <div style={{ position: "relative" }}>
          <Button
            variant="contained"
            color="primary"
            disableElevation
            onClick={saveCriteria}
            classes={{ label: classes.submitButton }}
            startIcon={<Save style={{ opacity: setupSaving ? 0 : 1 }} />}
          >
            Save
          </Button>

          {setupSaving && (
            <CircularProgress
              size={24}
              color="primary"
              style={{ position: "absolute", left: "10px", top: "8px" }}
              classes={{ colorPrimary: classes.saveCriteriaBtn }}
            />
          )}
        </div>
      </DialogActions>
    </Dialog>
  );
}

function NumberFormatCustom(props) {
  const { inputRef, onChange, ...other } = props;

  return (
    <NumberFormat
      {...other}
      getInputRef={inputRef}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      thousandSeparator
      isNumericString
      decimalScale={2}
      fixedDecimalScale={true}
    />
  );
}

NumberFormatCustom.propTypes = {
  inputRef: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
};
