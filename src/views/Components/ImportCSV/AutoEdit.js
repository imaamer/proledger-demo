import React, { useState } from "react";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContentText from "@material-ui/core/DialogContentText";
import Slide from "@material-ui/core/Slide";
import Button from "@material-ui/core/Button";
import Typography from "@material-ui/core/Typography";
import IconButton from "@material-ui/core/IconButton";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import InputLabel from "@material-ui/core/InputLabel";
import Checkbox from "@material-ui/core/Checkbox";
import TableContainer from "@material-ui/core/TableContainer";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import Tooltip from "@material-ui/core/Tooltip";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { useTheme } from "@material-ui/core/styles";
import ReactPlayer from "react-player/youtube";

import Criteria from "../ImportCSV/Criteria";

//// icons
import CloseIcon from "@material-ui/icons/Close";
import Edit from "@material-ui/icons/Edit";
import Delete from "@material-ui/icons/Delete";
import CircularProgress from "@material-ui/core/CircularProgress";
import Save from "@material-ui/icons/Save";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";
import AddIcon from "@material-ui/icons/Add";
/// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetupOnServer } from "store/actions/api";
import { updateSetup } from "store/actions";

//// processor
import { cloneObject } from "processor/dataProcessor";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function AutoEdit(props) {
  const {
    handleCloseAutoEdit,
    classes,
    displaySnackbar,
    applyCriteria,
    displayPrompt,
  } = props;
  const dispatch = useDispatch();
  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const setupData = useSelector((state) => state.setupDataReducer);
  const [criteriaDialogOpen, setCriteriaDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [accountList, setAccountList] = useState([]);
  const [selectedStatements, setSelectedStatements] = useState([]);
  const [criteriaEditMode, setCriteriaEditMode] = useState(false);
  const [editingStatement, setEditingStatement] = useState(null);
  const [setupSaving, setSetupSaving] = useState(false);
  const [criteriaApplying, setCriteriaApplying] = useState(false);
  const [confirmationDialogOpen, setConfimationDialogOpen] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState("");
  const [deleteType, setDeleteType] = useState("single");
  const [deletingStatement, setDeletingStatement] = useState(null);
  const [savingId, setSavingId] = useState("");
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  const getDropdown = (value, func, items, label) => {
    return (
      <FormControl
        fullWidth
        className={classes.formControlStyle}
        variant="outlined"
        size="small"
      >
        <InputLabel className={classes.selectLabel}>{label}</InputLabel>
        <Select
          label={label}
          MenuProps={{
            className: classes.selectMenu,
          }}
          classes={{
            select: classes.select,
          }}
          value={value}
          onChange={(event) => func(event)}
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

  const handleAccountChange = (event) => {
    setSelectedAccount(event.target.value);
  };

  const createCriteria = () => {
    setCriteriaEditMode(false);
    setCriteriaDialogOpen(true);
  };

  const editStatement = (statement) => {
    setEditingStatement(cloneObject(statement));
    setCriteriaEditMode(true);
    setCriteriaDialogOpen(true);
  };

  const deleteStatement = (statement) => {
    setDeleteType("single");
    setDeletingStatement(statement);
    displayConfirmation("Are you sure you want to delete this statement?");
  };

  const deleteSelectedStatements = () => {
    setDeleteType("multiple");
    displayConfirmation("Are you sure you want to delete selected statements?");
  };

  const ackConfirmation = () => {
    var setup = cloneObject(setupData);
    if (deleteType === "single") {
      var index = setup.criteriaStatements.findIndex(
        (_statement) => _statement.id === deletingStatement.id
      );
      setup.criteriaStatements.splice(index, 1);
      setSavingId(setupData.criteriaStatements[index].id);
    } else {
      var filtered = setup.criteriaStatements.filter((statement) => {
        if (
          selectedStatements.find((selected) => selected.id === statement.id)
        ) {
          return false;
        }
        return true;
      });
      setup.criteriaStatements = filtered;
      setSavingId("");
    }
    saveSetupData(setup);
    handleCloseConfirmation();
  };

  const handleCloseConfirmation = () => {
    setConfimationDialogOpen(false);
  };

  const displayConfirmation = (message) => {
    setConfirmationMessage(message);
    setConfimationDialogOpen(true);
  };

  const saveSetupData = (updatedSetup) => {
    setSetupSaving(true);
    updateSetupOnServer(updatedSetup)
      .then((response) => {
        if (response.status === 201) {
          dispatch(updateSetup(updatedSetup));
          displaySnackbar("success", "Criteria statement deleted");
        } else {
          displaySnackbar("error", "Unable to save criteria statement");
        }
        setSetupSaving(false);
      })
      .catch((error) => {
        displaySnackbar("error", "Unable to save criteria statement");
        setSetupSaving(false);
      });
  };

  const handleCloseCriteria = () => {
    setCriteriaDialogOpen(false);
  };

  const handleApplyCriteria = () => {
    if (setupData.importProps.defaultAccount !== selectedAccount) {
      displayPrompt(
        'Criteria will not apply. Because you have selected account "' +
          selectedAccount +
          '" while default account for CSV is "' +
          setupData.importProps.defaultAccount +
          '"'
      );
    } else if (selectedStatements.length === 0) {
      displayPrompt(
        "No criteria statement selected for account " + selectedAccount
      );
    } else {
      var setup = cloneObject(setupData);
      setCriteriaApplying(true);
      updateSetupOnServer(setup)
        .then((response) => {
          if (response.status === 201) {
            dispatch(updateSetup(setup));
            applyCriteria();
            handleCloseAutoEdit();
          } else {
            setCriteriaApplying(false);
            displaySnackbar("error", "Unable to apply criteria");
          }
        })
        .catch((error) => {
          //console.log("error: ", error);
          displaySnackbar("error", "Unable to apply criteria");
          setCriteriaApplying(false);
        });
    }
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

  const handleRowCheck = (event, statement) => {
    var setup = cloneObject(setupData);
    var targetStatement = setup.criteriaStatements.find(
      (_statement) => _statement.id === statement.id
    );
    if (event.target.checked) {
      targetStatement.accounts.push(selectedAccount);
    } else {
      const targetIndex = targetStatement.accounts.indexOf(selectedAccount);
      targetStatement.accounts.splice(targetIndex, 1);
    }
    dispatch(updateSetup(setup));
  };

  const isSelected = (id) => {
    for (let i = 0; i < selectedStatements.length; i++) {
      if (selectedStatements[i].id === id) {
        return true;
      }
    }
    return false;
  };

  const handleSelectAllClick = (event) => {
    var setup = cloneObject(setupData);
    for (var i = 0; i < setupData.criteriaStatements.length; i++) {
      if (event.target.checked) {
        if (
          !setupData.criteriaStatements[i].accounts.find(
            (account) => account === selectedAccount
          )
        ) {
          setup.criteriaStatements[i].accounts.push(selectedAccount);
        }
      } else {
        setup.criteriaStatements[i].accounts = [];
      }
    }
    dispatch(updateSetup(setup));
  };

  React.useEffect(() => {
    var accounts = setupData.accountCollection.map((_account) => _account.name);
    setSelectedAccount(setupData.importProps.defaultAccount);
    setAccountList(accounts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    let newSelected = [];
    for (var i = 0; i < setupData.criteriaStatements.length; i++) {
      const statement = setupData.criteriaStatements[i];
      if (statement.accounts.find((account) => account === selectedAccount)) {
        newSelected.push(statement);
      }
    }
    setSelectedStatements(newSelected);
  }, [setupData, selectedAccount]);

  return (
    <div>
      <Dialog
        maxWidth={false}
        open={true}
        TransitionComponent={Transition}
        keepMounted
        onClose={handleCloseAutoEdit}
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
              Auto Edit Manager
            </Typography>
            <div className={classes.headerBtns}>
              <Tooltip arrow title="How auto edit works">
                <IconButton
                  tabIndex={999}
                  color="primary"
                  onClick={() => setVideoDialogOpen(true)}
                  //style={{ padding: 5, backgroundColor: "transparent" }}
                >
                  <PlayCircleFilledIcon />
                </IconButton>
              </Tooltip>
              <IconButton
                onClick={handleCloseAutoEdit}
                aria-label="close"
                className={classes.closeButton}
              >
                <CloseIcon color="primary" />
              </IconButton>
            </div>
          </div>
        </DialogTitle>
        <DialogContent>
          <div
            style={{
              width: "900px",
              height: "600px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {setupData.criteriaStatements.length > 0 ? (
              <React.Fragment>
                <div
                  style={{
                    width: "100%",
                    paddingBottom: "10px",
                    borderBottom: "1px solid rgba(224, 224, 224, 1)",
                    display: "flex",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ width: "300px" }}>
                      {getDropdown(
                        selectedAccount,
                        handleAccountChange,
                        accountList,
                        "Account"
                      )}
                    </div>
                  </div>
                  <div>
                    <Button
                      disableElevation
                      variant="contained"
                      color="primary"
                      onClick={createCriteria}
                    >
                      Create Criteria
                    </Button>
                  </div>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: "47px",
                    display: "flex",
                    alignItems: "center",
                    paddingTop: "10px",
                    paddingBottom: "10px",
                    borderLeft: "1px solid rgba(224, 224, 224, 1)",
                    borderRight: "1px solid rgba(224, 224, 224, 1)",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", flex: 1 }}
                  >
                    <Checkbox
                      size="small"
                      indeterminate={
                        selectedStatements.length > 0 &&
                        selectedStatements.length <
                          setupData.criteriaStatements.length
                      }
                      checked={
                        setupData.criteriaStatements.length > 0 &&
                        selectedStatements.length ===
                          setupData.criteriaStatements.length
                      }
                      onChange={handleSelectAllClick}
                      style={{ padding: 0, marginLeft: "6px" }}
                    />
                    <Typography style={{ marginLeft: "20px" }}>
                      {selectedStatements.length ===
                      setupData.criteriaStatements.length
                        ? "Deselect All"
                        : "Select All"}
                    </Typography>
                  </div>
                  {selectedStatements.length > 0 && (
                    <div style={{ display: "flex", marginRight: "16px" }}>
                      {setupSaving ? (
                        <CircularProgress size={24} color="primary" />
                      ) : (
                        <Tooltip title="Delete selected">
                          <IconButton
                            size="small"
                            onClick={() => deleteSelectedStatements()}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    width: "100%",
                    flex: 1,
                    border: "1px solid rgba(224, 224, 224, 1)",
                  }}
                >
                  <TableContainer style={{ width: "100%" }}>
                    <Table size="small">
                      <TableBody style={{ width: "100%" }}>
                        {setupData.criteriaStatements.map((criteria, index) => {
                          const isItemSelected = isSelected(criteria.id);
                          return (
                            <TableRow
                              hover
                              key={index}
                              selected={isItemSelected}
                              onDoubleClick={() => editStatement(criteria)}
                            >
                              <TableCell
                                style={{ width: "30px", verticalAlign: "top" }}
                              >
                                <Checkbox
                                  size="small"
                                  checked={isItemSelected}
                                  onChange={(event) =>
                                    handleRowCheck(event, criteria)
                                  }
                                  style={{ padding: 0, marginTop: "1px" }}
                                />
                              </TableCell>
                              <TableCell
                                style={{ verticalAlign: "top", width: "100%" }}
                              >
                                <Typography style={{ marginLeft: "10px" }}>
                                  {criteria.data.ifData.map(
                                    (ifItem, index1) => {
                                      return (
                                        <React.Fragment key={index1}>
                                          <strong
                                            style={{
                                              color: "#0093d6",
                                            }}
                                          >
                                            {index1 === 0 ? "If" : " And"}{" "}
                                          </strong>
                                          <span style={{ color: "#6c757d" }}>
                                            {ifItem.selector}{" "}
                                          </span>
                                          <span style={{ color: "#6c757d" }}>
                                            {" "}
                                            {ifItem.comparator}
                                          </span>
                                          <span style={{ fontWeight: "bold" }}>
                                            {" "}
                                            {ifItem.value === "" ||
                                            ifItem.value === "NaN"
                                              ? '" "'
                                              : ifItem.selector === "Total"
                                              ? ifItem.value.toLocaleString(
                                                  undefined,
                                                  {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                  }
                                                )
                                              : ifItem.selector === "Date"
                                              ? getFormattedDate(ifItem.value)
                                              : ifItem.value}
                                          </span>
                                        </React.Fragment>
                                      );
                                    }
                                  )}
                                  {criteria.data.thenData.map(
                                    (thenItem, index2) => {
                                      return (
                                        <React.Fragment key={index2}>
                                          <strong
                                            style={{
                                              color: "#009444",
                                            }}
                                          >
                                            {index2 === 0 ? " Then" : " And"}{" "}
                                          </strong>
                                          <span style={{ color: "#6c757d" }}>
                                            {thenItem.selector} is{" "}
                                          </span>
                                          <span style={{ fontWeight: "bold" }}>
                                            {thenItem.value}
                                          </span>
                                          {thenItem.selector === "Category" && (
                                            <span> ({thenItem.info})</span>
                                          )}
                                        </React.Fragment>
                                      );
                                    }
                                  )}
                                </Typography>
                              </TableCell>
                              <TableCell style={{ verticalAlign: "top" }}>
                                <div
                                  style={{
                                    width: "60px",
                                    display: "flex",
                                    justifyContent: "flex-end",
                                  }}
                                >
                                  {setupSaving && savingId === criteria.id ? (
                                    <CircularProgress
                                      size={24}
                                      color="primary"
                                    />
                                  ) : (
                                    <React.Fragment>
                                      <Tooltip title="Edit">
                                        <IconButton
                                          size="small"
                                          onClick={() =>
                                            editStatement(criteria)
                                          }
                                        >
                                          <Edit
                                            color="primary"
                                            fontSize="small"
                                          />
                                        </IconButton>
                                      </Tooltip>
                                      <Tooltip title="Delete">
                                        <IconButton
                                          size="small"
                                          onClick={() =>
                                            deleteStatement(criteria)
                                          }
                                        >
                                          <Delete fontSize="small" />
                                        </IconButton>
                                      </Tooltip>
                                    </React.Fragment>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              </React.Fragment>
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  border: "1px solid rgba(224, 224, 224, 1)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Typography style={{ marginBottom: "20px" }}>
                  Create criteria statements which will apply to auto edit
                  imported entries
                </Typography>
                <Button
                  disableElevation
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={createCriteria}
                >
                  Create Criteria
                </Button>
                <Button
                  color="primary"
                  variant="outlined"
                  classes={{ root: classes.btnStyle }}
                  disableElevation
                  style={{ marginTop: "40px" }}
                  startIcon={<PlayCircleFilledIcon />}
                  onClick={() => setVideoDialogOpen(true)}
                >
                  How it works
                </Button>
              </div>
            )}
            {criteriaDialogOpen && (
              <Criteria
                handleCloseCriteria={handleCloseCriteria}
                classes={classes}
                displaySnackbar={displaySnackbar}
                criteriaEditMode={criteriaEditMode}
                editingStatement={editingStatement}
              ></Criteria>
            )}
          </div>
        </DialogContent>
        <DialogActions style={{ margin: "10px" }}>
          <Button onClick={handleCloseAutoEdit} color="primary">
            Cancel
          </Button>
          <div style={{ position: "relative" }}>
            <Button
              variant="contained"
              color="primary"
              disableElevation
              onClick={handleApplyCriteria}
              classes={{ label: classes.submitButton }}
              startIcon={<Save style={{ opacity: criteriaApplying ? 0 : 1 }} />}
            >
              {criteriaApplying ? "Applying" : "Apply"}
            </Button>

            {criteriaApplying && (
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
      <Dialog
        open={confirmationDialogOpen}
        TransitionComponent={Transition}
        keepMounted
        onClose={handleCloseConfirmation}
        style={{ zIndex: 3000 }}
      >
        <DialogTitle>{"Delete!"}</DialogTitle>
        <DialogContent style={{ minWidth: "400px" }}>
          <DialogContentText>{confirmationMessage}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseConfirmation} color="primary">
            No
          </Button>
          <Button onClick={ackConfirmation} color="primary">
            Yes
          </Button>
        </DialogActions>
      </Dialog>
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            How Auto Edit Works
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
              url="https://youtu.be/Z5sB-VBs0-U"
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
