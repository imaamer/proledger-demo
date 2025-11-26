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
//// icons
import AddCircleOutlineIcon from "@material-ui/icons/AddCircleOutline";
import Edit from "@material-ui/icons/Edit";
import Delete from "@material-ui/icons/Delete";
import CloseIcon from "@material-ui/icons/Close";
import CircularProgress from "@material-ui/core/CircularProgress";

//// store
import { useSelector } from "react-redux";
import { fixedData } from "data/fixedData";

export default function ClassSetup(props) {
  const {
    classes,
    setupData,
    saveSetupData,
    setupLoading,
    cloneObject,
    warningWithConfirmMessage,
    basicAlert,
    openSnackbar,
    updateRelevantRecords,
  } = props;

  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const records = useSelector((state) => state.ledgerFileReducer);
  const user = useSelector((state) => state.user.data);
  const userConfig = useSelector((state) => state.userConfig);
  const activeFileEditable = useSelector((state) => state.activeFileEditable);

  const [classValidationActivated, setClassValidationActivated] = useState(
    false
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState("edit");
  const [selectedRecords, setSelectedRecords] = React.useState([]);
  const [currentClass, setCurrentClass] = useState({ name: "" });

  var changedClassName = "";

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = setupData.classCollection.map((n) => {
        return (
          !fixedData.classNames.find((className) => className === n.name) && n
        );
      });
      setSelectedRecords(newSelecteds);
      return;
    }
    setSelectedRecords([]);
  };
  const isSelected = (id) => {
    for (let i = 0; i < selectedRecords.length; i++) {
      if (selectedRecords[i].id === id) {
        return true;
      }
    }
    return false;
  };

  const handleRowCheck = (event, _class) => {
    const selectedIndex = selectedRecords.indexOf(_class);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRecords, _class);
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

  const addClass = (event) => {
    setCurrentClass({ name: "" });
    setDialogType("new");
    setDialogOpen(true);
  };

  const editClass = (_class) => {
    var ac = { ..._class };
    setCurrentClass(ac);
    setDialogType("edit");
    setDialogOpen(true);
  };

  const handleClassNameChange = (event) => {
    setCurrentClass({ ...currentClass, name: event.target.value });
  };

  const recordsHaveClasses = () => {
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      for (var j = 0; j < record.subRecords.length; j++) {
        const subRecord = record.subRecords[j];
        const matchedClass = selectedRecords.find(
          (_class) => _class.name === subRecord.class
        );
        if (matchedClass) {
          return true;
        }
      }
    }
    return false;
  };

  const handleDeleteClasses = () => {
    if (recordsHaveClasses()) {
      const str1 =
        "Cannot delete these classes. May contain associated records.";
      const str2 = "Cannot delete this class. May contain associated records";
      basicAlert(selectedRecords.length > 1 ? str1 : str2);
    } else {
      const confirmMessage =
        "You are going to delete " +
        (selectedRecords.length === 1
          ? "this Class"
          : "these " + selectedRecords.length + " Classes");
      const finalMessage =
        (selectedRecords.length === 1
          ? "Class has "
          : selectedRecords.length + "Classes have ") + "been deleted.";
      warningWithConfirmMessage(confirmMessage, finalMessage, deleteClass);
    }
  };

  const deleteClass = () => {
    var setup = cloneObject(setupData);
    let filteredClasses = setup.classCollection.filter((_class) => {
      let included = false;
      for (var i = 0; i < selectedRecords.length; i++) {
        if (selectedRecords[i].id === _class.id) {
          included = true;
        }
      }
      if (included) {
        return null;
      } else {
        return _class;
      }
    });
    setup.classCollection = filteredClasses;
    saveSetupData(setup, classDeleted);
  };

  const classDeleted = () => {
    setSelectedRecords([]);
  };

  const handleDialogClose = () => {
    setClassValidationActivated(false);
    setDialogOpen(false);
  };

  const checkDuplicateClass = () => {
    for (var i = 0; i < setupData.classCollection.length; i++) {
      if (
        setupData.classCollection[i].name === currentClass.name &&
        setupData.classCollection[i].id !== currentClass.id
      ) {
        return true;
      }
    }
    return false;
  };

  const handleSaveClass = () => {
    setClassValidationActivated(true);
    if (currentClass.name === "") {
      openSnackbar("Missing Class Entries", "error");
    } else if (checkDuplicateClass()) {
      openSnackbar("Class already exists", "error");
    } else {
      var setup = cloneObject(setupData);
      if (dialogType === "new") {
        var newClass = {
          id: new Date().getTime(),
          name: currentClass.name,
        };
        setup.classCollection.push(newClass);
      } else {
        var ac = setup.classCollection.find((_class) => {
          return _class.id === currentClass.id;
        });
        changedClassName = ac.name;
        ac.name = currentClass.name;
        setup.expenseCategories = updateReferences(setup.expenseCategories);
        setup.costOfGoodsCategories = updateReferences(
          setup.costOfGoodsCategories
        );
        setup.incomeCategories = updateReferences(setup.incomeCategories);
      }

      saveSetupData(
        setup,
        dialogType === "new" ? handleDialogClose : handleClassUpdates
      );
    }
  };

  const updateReferences = (categories) => {
    for (var i = 0; i < categories.length; i++) {
      if (categories[i].defaultClass === changedClassName) {
        categories[i].defaultClass = currentClass.name;
        for (var j = 0; j < categories[i].subCategories.length; j++) {
          if (
            categories[i].subCategories[j].defaultClass === changedClassName
          ) {
            categories[i].subCategories[j].defaultClass = currentClass.name;
          }
        }
      }
    }
    return categories;
  };

  const handleClassUpdates = () => {
    let newRecords = [];
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      let searchFlag = false;
      for (var j = 0; j < record.subRecords.length; j++) {
        if (record.subRecords[j].class === changedClassName) {
          searchFlag = true;
          record.subRecords[j].class = currentClass.name;
        }
      }
      if (searchFlag) {
        newRecords.push(record);
      }
    }
    updateRelevantRecords(newRecords);
    handleDialogClose();
  };

  const handleMouseEnterRow = (_class) => {};

  const handleMouseLeaveRow = (_class) => {};

  const isExpanded = () => {
    if (userConfig.workspace.workspaceId === "own") {
      return user.subscription_type === "expanded" ? true : false;
    } else {
      return userConfig.workspace.clientSubscriptionType === "expanded"
        ? true
        : false;
    }
  };

  const getRoundButtons = () => {
    const btns = [
      {
        color: "primary",
        icon: AddCircleOutlineIcon,
        toolTip: "Add Class",
        fun: () => addClass(),
        show: true,
        active: isExpanded(),
      },
      {
        color: "primary",
        icon: Edit,
        toolTip: "Edit",
        fun: () => editClass(selectedRecords[0]),
        show: selectedRecords.length === 1 ? true : false,
        active: true,
      },
      {
        color: "inherit",
        icon: Delete,
        toolTip: "Delete",
        fun: () => handleDeleteClasses(),
        show: selectedRecords.length > 0 ? true : false,
        active: true,
      },
    ];
    return (
      <div
        style={{
          position: "absolute",
          right: "10px",
        }}
      >
        {btns.map(
          (prop, key) =>
            prop.active && (
              <Tooltip
                key={key}
                title={prop.toolTip}
                style={{ display: !prop.show && "none" }}
              >
                <IconButton
                  onClick={(e) => {
                    prop.fun();
                  }}
                >
                  <prop.icon color={prop.color} />
                </IconButton>
              </Tooltip>
            )
        )}
      </div>
    );
  };

  return (
    <div className={classes.root}>
      <Paper className={classes.subPaper}>
        <Grid container spacing={1} direction="column">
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
              <Typography>Classes</Typography>
              {!setupLoading && activeFileEditable && getRoundButtons()}
              {setupLoading && (
                <div
                  style={{
                    position: "absolute",
                    right: "10px",
                  }}
                >
                  <CircularProgress
                    size={24}
                    color="primary"
                    style={{ marginTop: "10px", marginLeft: "5px" }}
                  />
                </div>
              )}
            </div>
          </Grid>

          <Grid item lg={12}>
            <div style={{ width: "100%" }}>
              <TableContainer
                id="pro-table"
                style={{
                  width: "100%",
                  border: "1px solid rgba(224, 224, 224, 1)",
                }}
              >
                <Table size="small">
                  <TableHead className={classes.tableHead}>
                    <TableRow>
                      <TableCell style={{ width: "40px" }}>
                        <Checkbox
                          onChange={handleSelectAllClick}
                          size="small"
                        />
                      </TableCell>
                      <TableCell
                        className={classes.cellText}
                        style={{ width: "100%" }}
                      >
                        Class Name
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody style={{ width: "100%" }}>
                    {setupData.classCollection.map((_class, key) => {
                      const isItemSelected = isSelected(_class.id);
                      return (
                        <TableRow
                          hover
                          key={_class.id}
                          onMouseEnter={() => handleMouseEnterRow(_class)}
                          onMouseLeave={() => handleMouseLeaveRow(_class)}
                          onDoubleClick={(event) =>
                            !fixedData.classNames.find(
                              (className) => className === _class.name
                            ) && editClass(_class)
                          }
                          selected={isItemSelected}
                        >
                          <TableCell>
                            <Checkbox
                              disabled={
                                fixedData.classNames.find(
                                  (className) => className === _class.name
                                )
                                  ? true
                                  : false
                              }
                              checked={isItemSelected}
                              onChange={(event) =>
                                handleRowCheck(event, _class)
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell className={classes.cellText}>
                            {_class.name}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </Grid>
          {isExpanded() && activeFileEditable && (
            <Grid item lg={12}>
              <Grid item>
                <Button
                  disableRipple
                  color="primary"
                  classes={{ root: classes.newRecordBtn }}
                  startIcon={<AddCircleOutlineIcon />}
                  onClick={addClass}
                >
                  Add New Class
                </Button>
              </Grid>
            </Grid>
          )}
        </Grid>
      </Paper>
      {dialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={dialogOpen}
          onClose={handleDialogClose}
        >
          <DialogTitle>
            {dialogType === "edit" ? "Edit" : "Add New"} Class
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
                    classValidationActivated && currentClass.name === ""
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
                  label="Class Name"
                  margin="dense"
                  fullWidth
                  value={currentClass.name}
                  onChange={handleClassNameChange}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDialogClose} color="primary">
              Cancel
            </Button>
            {activeFileEditable && (
              <div style={{ position: "relative" }}>
                <Button
                  onClick={handleSaveClass}
                  color="primary"
                  style={{ height: "35px" }}
                >
                  {setupLoading ? "" : dialogType === "edit" ? "Save" : "Add"}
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
            )}
          </DialogActions>
        </Dialog>
      )}
    </div>
  );
}
