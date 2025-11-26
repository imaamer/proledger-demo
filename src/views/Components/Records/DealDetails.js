import React, { useState } from "react";
import Grid from "@material-ui/core/Grid";
import TextField from "@material-ui/core/TextField";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import Typography from "@material-ui/core/Typography";

import DateFnsUtils from "@date-io/date-fns";
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from "@material-ui/pickers";

/// store
import { useSelector } from "react-redux";

export default function DealDetails(props) {
  const { classes, newRecord, setNewRecord, dealValidationActivated } = props;
  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));

  const [dealDatePickerOpen, setDealDatePickerOpen] = useState(false);

  const [dealCloseDatePickerOpen, setDealCloseDatePickerOpen] = useState(false);

  const [payoutDatePickerOpen, setPayoutDatePickerOpen] = useState(false);
  const statusList = ["Outstanding", "Paid"];

  const [showMultipleClients] = useState(true);
  const [handeShakeImage] = React.useState(
    require("assets/img/hand-shake.png")
  );

  const setupData = useSelector((state) => state.setupDataReducer);

  const handleAddressChange = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.propertyAddress = value;
    setNewRecord(_newRecord);
  };

  ///// deal date

  const handleDealDatePickerClick = (event) => {
    setDealDatePickerOpen(true);
  };

  const handleDealDatePickerClose = (event) => {
    setDealDatePickerOpen(false);
  };

  const handleDealDateChange = (date) => {
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.dealDate = date.getTime();
    setNewRecord(_newRecord);
  };

  //// close date

  const handleDealCloseDatePickerClick = (event) => {
    setDealCloseDatePickerOpen(true);
  };

  const handleDealCloseDatePickerClose = (event) => {
    setDealCloseDatePickerOpen(false);
  };

  const handleDealCloseDateChange = (date) => {
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.dealCloseDate = date.getTime();
    setNewRecord(_newRecord);
  };

  //// payout date

  const handlePayoutDatePickerClick = (event) => {
    setPayoutDatePickerOpen(true);
  };

  const handlePayoutDatePickerClose = (event) => {
    setPayoutDatePickerOpen(false);
  };

  const handlePayoutDateChange = (date) => {
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.payoutDate = date.getTime();
    setNewRecord(_newRecord);
  };

  const getDatePicker = (
    label,
    value,
    changeHandler,
    clickHandler,
    closeHandler,
    openState,
    required
  ) => {
    //var date = value === "" || value === null ? new Date() : new Date(value);
    return (
      <MuiPickersUtilsProvider utils={DateFnsUtils}>
        <KeyboardDatePicker
          error={required && dealValidationActivated && !value}
          style={{ marginTop: "0px", marginBottom: "0px" }}
          onClick={clickHandler}
          onClose={closeHandler}
          contentEditable={false}
          fullWidth
          inputVariant="outlined"
          format={setupData.dateFormat}
          margin="dense"
          open={openState}
          variant="inline"
          //label={"* " + label + " (" + setupData.dateFormat.toLowerCase() + ")"}
          label={label}
          value={value}
          onChange={changeHandler}
          InputProps={{
            style: { fontSize: "14px" },
            readOnly: true,
          }}
          InputLabelProps={{
            className: classes.selectLabel,
          }}
          KeyboardButtonProps={{
            style: {
              marginRight: "-20px",
              backgroundColor: "transparent",
            },
          }}
        />
      </MuiPickersUtilsProvider>
    );
  };

  const getDropdownMenu = (items, value, label, onChange) => {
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
          onChange={onChange}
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

  const getTextField = (label, value, func, required) => {
    return (
      <TextField
        error={
          required && dealValidationActivated && value === "" ? true : false
        }
        fullWidth
        InputProps={{
          style: { fontSize: "14px" },
        }} // font size of input text
        InputLabelProps={{
          className: classes.selectLabel,
        }} // font size of input label
        label={label}
        variant="outlined"
        size="small"
        value={value}
        onChange={func}
      />
    );
  };

  const onDealStatusChanged = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.dealStatus = value;
    setNewRecord(_newRecord);
  };

  const getClientsField = (type, client) => {
    return (
      <Grid container spacing={2} style={{ marginTop: 10 }}>
        <Grid item xs={12}>
          {getTextField(
            showMultipleClients
              ? type === "client-1"
                ? "Client 1 Name"
                : "Client 2 Name"
              : "Client Name",
            client.name,
            type === "client-1"
              ? handleClient1NameChange
              : handleClient2NameChange
          )}
        </Grid>
        <Grid item xs={12}>
          {getTextField(
            showMultipleClients
              ? type === "client-1"
                ? "Client 1 Email"
                : "Client 2 Email"
              : "Client Email",
            client.email,
            type === "client-1"
              ? handleClient1EmailChange
              : handleClient2EmailChange
          )}
        </Grid>
        <Grid item xs={12}>
          {getTextField(
            showMultipleClients
              ? type === "client-1"
                ? "Client 1 Phone"
                : "Client 2 Phone"
              : "Client Phone",
            client.phone,
            type === "client-1"
              ? handleClient1PhoneChange
              : handleClient2PhoneChange
          )}
        </Grid>
      </Grid>
    );
  };

  ////// client 1

  const handleClient1NameChange = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.client1.name = value;
    setNewRecord(_newRecord);
  };

  const handleClient1EmailChange = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.client1.email = value;
    setNewRecord(_newRecord);
  };

  const handleClient1PhoneChange = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.client1.phone = value;
    setNewRecord(_newRecord);
  };

  ////// client 2

  const handleClient2NameChange = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.client2.name = value;
    setNewRecord(_newRecord);
  };

  const handleClient2EmailChange = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.client2.email = value;
    setNewRecord(_newRecord);
  };

  const handleClient2PhoneChange = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.client2.phone = value;
    setNewRecord(_newRecord);
  };

  const handlNoteContentChange = (event) => {
    const value = event.target.value;
    let _newRecord = { ...newRecord };
    _newRecord.propertyDealDetails.notes = value;
    setNewRecord(_newRecord);
  };

  return (
    <Grid
      container
      style={{
        height: "450px",
      }}
    >
      <Grid item md={8} xs={12}>
        <div
          style={{
            width: "100%",
            paddingRight: 10,
          }}
        >
          <Grid container style={{ width: "100%" }}>
            <Grid item xs={12}>
              {getTextField(
                "* Property Address",
                newRecord.propertyDealDetails.propertyAddress,
                handleAddressChange,
                true
              )}
            </Grid>
            <Grid item container xs={12}>
              <Grid item xs={6}>
                <div style={{ marginTop: 15, marginRight: 7 }}>
                  {getDatePicker(
                    "* Deal Date",
                    newRecord.propertyDealDetails.dealDate,
                    handleDealDateChange,
                    handleDealDatePickerClick,
                    handleDealDatePickerClose,
                    dealDatePickerOpen,
                    true
                  )}
                </div>
              </Grid>
              <Grid item xs={6}>
                <div style={{ marginTop: 15, marginLeft: 7 }}>
                  {getDatePicker(
                    "Close Date",
                    newRecord.propertyDealDetails.dealCloseDate,
                    handleDealCloseDateChange,
                    handleDealCloseDatePickerClick,
                    handleDealCloseDatePickerClose,
                    dealCloseDatePickerOpen,
                    false
                  )}
                </div>
              </Grid>
            </Grid>
            <Grid item container xs={12}>
              <Grid item xs={6}>
                <div style={{ marginTop: 15, marginRight: 7 }}>
                  {getDatePicker(
                    "Payout Date",
                    newRecord.propertyDealDetails.payoutDate,
                    handlePayoutDateChange,
                    handlePayoutDatePickerClick,
                    handlePayoutDatePickerClose,
                    payoutDatePickerOpen,
                    false
                  )}
                </div>
              </Grid>
              <Grid item xs={6}>
                <div style={{ marginTop: 15, marginLeft: 7 }}>
                  {getDropdownMenu(
                    statusList,
                    newRecord.propertyDealDetails.dealStatus,
                    "Status",
                    onDealStatusChanged
                  )}
                </div>
              </Grid>
            </Grid>
            <Grid item container xs={12}>
              <Grid
                item
                container
                xs={showMultipleClients ? 6 : 12}
                style={{ paddingRight: showMultipleClients ? 7 : 0 }}
              >
                {getClientsField(
                  "client-1",
                  newRecord.propertyDealDetails.client1
                )}
              </Grid>
              {showMultipleClients && (
                <Grid item container xs={6} style={{ paddingLeft: 7 }}>
                  {getClientsField(
                    "client-2",
                    newRecord.propertyDealDetails.client2
                  )}
                </Grid>
              )}
            </Grid>

            <Grid item container xs={12}>
              <Grid item xs={12} style={{ marginTop: 15 }}>
                <TextField
                  fullWidth
                  InputProps={{
                    style: {
                      fontSize: "14px",
                      height: "80px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-start",
                    },
                  }} // font size of input text
                  InputLabelProps={{
                    className: classes.selectLabel,
                  }} // font size of input label
                  label={"Notes"}
                  rowsMax={6}
                  multiline
                  variant="outlined"
                  size="small"
                  value={newRecord.propertyDealDetails.notes}
                  onChange={handlNoteContentChange}
                />
              </Grid>
            </Grid>
          </Grid>
        </div>
      </Grid>

      {!(matchesSM || matchesXS) && (
        <Grid item container xs={4} justify="center">
          <Grid item>
            <div style={{ width: "200px", marginTop: 20 }}>
              <Typography style={{ marginBottom: 5 }}>
                <strong>Instructions:</strong>
              </Typography>
              <Typography>
                After entering in your deal details, Click on{" "}
                <strong>'Record Details'</strong> tab or <strong>Next</strong>{" "}
                button to enter the financial portion of the deal
              </Typography>
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  marginTop: 10,
                }}
              >
                <img
                  src={handeShakeImage}
                  alt="handeShakeImage"
                  style={{ width: "150px" }}
                />
              </div>
            </div>
          </Grid>
        </Grid>
      )}
    </Grid>
  );
}
