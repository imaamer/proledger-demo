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
import NumberFormat from "react-number-format";
import PropTypes from "prop-types";
//// icons
import AddCircleOutlineIcon from "@material-ui/icons/AddCircleOutline";
import Edit from "@material-ui/icons/Edit";
import Delete from "@material-ui/icons/Delete";
import CloseIcon from "@material-ui/icons/Close";
import CircularProgress from "@material-ui/core/CircularProgress";

//// store
import { useSelector } from "react-redux";

export default function AccountSetup(props) {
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
  const activeFileEditable = useSelector((state) => state.activeFileEditable);

  const [accountValidationActivated, setAccountValidationActivated] = useState(
    false
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState("edit");
  const [selectedRecords, setSelectedRecords] = React.useState([]);
  const [currentAccount, setCurrentAccount] = useState({
    name: "",
    openingBalance: 0,
  });
  var changedAccountName = "";

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = setupData.accountCollection.map((n) => {
        return n;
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

  const handleRowCheck = (event, account) => {
    const selectedIndex = selectedRecords.indexOf(account);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRecords, account);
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

  const addAccount = (event) => {
    setCurrentAccount({
      name: "",
      openingBalance: 0,
    });
    setDialogType("new");
    setDialogOpen(true);
  };

  const editAccount = (account) => {
    var ac = { ...account };
    setCurrentAccount(ac);
    setDialogType("edit");
    setDialogOpen(true);
  };

  const handleAccountNameChange = (event) => {
    setCurrentAccount({ ...currentAccount, name: event.target.value });
  };

  const handleAccountBalanceChange = (event) => {
    updateOpeningBalance(event.target.value);
  };

  const updateOpeningBalance = (value) => {
    setCurrentAccount({
      ...currentAccount,
      openingBalance: parseFloat(value),
    });
  };

  const handleAccountOnBlur = (event) => {
    if (event.target.value === "") {
      updateOpeningBalance("0");
    }
  };

  const handleAccountFocus = (event) => {
    event.preventDefault();
    const { target } = event;
    //const extensionStarts = target.value.lastIndexOf(".");
    target.focus();
    target.setSelectionRange(0, target.value.length);
  };

  const recordsHaveAccounts = () => {
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      for (var j = 0; j < record.subRecords.length; j++) {
        const subRecord = record.subRecords[j];
        const matchedAccount = selectedRecords.find(
          (account) => account.name === subRecord.account
        );
        if (matchedAccount) {
          return true;
        }
      }
    }
    return false;
  };

  const containsPermanentAccounts = () => {
    let permanentAccounts = [];
    permanentAccounts = selectedRecords.filter(
      (account) => account.name === "Payable" || account.name === "Receivable"
    );
    return permanentAccounts.length > 0 ? true : false;
  };

  const handleDeleteAccounts = () => {
    if (recordsHaveAccounts()) {
      const str1 =
        "Cannot delete these accounts. May contain associated records.";
      const str2 = "Cannot delete this account. May contain associated records";
      basicAlert(selectedRecords.length > 1 ? str1 : str2);
    } else if (containsPermanentAccounts()) {
      basicAlert("Cannot delete Payable or Receivable accounts");
    } else {
      const confirmMessage =
        "You are going to delete " +
        (selectedRecords.length === 1
          ? "this Account"
          : "these " + selectedRecords.length + " Accounts");
      const finalMessage =
        (selectedRecords.length === 1
          ? "Account has "
          : selectedRecords.length + "Accounts have ") + "been deleted.";
      warningWithConfirmMessage(confirmMessage, finalMessage, deleteAccount);
    }
  };

  const deleteAccount = () => {
    var setup = cloneObject(setupData);
    let filteredAccounts = setup.accountCollection.filter((account) => {
      let included = false;
      for (var i = 0; i < selectedRecords.length; i++) {
        if (selectedRecords[i].id === account.id) {
          included = true;
        }
      }
      if (included) {
        return null;
      } else {
        return account;
      }
    });
    setup.accountCollection = filteredAccounts;
    saveSetupData(setup, accountDeleted);
  };

  const accountDeleted = () => {
    setSelectedRecords([]);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setAccountValidationActivated(false);
  };

  const checkDuplicateAccount = () => {
    for (var i = 0; i < setupData.accountCollection.length; i++) {
      if (
        setupData.accountCollection[i].name === currentAccount.name &&
        setupData.accountCollection[i].id !== currentAccount.id
      ) {
        return true;
      }
    }
    return false;
  };

  const handleSaveAccount = () => {
    setAccountValidationActivated(true);
    if (currentAccount.name === "") {
      openSnackbar("Missing Account Entries", "error");
    } else if (checkDuplicateAccount()) {
      openSnackbar("Account already exists", "error");
    } else {
      var setup = cloneObject(setupData);
      if (dialogType === "new") {
        var newAccount = {
          id: new Date().getTime(),
          name: currentAccount.name,
          openingBalance: currentAccount.openingBalance,
        };
        setup.accountCollection.push(newAccount);
      } else {
        var ac = setup.accountCollection.find((account) => {
          return account.id === currentAccount.id;
        });
        changedAccountName = ac.name;
        ac.name = currentAccount.name;
        ac.openingBalance = currentAccount.openingBalance;
        setup.expenseCategories = updateReferences(setup.expenseCategories);
        setup.costOfGoodsCategories = updateReferences(
          setup.costOfGoodsCategories
        );
        setup.incomeCategories = updateReferences(setup.incomeCategories);
      }

      saveSetupData(
        setup,
        dialogType === "new" ? handleDialogClose : handleAccountUpdates
      );
    }
  };

  const updateReferences = (categories) => {
    for (var i = 0; i < categories.length; i++) {
      if (categories[i].defaultAccount === changedAccountName) {
        categories[i].defaultAccount = currentAccount.name;
        for (var j = 0; j < categories[i].subCategories.length; j++) {
          if (
            categories[i].subCategories[j].defaultAccount === changedAccountName
          ) {
            categories[i].subCategories[j].defaultAccount = currentAccount.name;
          }
        }
      }
    }
    return categories;
  };

  const handleAccountUpdates = () => {
    let newRecords = [];
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      let searchFlag = false;
      for (var j = 0; j < record.subRecords.length; j++) {
        if (record.subRecords[j].account === changedAccountName) {
          searchFlag = true;
          record.subRecords[j].account = currentAccount.name;
        }
      }
      if (searchFlag) {
        newRecords.push(record);
      }
    }
    updateRelevantRecords(newRecords);
    handleDialogClose();
  };

  const handleMouseEnterRow = (account) => {};

  const handleMouseLeaveRow = (account) => {};

  const getRoundButtons = () => {
    const btns = [
      {
        color: "primary",
        icon: AddCircleOutlineIcon,
        toolTip: "Add Account",
        fun: () => addAccount(),
        show: true,
      },
      {
        color: "primary",
        icon: Edit,
        toolTip: "Edit",
        fun: () => editAccount(selectedRecords[0]),
        show: selectedRecords.length === 1 ? true : false,
      },
      {
        color: "inherit",
        icon: Delete,
        toolTip: "Delete",
        fun: () => handleDeleteAccounts(),
        show: selectedRecords.length > 0 ? true : false,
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
              //size="small"
              onClick={(e) => {
                prop.fun();
              }}
            >
              <prop.icon color={prop.color} />
            </IconButton>
          </Tooltip>
        ))}
      </div>
    );
  };

  return (
    <div className={classes.root}>
      <Paper className={classes.subPaper} elevation={0}>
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
              <Typography>Accounts</Typography>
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
                        Account Name
                      </TableCell>
                      <TableCell
                        className={classes.cellText}
                        style={{ whiteSpace: "nowrap" }}
                      >
                        Opening Balance
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody style={{ width: "100%" }}>
                    {setupData.accountCollection.map((account, key) => {
                      const isItemSelected = isSelected(account.id);
                      return (
                        <TableRow
                          hover
                          key={account.id}
                          onMouseEnter={() => handleMouseEnterRow(account)}
                          onMouseLeave={() => handleMouseLeaveRow(account)}
                          onDoubleClick={(event) => editAccount(account)}
                          selected={isItemSelected}
                        >
                          <TableCell>
                            <Checkbox
                              /* disabled={
                                account.name === "Payable" ||
                                account.name === "Receivable"
                                  ? true
                                  : false
                              } */
                              checked={isItemSelected}
                              onChange={(event) =>
                                handleRowCheck(event, account)
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell className={classes.cellText}>
                            {account.name}
                          </TableCell>
                          <TableCell className={classes.cellText} align="right">
                            {account.openingBalance.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </Grid>

          {activeFileEditable && (
            <Grid item lg={12}>
              <Grid item>
                <Button
                  disableRipple
                  color="primary"
                  classes={{ root: classes.newRecordBtn }}
                  startIcon={<AddCircleOutlineIcon />}
                  onClick={addAccount}
                >
                  Add New Account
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
            {dialogType === "edit" ? "Edit" : "Add New"} Account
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
                    accountValidationActivated && currentAccount.name === ""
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
                  label="Account Name"
                  margin="dense"
                  fullWidth
                  value={currentAccount.name}
                  onChange={handleAccountNameChange}
                  disabled={
                    currentAccount.id === "6" || currentAccount.id === "7"
                  }
                />
              </Grid>
              <Grid item lg={12}>
                <TextField
                  variant="outlined"
                  InputProps={{
                    style: { fontSize: "14px" },
                    inputComponent: NumberFormatCustom,
                  }}
                  InputLabelProps={{
                    className: classes.selectLabel,
                  }}
                  label="Opening Balance"
                  margin="dense"
                  //type="number"
                  fullWidth
                  value={currentAccount.openingBalance}
                  onBlur={handleAccountOnBlur}
                  onFocus={handleAccountFocus}
                  onChange={handleAccountBalanceChange}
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
                  onClick={handleSaveAccount}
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
