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
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Select from "@material-ui/core/Select";
import FormGroup from "@material-ui/core/FormGroup";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import NumberFormat from "react-number-format";
import PropTypes from "prop-types";
//// icons
import AddCircleOutlineIcon from "@material-ui/icons/AddCircleOutline";
import Edit from "@material-ui/icons/Edit";
import Delete from "@material-ui/icons/Delete";
import CloseIcon from "@material-ui/icons/Close";
import ExpandLess from "@material-ui/icons/ExpandLess";
import ExpandMore from "@material-ui/icons/ExpandMore";
import PlaylistAddIcon from "@material-ui/icons/PlaylistAdd";
import CircularProgress from "@material-ui/core/CircularProgress";

//// store
import { useSelector } from "react-redux";

export default function ExpenseSetup(props) {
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

  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const records = useSelector((state) => state.ledgerFileReducer);
  const activeFileEditable = useSelector((state) => state.activeFileEditable);

  const [validationActivated, setValidationActivated] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState("edit");
  const [selectedRecords, setSelectedRecords] = React.useState([]);
  const defaultExpense = {
    id: "0",
    name: "",
    mainCategoryId: "0",
    categoryType: "main",
    appearOnStatement: true,
    splitFigures: { personal: 50, business: 50 },
    defaultClass: "",
    defaultAccount: "",
    defaultTaxes: [true, false],
  };
  const [currentExpense, setCurrentExpense] = useState(defaultExpense);
  const [currentMainIndex, setCurrentMainIndex] = useState(0);
  const [collapsedItems, setCollapsedItems] = useState([]);
  const taxCollection = ["GST/HST", "PST"];
  const appearOptions = ["Yes", "No"];
  var changedExpenseName = "";

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      /*  const newSelecteds = setupData.expenseCategories.subCategories.map(
        (n) => {
          return n;
        }
      ); */
      let newSelecteds = [];
      for (var i = 0; i < setupData.expenseCategories.length; i++) {
        let mainCategory = setupData.expenseCategories[i];
        newSelecteds.push(mainCategory);
        for (var j = 0; j < mainCategory.subCategories.length; j++) {
          newSelecteds.push(mainCategory.subCategories[j]);
        }
      }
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

  const handleRowCheck = (event, expense) => {
    const selectedIndex = selectedRecords.indexOf(expense);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRecords, expense);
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

  const addExpense = (event) => {
    let newCat = {
      id: "0",
      name: "",
      categoryType: "main",
      appearOnStatement: false,
      splitFigures: { personal: 50, business: 50 },
      defaultClass: setupData.classCollection[0].name,
      defaultAccount: "Cash",
      defaultTaxes: [true, false],
      openingBalance: 0,
      subCategories: [],
    };

    setCurrentExpense(newCat);
    setDialogType("new main");
    setDialogOpen(true);
  };

  const addSubExpense = (event, mainIndex, mainCat) => {
    let newCat = {
      id: "0",
      name: "",
      categoryType: "sub",
      mainCategoryId: mainCat.id,
      appearOnStatement: false,
      splitFigures: { personal: 50, business: 50 },
      defaultClass: setupData.classCollection[0].name,
      defaultAccount: "Cash",
      defaultTaxes: [true, false],
      openingBalance: 0,
    };

    setCurrentExpense(newCat);
    setDialogType("new sub");
    setCurrentMainIndex(mainIndex);
    setDialogOpen(true);
  };

  const editExpense = (expense) => {
    var ac = { ...expense };
    setCurrentExpense(ac);
    setDialogType("edit");
    setDialogOpen(true);
  };

  const handleExpenseNameChange = (event) => {
    setCurrentExpense({ ...currentExpense, name: event.target.value });
  };

  const handleAppearChange = (event) => {
    let expenseStr = JSON.stringify(currentExpense);
    let expense = JSON.parse(expenseStr);

    expense.appearOnStatement = event.target.value === "Yes" ? true : false;
    setCurrentExpense(expense);
  };

  const handleBusinessSplitChange = (event) => {
    let expenseStr = JSON.stringify(currentExpense);
    let expense = JSON.parse(expenseStr);
    expense.splitFigures.business = event.target.value;
    expense.splitFigures.personal = 100 - event.target.value;

    setCurrentExpense(expense);
  };

  const handleOpeningBalanceChange = (event) => {
    updateOpeningBalance(event.target.value);
  };

  const updateOpeningBalance = (value) => {
    let expenseStr = JSON.stringify(currentExpense);
    let expense = JSON.parse(expenseStr);
    expense.openingBalance = parseFloat(value);

    setCurrentExpense(expense);
  };

  const handleOpeningBalanceOnBlur = (event) => {
    if (event.target.value === "") {
      updateOpeningBalance("0");
    }
  };

  const handleOpeningBalanceFocus = (event) => {
    event.preventDefault();
    const { target } = event;
    //const extensionStarts = target.value.lastIndexOf(".");
    target.focus();
    target.setSelectionRange(0, target.value.length);
  };

  const handlePersonalSplitChange = (event) => {
    let expenseStr = JSON.stringify(currentExpense);
    let expense = JSON.parse(expenseStr);
    expense.splitFigures.personal = event.target.value;
    expense.splitFigures.business = 100 - event.target.value;
    setCurrentExpense(expense);
  };

  const handleAccountChange = (event) => {
    let expenseStr = JSON.stringify(currentExpense);
    let expense = JSON.parse(expenseStr);
    expense.defaultAccount = event.target.value;
    setCurrentExpense(expense);
  };

  const handleClassChange = (event) => {
    let expenseStr = JSON.stringify(currentExpense);
    let expense = JSON.parse(expenseStr);
    expense.defaultClass = event.target.value;
    setCurrentExpense(expense);
  };

  const handleTaxChange = (event) => {
    let selected = event.target.checked;
    let index = parseInt(event.target.id);
    let expenseStr = JSON.stringify(currentExpense);
    let expense = JSON.parse(expenseStr);
    expense.defaultTaxes[index] = selected;
    setCurrentExpense(expense);
  };

  const recordsHaveExpense = () => {
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      for (var j = 0; j < record.subRecords.length; j++) {
        const subRecord = record.subRecords[j];
        for (var k = 0; k < selectedRecords.length; k++) {
          const expense = selectedRecords[k];
          if (subRecord.transactionType === "Expense") {
            if (subRecord.category === expense.name) {
              return true;
            }
            if (expense.categoryType === "main") {
              const matchedExpense = expense.subCategories.find(
                (subExpense) => subExpense.name === subRecord.category
              );
              if (matchedExpense) {
                return true;
              }
            }
          }
        }
      }
    }
    return false;
  };

  const handleDeleteExpenses = () => {
    if (recordsHaveExpense()) {
      const str1 =
        "Cannot delete these Expenses. May contain associated records.";
      const str2 = "Cannot delete this Expense. May contain associated records";
      basicAlert(selectedRecords.length > 1 ? str1 : str2);
    } else {
      let mainHasSubCategories = false;
      for (var i = 0; i < selectedRecords.length; i++) {
        const expense = selectedRecords[i];
        if (expense.categoryType === "main") {
          if (expense.subCategories.length > 0) {
            mainHasSubCategories = true;
          }
        }
      }
      const confirmMessage = mainHasSubCategories
        ? "You are going to delete Expenses that has Sub Categories. Those will also be deleted. Are you sure?"
        : "Are you sure you are going to delete " +
          (selectedRecords.length > 1
            ? " these " + selectedRecords.length + " Expenses"
            : "this Expense");
      const finalMessage =
        selectedRecords.length > 1
          ? selectedRecords.length + " Expenses have been deleted"
          : " Expense has been deleted";
      warningWithConfirmMessage(confirmMessage, finalMessage, deleteExpense);
    }
  };

  const deleteExpense = () => {
    let setup = cloneObject(setupData);
    let expenseCategories = [];
    for (var i = 0; i < setup.expenseCategories.length; i++) {
      const mainExpense = setup.expenseCategories[i];
      let newExpense = cloneObject(mainExpense);
      const expenseIndex = selectedRecords.findIndex(
        (selectedExpense) => selectedExpense.id === mainExpense.id
      );
      if (expenseIndex === -1) {
        newExpense.subCategories = [];
        for (var j = 0; j < mainExpense.subCategories.length; j++) {
          const subCategory = mainExpense.subCategories[j];
          const subCategoryIndex = selectedRecords.findIndex(
            (selectedExpense) => selectedExpense.id === subCategory.id
          );

          if (subCategoryIndex === -1) {
            newExpense.subCategories.push(subCategory);
          }
        }
        expenseCategories.push(newExpense);
      }
    }
    setup.expenseCategories = expenseCategories;
    saveSetupData(setup, expenseDeleted);
  };

  const expenseDeleted = () => {
    setSelectedRecords([]);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setValidationActivated(false);
  };

  const checkDuplicateExpenses = () => {
    if (
      dialogType === "edit" &&
      (changedExpenseName === currentExpense.name || changedExpenseName === "")
    ) {
      return false;
    } else {
      for (var i = 0; i < setupData.expenseCategories.length; i++) {
        const expense = setupData.expenseCategories[i];
        if (expense.name === currentExpense.name) {
          return true;
        }
        for (var j = 0; j < expense.subCategories.length; j++) {
          const subExpense = expense.subCategories[j];
          if (subExpense.name === currentExpense.name) {
            return true;
          }
        }
      }
      return false;
    }
  };

  const handleSaveExpense = () => {
    setValidationActivated(true);
    if (validateExpense()) {
      var setup = cloneObject(setupData);
      if (dialogType === "edit") {
        let targetExpense;
        let mainCategoryIndex;
        let subCategoryIndex;
        if (currentExpense.categoryType === "main") {
          targetExpense = setup.expenseCategories.find(
            (expense) => expense.id === currentExpense.id
          );
          mainCategoryIndex = setup.expenseCategories.findIndex(
            (expense) => expense === targetExpense
          );
          changedExpenseName = targetExpense.name;
          setup.expenseCategories[mainCategoryIndex] = cloneObject(
            currentExpense
          );
        } else {
          let mainExpense = setup.expenseCategories.find(
            (expense) => expense.id === currentExpense.mainCategoryId
          );
          mainCategoryIndex = setup.expenseCategories.findIndex(
            (expense) => expense === mainExpense
          );
          targetExpense = mainExpense.subCategories.find(
            (expense) => expense.id === currentExpense.id
          );
          subCategoryIndex = setup.expenseCategories[
            mainCategoryIndex
          ].subCategories.findIndex((expense) => expense === targetExpense);
          changedExpenseName =
            setup.expenseCategories[mainCategoryIndex].subCategories[
              subCategoryIndex
            ].name;
          setup.expenseCategories[mainCategoryIndex].subCategories[
            subCategoryIndex
          ] = cloneObject(currentExpense);
        }
      } else {
        var newExpense = {
          id: new Date().getTime(),
          name: currentExpense.name,
          categoryType: currentExpense.categoryType,
          appearOnStatement: currentExpense.appearOnStatement,
          splitFigures: currentExpense.splitFigures,
          defaultClass: currentExpense.defaultClass,
          defaultAccount: currentExpense.defaultAccount,
          defaultTaxes: currentExpense.defaultTaxes,
          openingBalance: currentExpense.openingBalance,
        };
        if (dialogType === "new main") {
          newExpense.collapsed = false;
          newExpense.subCategories = [];
          setup.expenseCategories.push(newExpense);
        } else {
          newExpense.mainCategoryId = currentExpense.mainCategoryId;
          setup.expenseCategories[currentMainIndex].subCategories.push(
            newExpense
          );
        }
      }

      if (checkDuplicateExpenses()) {
        openSnackbar("Expense already exists", "error");
      } else {
        saveSetupData(
          setup,
          dialogType === "edit" ? handleExpenseUpdates : handleDialogClose
        );
      }
    } else {
      openSnackbar("Missing Expense Entries", "error");
    }
  };

  const handleExpenseUpdates = () => {
    let newRecords = [];
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      let searchFlag = false;
      for (var j = 0; j < record.subRecords.length; j++) {
        let subRecord = record.subRecords[j];
        if (subRecord.transactionType === "Expense") {
          if (subRecord.category === changedExpenseName) {
            searchFlag = true;
            record.subRecords[j].category = currentExpense.name;
          }
        }
      }
      if (searchFlag) {
        newRecords.push(record);
      }
    }
    newRecords.length > 0 && updateRelevantRecords(newRecords);
    handleDialogClose();
  };

  const getRoundButtons = () => {
    const btns = [
      {
        color: "primary",
        icon: AddCircleOutlineIcon,
        toolTip: "Add Expense",
        fun: () => addExpense(),
        show: true,
      },
      {
        color: "primary",
        icon: Edit,
        toolTip: "Edit",
        fun: () => editExpense(selectedRecords[0]),
        show: selectedRecords.length === 1 ? true : false,
      },
      {
        color: "inherit",
        icon: Delete,
        toolTip: "Delete",
        fun: () => handleDeleteExpenses(),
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

  const getDefaultTaxes = (defaultTaxes) => {
    if (defaultTaxes[0] && defaultTaxes[1]) {
      return (
        setupData.taxCollection[0].name + ", " + setupData.taxCollection[1].name
      );
    } else if (defaultTaxes[0]) {
      return setupData.taxCollection[0].name;
    } else if (defaultTaxes[1]) {
      return setupData.taxCollection[1].name;
    } else {
      return "No Tax";
    }
  };

  const getDropdownMenu = (items, label, width, value, onChange, important) => {
    return (
      <FormControl
        error={
          validationActivated &&
          important &&
          (value === "" || value === "Select")
            ? true
            : false
        }
        className={classes.formControlStyle}
        style={{ width: width }}
        variant="outlined"
        size="small"
      >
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
                value={
                  label === "Default Account"
                    ? item.name
                    : label === "Default Class"
                    ? item.name
                    : item
                }
              >
                {label === "Default Account"
                  ? item.name
                  : label === "Default Class"
                  ? item.name
                  : label === "Main Category"
                  ? item.name
                  : item}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const handleMainCategoryExpand = (expenseId) => {
    /* let setupJSON = JSON.stringify(setupData);
    let setup = JSON.parse(setupJSON);
    setup.expenseCategories[index].collapsed = !setup.expenseCategories[index]
      .collapsed; */
    //setSetupData(setup);
    let _collapsedItems = [...collapsedItems];
    let collapsedItem = collapsedItems.find((item) => item === expenseId);
    if (collapsedItem) {
      _collapsedItems = _collapsedItems.filter((item) => item !== expenseId);
    } else {
      _collapsedItems.push(expenseId);
    }
    setCollapsedItems(_collapsedItems);
  };

  const getRow = (expense, main, isItemSelected, mainIndex) => {
    return (
      <TableRow
        hover
        key={expense.id}
        onDoubleClick={(event) => editExpense(expense)}
        selected={isItemSelected}
      >
        <TableCell className={classes.tableCell}>
          <Checkbox
            checked={isItemSelected}
            onChange={(event) => handleRowCheck(event, expense)}
            size="small"
          />
        </TableCell>
        <TableCell
          className={
            main ? classes.tableCellMainTitle : classes.tableCellSubTitle
          }
        >
          <div style={{ width: "100%", height: "100%", position: "relative" }}>
            {expense.name}

            {main && expense.subCategories.length > 0 && (
              <IconButton
                disableRipple
                style={{
                  backgroundColor: "transparent",
                  padding: 0,
                  right: "30px",
                  position: "absolute",
                }}
                onClick={() => handleMainCategoryExpand(expense.id)}
              >
                {collapsedItems.find((item) => item === expense.id) ? (
                  <ExpandMore color="primary" />
                ) : (
                  <ExpandLess color="primary" />
                )}
              </IconButton>
            )}
            {main && activeFileEditable && (
              <Tooltip title="Add Sub Category">
                <IconButton
                  disableRipple
                  style={{
                    backgroundColor: "transparent",
                    padding: 0,
                    right: "5px",
                    position: "absolute",
                  }}
                  onClick={(event) => addSubExpense(event, mainIndex, expense)}
                >
                  <PlaylistAddIcon color="primary" />
                </IconButton>
              </Tooltip>
            )}
          </div>
        </TableCell>
        <TableCell className={classes.tableCell} align="center">
          {expense.appearOnStatement ? "Yes" : "No"}
        </TableCell>
        <TableCell className={classes.tableCell} align="right">
          {expense.splitFigures.business}%
        </TableCell>
        <TableCell className={classes.tableCell} align="right">
          {expense.splitFigures.personal}%
        </TableCell>
        <TableCell className={classes.tableCell} align="left">
          {expense.defaultAccount}
        </TableCell>
        <TableCell className={classes.tableCell} align="left">
          {expense.defaultClass}
        </TableCell>
        {(config.taxType === "1 Tax" || config.taxType === "2 Tax") && (
          <TableCell className={classes.tableCell} align="left">
            {getDefaultTaxes(expense.defaultTaxes)}
          </TableCell>
        )}
        <TableCell className={classes.tableCell} align="right">
          {expense.openingBalance}
        </TableCell>
      </TableRow>
    );
  };

  const getMainCategoriesRows = (mainCategory, mainIndex) => {
    return (
      <React.Fragment key={mainCategory.id}>
        {getRow(mainCategory, true, isSelected(mainCategory.id), mainIndex)}
        {mainCategory.subCategories.map((expense, key) => {
          const isItemSelected = isSelected(expense.id);
          return (
            !collapsedItems.find((item) => item === mainCategory.id) &&
            getRow(expense, false, isItemSelected, mainIndex)
          );
        })}
      </React.Fragment>
    );
  };

  const validateExpense = () => {
    let valid = true;
    if (
      currentExpense.defaultClass === "" ||
      currentExpense.defaultClass === "Select"
    ) {
      valid = false;
    } else if (
      currentExpense.defaultAccount === "" ||
      currentExpense.defaultAccount === "Select"
    ) {
      valid = false;
    } else if (currentExpense.name === "") {
      valid = false;
    }
    return valid;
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
              <Typography>Expense Categories</Typography>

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

          <Grid item xs={12}>
            <div style={{ width: "100%" }}>
              <TableContainer
                id="pro-table"
                style={{
                  border: "1px solid rgba(224, 224, 224, 1)",

                  overflow: "auto",
                }}
              >
                <Table size="small">
                  <TableHead className={classes.tableHead}>
                    <TableRow>
                      <TableCell
                        style={{
                          width: "40px",
                          borderRight: "1px solid rgba(0, 0, 0, .1)",
                          paddingLeft: "10px",
                        }}
                        rowSpan={2}
                      >
                        <Checkbox
                          onChange={handleSelectAllClick}
                          size="small"
                        />
                      </TableCell>
                      <TableCell className={classes.tableCellHead} rowSpan={2}>
                        Expense Name
                      </TableCell>
                      <TableCell
                        className={classes.tableCellHead}
                        rowSpan={2}
                        style={{ width: "150px" }}
                        align="center"
                      >
                        Appear on Business Financial Statement
                      </TableCell>

                      <TableCell
                        className={classes.tableCellHead}
                        colSpan={2}
                        align="center"
                      >
                        Split Percentages
                      </TableCell>
                      <TableCell
                        className={classes.tableCellHead}
                        align="left"
                        rowSpan={2}
                      >
                        Default Account
                      </TableCell>
                      <TableCell
                        className={classes.tableCellHead}
                        align="left"
                        rowSpan={2}
                      >
                        Default Class
                      </TableCell>
                      {(config.taxType === "1 Tax" ||
                        config.taxType === "2 Tax") && (
                        <TableCell
                          className={classes.tableCellHead}
                          align="left"
                          rowSpan={2}
                        >
                          Default Taxes
                        </TableCell>
                      )}
                      <TableCell
                        className={classes.tableCellHead}
                        align="right"
                        rowSpan={2}
                      >
                        Opening Balance
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell
                        className={classes.tableCellHead}
                        align="center"
                      >
                        Business
                      </TableCell>
                      <TableCell
                        className={classes.tableCellHead}
                        align="center"
                      >
                        Personal
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody style={{ width: "100%" }}>
                    {setupData.expenseCategories.map((mainCategory, index) => {
                      return getMainCategoriesRows(mainCategory, index);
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
                  onClick={addExpense}
                >
                  Add New Expense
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
            {dialogType === "edit" ? "Edit" : "Add New"}
            {currentExpense.categoryType === "sub" && " Sub"} Expense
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
            <Grid container justify="center" spacing={2} direction="column">
              <Grid item>
                {getDropdownMenu(
                  appearOptions,
                  "Appear on Business Financial Statement",
                  "100%",
                  currentExpense.appearOnStatement ? "Yes" : "No",
                  handleAppearChange,
                  true
                )}
              </Grid>

              <Grid item>
                <TextField
                  error={
                    validationActivated && currentExpense.name === ""
                      ? true
                      : false
                  }
                  variant="outlined"
                  autoFocus
                  InputProps={{
                    style: { fontSize: "14px" },
                  }}
                  InputLabelProps={{
                    className: classes.selectLabel,
                  }}
                  label="Expense Name"
                  margin="dense"
                  fullWidth
                  value={currentExpense.name}
                  onChange={handleExpenseNameChange}
                />
              </Grid>
              <Grid item container justify="space-between">
                <Grid item lg={6} xs={6}>
                  <TextField
                    style={{ width: "95%" }}
                    InputProps={{
                      style: { fontSize: "14px" },
                    }} // font size of input text
                    InputLabelProps={{
                      className: classes.selectLabel,
                    }} // font size of input label
                    id="outlined-search"
                    label="Business Split"
                    type={"number"}
                    variant="outlined"
                    size="small"
                    value={currentExpense.splitFigures.business}
                    onChange={handleBusinessSplitChange}
                  />
                </Grid>
                <Grid item lg={6} xs={6}>
                  <div style={{ width: "100%", position: "relative" }}>
                    <TextField
                      style={{
                        width: "95%",
                        position: "absolute",
                        right: "0px",
                      }}
                      InputProps={{
                        style: { fontSize: "14px" },
                      }}
                      InputLabelProps={{
                        className: classes.selectLabel,
                      }}
                      id="outlined-search"
                      label="Personal Split"
                      type={"number"}
                      variant="outlined"
                      size="small"
                      value={currentExpense.splitFigures.personal}
                      onChange={handlePersonalSplitChange}
                    />
                  </div>
                </Grid>
              </Grid>
              <Grid item>
                {getDropdownMenu(
                  setupData.accountCollection,
                  "Default Account",
                  "100%",
                  currentExpense.defaultAccount,
                  handleAccountChange,
                  true
                )}
              </Grid>
              <Grid item>
                {getDropdownMenu(
                  setupData.classCollection,
                  "Default Class",
                  "100%",
                  currentExpense.defaultClass,
                  handleClassChange,
                  true
                )}
              </Grid>
              <Grid item>
                <div
                  style={{
                    width: "100%",
                    height: "50px",
                    borderStyle: "solid",
                    borderWidth: "thin",
                    borderColor: theme.palette.grey["400"],
                    borderRadius: 5,
                  }}
                >
                  <Typography
                    variant="h1"
                    classes={{ root: classes.helperText }}
                  >
                    Default Taxes
                  </Typography>
                  <FormControl fullWidth component="fieldset">
                    <FormGroup aria-label="position" row>
                      {taxCollection.map((tax, index) => {
                        return (
                          <FormControlLabel
                            key={index}
                            control={
                              <Checkbox
                                id={index.toString()}
                                checked={currentExpense.defaultTaxes[index]}
                                name={
                                  setupData.taxCollection[index]
                                    ? setupData.taxCollection[index].name
                                    : tax
                                }
                                onChange={handleTaxChange}
                                size="small"
                                color="secondary"
                              />
                            }
                            label={
                              setupData.taxCollection[index]
                                ? setupData.taxCollection[index].name
                                : tax
                            }
                            classes={{
                              label: classes.formControlLabel,
                            }}
                            labelPlacement="start"
                          />
                        );
                      })}
                    </FormGroup>
                  </FormControl>
                </div>
              </Grid>
              <Grid item lg={12} xs={12}>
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
                  label="Opening Balance"
                  //type={"number"}
                  variant="outlined"
                  size="small"
                  value={currentExpense.openingBalance}
                  onChange={handleOpeningBalanceChange}
                  onBlur={handleOpeningBalanceOnBlur}
                  onFocus={handleOpeningBalanceFocus}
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
                  onClick={handleSaveExpense}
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
