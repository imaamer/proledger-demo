import React, { useState } from "react";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import Button from "@material-ui/core/Button";
import Grid from "@material-ui/core/Grid";
import Tooltip from "@material-ui/core/Tooltip";
import IconButton from "@material-ui/core/IconButton";

import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemSecondaryAction from "@material-ui/core/ListItemSecondaryAction";
import ListItemText from "@material-ui/core/ListItemText";

import DateFnsUtils from "@date-io/date-fns";
import {
  MuiPickersUtilsProvider,
  KeyboardDatePicker,
} from "@material-ui/pickers";

///// store
import { useSelector } from "react-redux";

//// processor
import { formatDate } from "processor/dataProcessor";

//// icons
import AddCircleOutlineIcon from "@material-ui/icons/AddCircleOutline";
import DeleteIcon from "@material-ui/icons/Delete";

export default function RepeatRecords(props) {
  const {
    repeatingDates,
    setRepeatingDates,
    setRepeatRecordOpen,
    classes,
  } = props;
  const setupData = useSelector((state) => state.setupDataReducer);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(null);

  const deleteRepeatingDate = (selectedDate) => {
    let newArray = repeatingDates.filter((date) => date.id !== selectedDate.id);
    setRepeatingDates(newArray);
  };

  const addRepeatingDate = () => {
    if (currentDate) {
      //let newArray = [...repeatingDates];
      //newArray.push(currentDate)
      setRepeatingDates([...repeatingDates, currentDate]);
      setCurrentDate(null);
    }
  };

  const handleDateChange = (date) => {
    let idDate = new Date();
    let dateId = idDate.getTime();

    setCurrentDate({ id: dateId, date: date });
    setDatePickerOpen(false);
  };

  const handleDatePickerClick = (event) => {
    setDatePickerOpen(true);
  };

  const handleDatePickerClose = (event) => {
    setDatePickerOpen(false);
  };

  const handleDialogClose = () => {
    setRepeatRecordOpen(false);
  };

  return (
    <div>
      <Dialog open={true} onClose={handleDialogClose}>
        <DialogTitle>Repeat Records</DialogTitle>
        <DialogContent
          style={{
            width: "400px",
            minHeight: "310px",
            overflow: "hidden",
          }}
        >
          <Grid container>
            <Grid item xs={12}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <Tooltip arrow title="">
                  <div style={{ width: "100%" }}>
                    <MuiPickersUtilsProvider utils={DateFnsUtils}>
                      <KeyboardDatePicker
                        style={{ marginTop: "0px", marginBottom: "0px" }}
                        onClick={handleDatePickerClick}
                        onClose={handleDatePickerClose}
                        contentEditable={false}
                        fullWidth
                        inputVariant="outlined"
                        format={setupData.dateFormat}
                        margin="dense"
                        open={datePickerOpen}
                        variant="inline"
                        id="date-1"
                        label={
                          "* Select Date (" +
                          setupData.dateFormat.toLowerCase() +
                          ")"
                        }
                        value={currentDate ? currentDate.date : null}
                        onChange={handleDateChange}
                        InputProps={{
                          style: { fontSize: "14px" },
                        }}
                        InputLabelProps={{
                          className: classes.selectLabel,
                        }}
                        KeyboardButtonProps={{
                          "aria-label": "change date",
                          style: {
                            marginRight: "-20px",
                            backgroundColor: "transparent",
                          },
                        }}
                      />
                    </MuiPickersUtilsProvider>
                  </div>
                </Tooltip>
                {currentDate && (
                  <Tooltip title="Add Repeat Date">
                    <IconButton
                      color="primary"
                      style={{
                        marginLeft: "10px",
                        padding: 0,
                        backgroundColor: "transparent",
                      }}
                      onClick={(event) => addRepeatingDate()}
                    >
                      <AddCircleOutlineIcon />
                    </IconButton>
                  </Tooltip>
                )}
              </div>
            </Grid>
            <Grid item xs={12}>
              <List
                style={{
                  marginTop: "10px",
                  height: "400px",
                  overflow: "auto",
                  overflowX: "hidden",
                  border: "1px solid rgba(224, 224, 224, 1)",
                }}
              >
                {repeatingDates.map((repeatingDate, index) => {
                  return (
                    <ListItem button key={index}>
                      <ListItemText
                        primary={formatDate(repeatingDate.date, setupData)}
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          style={{
                            padding: 0,
                            marginLeft: "10px",
                            backgroundColor: "transparent",
                          }}
                          edge="end"
                          onClick={() => deleteRepeatingDate(repeatingDate)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  );
                })}
              </List>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions classes={{ root: classes.dialogActions }}>
          <Button autoFocus onClick={handleDialogClose} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
