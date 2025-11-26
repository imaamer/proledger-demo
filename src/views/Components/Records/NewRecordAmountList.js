import React from "react";
import Grid from "@material-ui/core/Grid";
import IconButton from "@material-ui/core/IconButton";
import Typography from "@material-ui/core/Typography";
import TextField from "@material-ui/core/TextField";
import Divider from "@material-ui/core/Divider";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogActions from "@material-ui/core/DialogActions";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import NumberFormat from "react-number-format";
import PropTypes from "prop-types";
import { lighten } from "@material-ui/core/styles";

//// icons
import CloseIcon from "@material-ui/icons/Close";
import AddCircleOutlineIcon from "@material-ui/icons/AddCircleOutline";

/// store
import { useSelector } from "react-redux";

//// processor
//import { formatDate } from "processor/dataProcessor";

export default function NewRecordAmountList(props) {
  const {
    classes,
    record,
    setRecord,
    selectedSubRecord,
    setSubRecord,
    updateCalculatedRecords,
    subRecordValidated,
    setSnackbarOpen,
    setSnackbarMessage,
    setSnackbarType,
    addAnotherItem,
    dcRef,
    taxAdjustDialogOpen,
    setTaxAdjustDialogOpen,
    config,
    grossFigures,
  } = props;

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const setupData = useSelector((state) => state.setupDataReducer);

  const handleDialogClose = () => {
    setTaxAdjustDialogOpen(false);
  };

  const handleTaxOnBlur = (event, taxIndex) => {
    if (event.target.value === "") {
      handleChangeInTax(event, taxIndex);
    }
  };

  const handleTaxFocus = (event) => {
    event.preventDefault();
    const { target } = event;
    //const extensionStarts = target.value.lastIndexOf(".");
    target.focus();
    target.setSelectionRange(0, target.value.length);
  };

  const handleChangeInTax = (event, taxIndex) => {
    let value = event.target.value;
    if (!value) value = 0;
    let actualValue = parseFloat(value);
    let recordStr = JSON.stringify(record);
    let _record = JSON.parse(recordStr);
    selectedSubRecord.taxes[taxIndex].adjustment =
      actualValue - selectedSubRecord.taxes[taxIndex].value;

    for (var i = 0; i < _record.subRecords.length; i++) {
      if (_record.subRecords[i].id === selectedSubRecord.id) {
        _record.subRecords[i] = selectedSubRecord;
      }
    }
    updateCalculatedRecords(_record);
  };

  const handleThumbClick = (subRecord) => {
    if (!subRecordValidated && subRecord.id !== selectedSubRecord.id) {
      setSnackbarMessage("Missing Transaction Entries");
      setSnackbarOpen(true);
      setSnackbarType("error");
    } else {
      setSubRecord(subRecord);
    }
  };

  const deleteThumbnail = (id) => {
    let newSubRecords = [];
    let newRecord = { ...record };
    for (var i = 0; i < newRecord.subRecords.length; i++) {
      if (newRecord.subRecords[i].id !== id) {
        newSubRecords.push(newRecord.subRecords[i]);
      }
    }
    if (selectedSubRecord.id === id) {
      setSubRecord(newSubRecords[0]);
    }

    newRecord.subRecords = newSubRecords;
    setRecord(newRecord);
    updateCalculatedRecords(newRecord);
  };

  const getSplitThumbnail = (subRecord) => {
    let taxes = "";
    if (subRecord.taxes[0].selected && subRecord.taxes[1].selected) {
      taxes =
        setupData.taxCollection[0].name +
        ", " +
        setupData.taxCollection[1].name;
    } else if (subRecord.taxes[0].selected) {
      taxes = setupData.taxCollection[0].name;
    } else if (subRecord.taxes[1].selected) {
      taxes = setupData.taxCollection[1].name;
    }
    return (
      <div style={{ position: "relative", height: "70px" }}>
        <TextField
          fullWidth
          color="primary"
          style={{ height: "100%" }}
          inputProps={{ tabIndex: 1000 }}
          InputProps={{
            style: { fontSize: "14px", height: "100%" },
            classes: {
              notchedOutline:
                selectedSubRecord.id === subRecord.id
                  ? classes.splitThumbSelected
                  : classes.splitThumbNotSelected,
            },
          }}
          InputLabelProps={{
            className: classes.selectLabel,
          }}
          label={subRecord.class}
          type="text"
          variant="outlined"
          size="small"
          value=" "
        />
        <div
          style={{
            position: "absolute",
            left: "0px",
            top: "0px",
            height: "100%",
            width: "100%",
            cursor: "pointer",
          }}
          onClick={() => handleThumbClick(subRecord)}
        >
          <div className={classes.splitThumbnail}>
            <Typography noWrap className={classes.splitThumbnailHeading}>
              {subRecord.category}
            </Typography>
            <div className={classes.splitThumbnailTaxContainer}>
              <Typography
                noWrap
                className={classes.splitThumbnailTax}
                style={{ width: "180px" }}
              >
                {config.taxType === "1 Tax" || config.taxType === "2 Tax"
                  ? taxes
                  : subRecord.account}
              </Typography>
            </div>

            <Typography noWrap className={classes.splitThumbnailTotal}>
              {subRecord.net.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </div>
        </div>
        {record.subRecords.length > 1 && (
          <IconButton
            size="small"
            aria-label="close"
            className={classes.closeIconBtn}
            onClick={() => deleteThumbnail(subRecord.id)}
          >
            <CloseIcon
              size="small"
              color="primary"
              className={classes.closeIcon}
            />
          </IconButton>
        )}
      </div>
    );
  };

  const getAmountContainer = (amountLabel, amountValue) => {
    return (
      <div style={{ width: "100%", position: "relative" }}>
        <Typography noWrap className={classes.amountLabelStyle}>
          {amountLabel}:
        </Typography>
        <Typography noWrap className={classes.amountValueStyle}>
          {amountValue.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
      </div>
    );
  };

  /*  const getPropertyContainer = (label, value) => {
    return (
      <div style={{ width: "100%", position: "relative" }}>
        <Typography noWrap className={classes.amountLabelStyle}>
          {label}:
        </Typography>
        <Typography noWrap className={classes.amountValueStyle}>
          {value}
        </Typography>
      </div>
    );
  }; */

  const handleSplitTransactionClick = () => {
    dcRef.current.scrollTo(0, 0);
    addAnotherItem();
  };

  const isTaxAvailable = (taxId) => {
    var taxed = false;
    for (var i = 0; i < record.subRecords.length; i++) {
      if (record.subRecords[i].taxes[taxId].selected) {
        taxed = true;
      }
    }
    return taxed;
  };

  return (
    <Grid
      item
      container
      style={{
        height:
          matchesXS || matchesSM
            ? "auto"
            : config.taxType === "No Tax"
            ? "400px"
            : "450px",
        overflow: matchesXS || matchesSM ? "hidden" : "auto",
        backgroundColor: lighten("#cdcdcd", 0.7),
        marginBottom: 10,
        marginTop: 5,
      }}
      alignItems={matchesXS || matchesSM ? "flex-start" : "center"}
    >
      <Grid item container className={classes.amountContainer}>
        {record.subRecords.map((tData, index) => {
          return (
            <Grid key={index} item className={classes.splitThumbnailWrapper}>
              {getSplitThumbnail(tData)}
            </Grid>
          );
        })}
        {subRecordValidated && (
          <Grid item>
            <Button
              color="primary"
              classes={{ root: classes.enterRecordSplitButton }}
              startIcon={<AddCircleOutlineIcon />}
              onClick={handleSplitTransactionClick}
            >
              Add another item
            </Button>
          </Grid>
        )}
        {(record.subRecords.length > 1 ||
          ((config.taxType === "1 Tax" || config.taxType === "2 Tax") &&
            (isTaxAvailable(0) || isTaxAvailable(1)))) &&
          (grossFigures.displayMode[0] === false ? (
            /* <Grid item className={classes.amountWrapper}>
              {getAmountContainer("Total", grossFigures.grossIncomeBeforeTax)}
            </Grid> */
            <Grid item className={classes.amountWrapper}>
              {getAmountContainer("Total", record.total)}
            </Grid>
          ) : (
            <React.Fragment>
              {grossFigures.displayMode[1] && (
                <Grid item className={classes.amountWrapper}>
                  {getAmountContainer("Total Income", grossFigures.income[0])}
                </Grid>
              )}
              {grossFigures.displayMode[2] && (
                <Grid item className={classes.amountWrapper}>
                  {getAmountContainer("Total Expense", grossFigures.expense[0])}
                </Grid>
              )}
              {grossFigures.displayMode[3] && (
                <Grid item className={classes.amountWrapper}>
                  {getAmountContainer(
                    "Total Transfer In",
                    grossFigures.transferIn[0]
                  )}
                </Grid>
              )}
              {grossFigures.displayMode[4] && (
                <Grid item className={classes.amountWrapper}>
                  {getAmountContainer(
                    "Total Transfer Out",
                    grossFigures.transferOut[0]
                  )}
                </Grid>
              )}
            </React.Fragment>
          ))}
        {(config.taxType === "1 Tax" || config.taxType === "2 Tax") &&
          (isTaxAvailable(0) || isTaxAvailable(1)) &&
          grossFigures.displayMode[0] && (
            <Grid
              item
              style={{
                width: "100%",
                margin: 10,
                marginTop: 5,
                marginBottom: 0,
              }}
            >
              <Divider
                style={{
                  width: "100%",
                }}
              />
            </Grid>
          )}
        {(config.taxType === "1 Tax" || config.taxType === "2 Tax") &&
          isTaxAvailable(0) && (
            <Grid item className={classes.amountWrapper}>
              {getAmountContainer(
                setupData.taxCollection[0].name +
                  " " +
                  setupData.taxCollection[0].rate +
                  "%",
                grossFigures.displayMode[0] ? grossFigures.netTax1 : record.tax1
              )}
            </Grid>
          )}
        {(config.taxType === "1 Tax" || config.taxType === "2 Tax") &&
          isTaxAvailable(1) && (
            <Grid item className={classes.amountWrapper}>
              {getAmountContainer(
                setupData.taxCollection[1].name +
                  " " +
                  setupData.taxCollection[1].rate +
                  "%",
                grossFigures.displayMode[0] ? grossFigures.netTax2 : record.tax2
              )}
            </Grid>
          )}
        {(config.taxType === "1 Tax" || config.taxType === "2 Tax") &&
          (isTaxAvailable(0) || isTaxAvailable(1)) && (
            <Grid
              item
              style={{
                width: "100%",
                margin: 10,
                marginTop: 5,
                marginBottom: 0,
              }}
            >
              <Divider
                style={{
                  width: "100%",
                }}
              />
            </Grid>
          )}
        {(config.taxType === "1 Tax" || config.taxType === "2 Tax") &&
          (isTaxAvailable(0) || isTaxAvailable(1)) &&
          grossFigures.displayMode[0] === false && (
            <Grid item className={classes.amountWrapper}>
              {getAmountContainer("Net", record.net)}
            </Grid>
          )}

        {grossFigures.displayMode[0] && (
          <Grid item className={classes.amountWrapper}>
            {getAmountContainer("Net Income", grossFigures.grossIncome)}
          </Grid>
        )}
      </Grid>
      <Dialog
        // fullScreen={matchesMD}
        //fullWidth={true}
        //maxWidth="md"
        open={taxAdjustDialogOpen}
        onClose={handleDialogClose}
      >
        <DialogTitle>Adjust Tax Values</DialogTitle>
        <DialogContent
          style={{
            minWidth: "300px",
            minHeight:
              selectedSubRecord.taxes[0].selected &&
              selectedSubRecord.taxes[1].selected
                ? "250px"
                : "120px",
            overflow: "hidden",
          }}
        >
          <Grid container direction="column" spacing={4}>
            {selectedSubRecord.taxes.map((tax, index) => {
              return (
                tax.selected && (
                  <Grid item key={index}>
                    <div style={{ position: "relative", height: "100px" }}>
                      <TextField
                        fullWidth
                        color="primary"
                        style={{ height: "100%" }}
                        InputProps={{
                          style: { fontSize: "14px", height: "100%" },
                          classes: {
                            notchedOutline: classes.adjustTaxContainer,
                          },
                        }}
                        InputLabelProps={{
                          className: classes.selectLabel,
                        }}
                        label={setupData.taxCollection[index].name}
                        type="text"
                        variant="outlined"
                        size="small"
                        value=" "
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "10px",
                          right: "10px",
                          top: "15px",
                          height: "100%",
                        }}
                      >
                        <Grid container item direction="column" spacing={2}>
                          <Grid item container>
                            <Grid item xs={6}>
                              <Typography
                                noWrap
                                className={classes.adjustTaxesLabels}
                                style={{ fontWeight: "bold" }}
                              >
                                Value:
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography
                                noWrap
                                className={classes.adjustTaxesValues}
                                style={{ fontWeight: "bold" }}
                              >
                                {tax.value.toLocaleString(undefined, {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </Typography>
                            </Grid>
                          </Grid>
                          <Grid item>
                            <TextField
                              fullWidth
                              InputProps={{
                                style: { fontSize: "14px" },
                                inputComponent: NumberFormatCustom,
                              }} // font size of input text
                              InputLabelProps={{
                                className: classes.selectLabel,
                              }} // font size of input label
                              id="outlined-search"
                              label="Actual Value"
                              //type={"number"}
                              variant="outlined"
                              size="small"
                              onChange={(event) =>
                                handleChangeInTax(event, index)
                              }
                              onBlur={(event) => handleTaxOnBlur(event, index)}
                              onFocus={handleTaxFocus}
                              value={(
                                tax.value + tax.adjustment
                              ).toLocaleString(undefined, {
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 2,
                              })}
                            />
                          </Grid>
                        </Grid>
                      </div>
                    </div>
                  </Grid>
                )
              );
            })}
          </Grid>
        </DialogContent>
        <DialogActions classes={{ root: classes.dialogActions }}>
          <Button autoFocus onClick={handleDialogClose} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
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
