import React, { useState } from "react";
import Paper from "@material-ui/core/Paper";
import Typography from "@material-ui/core/Typography";
import Grid from "@material-ui/core/Grid";
import TextField from "@material-ui/core/TextField";
import IconButton from "@material-ui/core/IconButton";
import Table from "@material-ui/core/Table";
import TableHead from "@material-ui/core/TableHead";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import TableContainer from "@material-ui/core/TableContainer";
import Tooltip from "@material-ui/core/Tooltip";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import Checkbox from "@material-ui/core/Checkbox";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import ReactPlayer from "react-player/youtube";
//// icons
import Edit from "@material-ui/icons/Edit";
import CloseIcon from "@material-ui/icons/Close";
import CircularProgress from "@material-ui/core/CircularProgress";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";

//// processor
import { calculateRecords } from "processor/dataProcessor";

//// store

export default function TaxSetup(props) {
  const {
    classes,
    setupData,
    saveSetupData,
    config,
    setupLoading,
    cloneObject,
    openSnackbar,
    updateRelevantRecords,
    records,
  } = props;

  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const [taxValidationActivated, setTaxValidationActivated] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRecords, setSelectedRecords] = React.useState([]);
  const [currentTax, setCurrentTax] = useState({ name: "", rate: 0 });
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);
  let updatedSetup = {};

  const isSelected = (id) => {
    for (let i = 0; i < selectedRecords.length; i++) {
      if (selectedRecords[i].id === id) {
        return true;
      }
    }
    return false;
  };

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  const handleRowCheck = (event, tax) => {
    const selectedIndex = selectedRecords.indexOf(tax);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRecords, tax);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedRecords.slice(1));
    } else if (selectedIndex === selectedRecords.length - 1) {
      newSelected = newSelected.concat(selectedRecords.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedRecords.slice(0, selectedIndex),
        selectedRecords.slice(selectedIndex + 1)
      );
    }

    setSelectedRecords(newSelected);
  };

  const editTax = (tax) => {
    var _tax = { ...tax };
    setCurrentTax(_tax);
    setDialogOpen(true);
  };

  const handleTaxNameChange = (event) => {
    setCurrentTax({ ...currentTax, name: event.target.value });
  };

  const handleTaxRateChange = (event) => {
    setCurrentTax({
      ...currentTax,
      rate: event.target.value,
    });
  };

  const handleDialogClose = () => {
    setTaxValidationActivated(false);
    setDialogOpen(false);
  };

  const handleSaveTax = () => {
    setTaxValidationActivated(true);
    if (currentTax.name === "") {
      openSnackbar("Missing Tax Name", "error");
    } else {
      var setup = cloneObject(setupData);
      var _tax = setup.taxCollection.find((tax) => {
        return tax.id === currentTax.id;
      });
      _tax.name = currentTax.name;
      _tax.rate = currentTax.rate;
      updatedSetup = setup;
      saveSetupData(setup, handleRecordsUpdate);
      //handleDialogClose();
      //openSnackbar("Tax settings saved", "success");
    }
  };

  const handleRecordsUpdate = () => {
    let newRecords = [];
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      record = calculateRecords(record, updatedSetup, config);
      newRecords.push(record);
    }
    updateRelevantRecords(newRecords);
    handleDialogClose();
  };

  const getRoundButtons = () => {
    const btns = [
      {
        color: "primary",
        icon: Edit,
        toolTip: "Edit",
        fun: () => editTax(selectedRecords[0]),
        show: selectedRecords.length === 1 ? true : false,
      },
    ];
    return (
      <div
        style={{
          position: "absolute",
          right: "10px",
        }}
      >
        {btns.map((prop, key) => (
          <Tooltip
            key={key}
            title={prop.toolTip}
            style={{ display: !prop.show && "none" }}
          >
            <IconButton
              size="small"
              onClick={(e) => {
                prop.fun();
              }}
            >
              <prop.icon color={prop.color} fontSize="small" />
            </IconButton>
          </Tooltip>
        ))}
      </div>
    );
  };

  return (
    <div className={classes.root}>
      <Paper className={classes.subPaper}>
        <Grid
          container
          spacing={2}
          direction="column"
          style={{ width: "100%" }}
        >
          <Grid item lg={12}>
            <div
              style={{
                width: "100%",
                height: "40px",
                position: "relative",
                display: "flex",

                alignItems: "center",
              }}
            >
              <Typography>Taxes</Typography>
              <div
                style={{ flex: 1, display: "flex", justifyContent: "center" }}
              >
                <Button
                  color="primary"
                  variant="outlined"
                  classes={{ root: classes.btnStyle }}
                  disableElevation
                  style={{ margin: "20px" }}
                  startIcon={<PlayCircleFilledIcon />}
                  onClick={() => setVideoDialogOpen(true)}
                >
                  Quick Tour
                </Button>
              </div>
              {getRoundButtons()}
            </div>
          </Grid>

          <Grid item xs={12}>
            <div style={{ width: "100%" }}>
              <TableContainer
                id="pro-table"
                style={{
                  width: "100%",
                  border: "1px solid rgba(224, 224, 224, 1)",
                  marginBottom: "10px",
                  marginTop: "10px",
                }}
              >
                <Table size="small">
                  <TableHead className={classes.tableHead}>
                    <TableRow>
                      <TableCell
                        style={{ width: "40px", height: "50px" }}
                      ></TableCell>
                      <TableCell
                        className={classes.cellText}
                        style={{ width: "100%" }}
                      >
                        Tax Name
                      </TableCell>
                      <TableCell
                        className={classes.cellText}
                        style={{ whiteSpace: "nowrap" }}
                      >
                        Tax %Rate
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody style={{ width: "100%" }}>
                    {setupData.taxCollection.map((tax, key) => {
                      const isItemSelected = isSelected(tax.id);
                      return (
                        <TableRow
                          hover
                          key={tax.id}
                          onDoubleClick={(event) => editTax(tax)}
                          selected={isItemSelected}
                        >
                          <TableCell>
                            <Checkbox
                              checked={isItemSelected}
                              onChange={(event) => handleRowCheck(event, tax)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell className={classes.cellText}>
                            {tax.name}
                          </TableCell>
                          <TableCell className={classes.cellText} align="right">
                            {tax.rate}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </Grid>
        </Grid>
      </Paper>
      {dialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={dialogOpen}
          onClose={handleDialogClose}
        >
          <DialogTitle>
            Tax
            <div className={classes.headerBtns}>
              <IconButton
                onClick={handleDialogClose}
                aria-label="close"
                className={classes.closeButton}
              >
                <CloseIcon color="primary" />
              </IconButton>
            </div>
          </DialogTitle>
          <DialogContent style={{ minWidth: matchesSM ? "300px" : "600px" }}>
            <Grid
              container
              style={{ height: "100%" }}
              justify="center"
              spacing={2}
              direction="column"
            >
              <Grid item lg={12}>
                <TextField
                  error={
                    taxValidationActivated && currentTax.name === ""
                      ? true
                      : false
                  }
                  variant="outlined"
                  InputProps={{
                    style: { fontSize: "14px" },
                  }}
                  InputLabelProps={{
                    className: classes.selectLabel,
                  }}
                  autoFocus
                  label="Tax Name"
                  margin="dense"
                  fullWidth
                  value={currentTax.name}
                  onChange={handleTaxNameChange}
                />
              </Grid>
              <Grid item lg={12}>
                <TextField
                  variant="outlined"
                  InputProps={{
                    style: { fontSize: "14px" },
                  }}
                  InputLabelProps={{
                    className: classes.selectLabel,
                  }}
                  label="Tax Rate"
                  margin="dense"
                  type="number"
                  fullWidth
                  value={currentTax.rate}
                  onChange={handleTaxRateChange}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDialogClose} color="primary">
              Cancel
            </Button>
            <div style={{ position: "relative" }}>
              <Button
                onClick={handleSaveTax}
                color="primary"
                style={{ height: "35px" }}
              >
                {setupLoading ? "" : "Save"}
              </Button>
              {setupLoading && (
                <CircularProgress
                  size={24}
                  color="primary"
                  style={{ position: "absolute", left: "15px", top: "5px" }}
                  //classes={{ colorPrimary: classes.setupLoader }}
                />
              )}
            </div>
          </DialogActions>
        </Dialog>
      )}
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            Quick Tour
            <div className={classes.headerBtns}>
              <IconButton
                onClick={handleVideoDialogClose}
                aria-label="close"
                className={classes.closeButton}
              >
                <CloseIcon color="primary" />
              </IconButton>
            </div>
          </DialogTitle>
          <DialogContent
            style={{
              minWidth: matchesSM ? "300px" : "800px",
              paddingBottom: "20px",
            }}
          >
            <ReactPlayer
              width="100%"
              controls
              //height="100%"
              url="https://youtu.be/aq6D0s86JCs"
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
