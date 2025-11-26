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
import TableSortLabel from "@material-ui/core/TableSortLabel";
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

export default function IncomeSetup(props) {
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
  const defaultIncome = {
    id: "0",
    name: "",
    mainCategoryId: "0",
    categoryType: "main",
    appearOnStatement: true,
    defaultClass: "",
    defaultAccount: "",
    defaultTaxes: [true, false],
  };
  const [currentIncome, setCurrentIncome] = useState(defaultIncome);
  const [currentMainIndex, setCurrentMainIndex] = useState(0);
  const [collapsedItems, setCollapsedItems] = useState([]);
  const taxCollection = ["GST/HST", "PST"];
  const appearOptions = ["Yes", "No"];

  var changedIncomeName = "";

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      /*  const newSelecteds = setupData.incomeCategories.subCategories.map(
        (n) => {
          return n;
        }
      ); */
      let newSelecteds = [];
      for (var i = 0; i < setupData.incomeCategories.length; i++) {
        let mainCategory = setupData.incomeCategories[i];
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

  const handleRowCheck = (event, income) => {
    const selectedIndex = selectedRecords.indexOf(income);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRecords, income);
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

  const addIncome = (event) => {
    let newCat = {
      id: "0",
      name: "",
      categoryType: "main",
      appearOnStatement: false,
      defaultClass: setupData.classCollection[0].name,
      defaultAccount: "Cash",
      defaultTaxes: [true, false],
      openingBalance: 0,
      subCategories: [],
    };

    setCurrentIncome(newCat);
    setDialogType("new main");
    setDialogOpen(true);
  };

  const addSubIncome = (event, mainIndex, mainCat) => {
    let newCat = {
      id: "0",
      name: "",
      categoryType: "sub",
      mainCategoryId: mainCat.id,
      appearOnStatement: false,
      defaultClass: setupData.classCollection[0].name,
      defaultAccount: "Cash",
      defaultTaxes: [true, false],
      openingBalance: 0,
    };

    setCurrentIncome(newCat);
    setDialogType("new sub");
    setCurrentMainIndex(mainIndex);
    setDialogOpen(true);
  };

  const editIncome = (income) => {
    var ac = { ...income };
    setCurrentIncome(ac);
    setDialogType("edit");
    setDialogOpen(true);
  };

  const handleIncomeNameChange = (event) => {
    setCurrentIncome({ ...currentIncome, name: event.target.value });
  };

  const handleAppearChange = (event) => {
    let incomeStr = JSON.stringify(currentIncome);
    let income = JSON.parse(incomeStr);

    income.appearOnStatement = event.target.value === "Yes" ? true : false;
    setCurrentIncome(income);
  };

  const handleIncomeOnBlur = (event) => {
    if (event.target.value === "") {
      updateOpeningBalance("0");
    }
  };

  const handleIncomeFocus = (event) => {
    event.preventDefault();
    const { target } = event;
    //const extensionStarts = target.value.lastIndexOf(".");
    target.focus();
    target.setSelectionRange(0, target.value.length);
  };

  const handleOpeningBalanceChange = (event) => {
    updateOpeningBalance(event.target.value);
  };

  const updateOpeningBalance = (value) => {
    let incomeStr = JSON.stringify(currentIncome);
    let income = JSON.parse(incomeStr);
    income.openingBalance = parseFloat(value);

    setCurrentIncome(income);
  };

  const handleAccountChange = (event) => {
    let incomeStr = JSON.stringify(currentIncome);
    let income = JSON.parse(incomeStr);
    income.defaultAccount = event.target.value;
    setCurrentIncome(income);
  };

  const handleClassChange = (event) => {
    let incomeStr = JSON.stringify(currentIncome);
    let income = JSON.parse(incomeStr);
    income.defaultClass = event.target.value;
    setCurrentIncome(income);
  };

  const handleTaxChange = (event) => {
    let selected = event.target.checked;
    let index = parseInt(event.target.id);
    let incomeStr = JSON.stringify(currentIncome);
    let income = JSON.parse(incomeStr);
    income.defaultTaxes[index] = selected;
    setCurrentIncome(income);
  };

  const recordsHaveIncome = () => {
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      for (var j = 0; j < record.subRecords.length; j++) {
        const subRecord = record.subRecords[j];
        for (var k = 0; k < selectedRecords.length; k++) {
          const income = selectedRecords[k];
          if (subRecord.transactionType === "Income") {
            if (subRecord.category === income.name) {
              return true;
            }
            if (income.categoryType === "main") {
              const matchedIncome = income.subCategories.find(
                (subIncome) => subIncome.name === subRecord.category
              );
              if (matchedIncome) {
                return true;
              }
            }
          }
        }
      }
    }
    return false;
  };

  const handleDeleteIncomes = () => {
    if (recordsHaveIncome()) {
      const str1 =
        "Cannot delete these Incomes. May contain associated records.";
      const str2 = "Cannot delete this Income. May contain associated records";
      basicAlert(selectedRecords.length > 1 ? str1 : str2);
    } else {
      let mainHasSubCategories = false;
      for (var i = 0; i < selectedRecords.length; i++) {
        const income = selectedRecords[i];
        if (income.categoryType === "main") {
          if (income.subCategories.length > 0) {
            mainHasSubCategories = true;
          }
        }
      }
      const confirmMessage = mainHasSubCategories
        ? "You are going to delete Incomes that has Sub Categories. Those will also be deleted. Are you sure?"
        : "Are you sure you are going to delete " +
          (selectedRecords.length > 1
            ? " these " + selectedRecords.length + " Incomes"
            : "this Income");
      const finalMessage =
        selectedRecords.length > 1
          ? selectedRecords.length + " Incomes have been deleted"
          : " Income has been deleted";
      warningWithConfirmMessage(confirmMessage, finalMessage, deleteIncome);
    }
  };

  const deleteIncome = () => {
    let setup = cloneObject(setupData);
    let incomeCategories = [];
    for (var i = 0; i < setup.incomeCategories.length; i++) {
      const mainIncome = setup.incomeCategories[i];
      let newIncome = cloneObject(mainIncome);
      const incomeIndex = selectedRecords.findIndex(
        (selectedIncome) => selectedIncome.id === mainIncome.id
      );
      if (incomeIndex === -1) {
        newIncome.subCategories = [];
        for (var j = 0; j < mainIncome.subCategories.length; j++) {
          const subCategory = mainIncome.subCategories[j];
          const subCategoryIndex = selectedRecords.findIndex(
            (selectedIncome) => selectedIncome.id === subCategory.id
          );

          if (subCategoryIndex === -1) {
            newIncome.subCategories.push(subCategory);
          }
        }
        incomeCategories.push(newIncome);
      }
    }
    setup.incomeCategories = incomeCategories;
    saveSetupData(setup, incomeDeleted);
  };

  const incomeDeleted = () => {
    setSelectedRecords([]);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setValidationActivated(false);
  };

  const checkDuplicateIncomes = () => {
    if (
      dialogType === "edit" &&
      (changedIncomeName === currentIncome.name || changedIncomeName === "")
    ) {
      return false;
    } else {
      for (var i = 0; i < setupData.incomeCategories.length; i++) {
        const income = setupData.incomeCategories[i];
        if (income.name === currentIncome.name) {
          return true;
        }
        for (var j = 0; j < income.subCategories.length; j++) {
          const subIncome = income.subCategories[j];
          if (subIncome.name === currentIncome.name) {
            return true;
          }
        }
      }
      return false;
    }
  };

  const handleSaveIncome = () => {
    setValidationActivated(true);
    if (validateIncome()) {
      var setup = cloneObject(setupData);
      if (dialogType === "edit") {
        let targetIncome;
        let mainCategoryIndex;
        let subCategoryIndex;
        if (currentIncome.categoryType === "main") {
          targetIncome = setup.incomeCategories.find(
            (income) => income.id === currentIncome.id
          );
          mainCategoryIndex = setup.incomeCategories.findIndex(
            (income) => income === targetIncome
          );
          changedIncomeName = targetIncome.name;
          setup.incomeCategories[mainCategoryIndex] = cloneObject(
            currentIncome
          );
        } else {
          let mainIncome = setup.incomeCategories.find(
            (income) => income.id === currentIncome.mainCategoryId
          );
          mainCategoryIndex = setup.incomeCategories.findIndex(
            (income) => income === mainIncome
          );
          targetIncome = mainIncome.subCategories.find(
            (income) => income.id === currentIncome.id
          );
          subCategoryIndex = setup.incomeCategories[
            mainCategoryIndex
          ].subCategories.findIndex((income) => income === targetIncome);
          changedIncomeName =
            setup.incomeCategories[mainCategoryIndex].subCategories[
              subCategoryIndex
            ].name;
          setup.incomeCategories[mainCategoryIndex].subCategories[
            subCategoryIndex
          ] = cloneObject(currentIncome);
        }
        //openSnackbar("Income Updated", "success");
      } else {
        var newIncome = {
          id: new Date().getTime(),
          name: currentIncome.name,
          categoryType: currentIncome.categoryType,
          appearOnStatement: currentIncome.appearOnStatement,
          defaultClass: currentIncome.defaultClass,
          defaultAccount: currentIncome.defaultAccount,
          defaultTaxes: currentIncome.defaultTaxes,
          openingBalance: currentIncome.openingBalance,
        };
        if (dialogType === "new main") {
          newIncome.collapsed = false;
          newIncome.subCategories = [];
          setup.incomeCategories.push(newIncome);
        } else {
          newIncome.mainCategoryId = currentIncome.mainCategoryId;
          setup.incomeCategories[currentMainIndex].subCategories.push(
            newIncome
          );
        }
      }
      if (checkDuplicateIncomes()) {
        openSnackbar("Income already exists", "error");
      } else {
        saveSetupData(
          setup,
          dialogType === "edit" ? handleIncomeUpdates : handleDialogClose
        );
      }
    } else {
      openSnackbar("Missing Income Entries", "error");
    }
  };

  const handleIncomeUpdates = () => {
    let newRecords = [];
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      let searchFlag = false;
      for (var j = 0; j < record.subRecords.length; j++) {
        let subRecord = record.subRecords[j];
        if (subRecord.transactionType === "Income") {
          if (subRecord.category === changedIncomeName) {
            searchFlag = true;
            record.subRecords[j].category = currentIncome.name;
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
        toolTip: "Add Income",
        fun: () => addIncome(),
        show: true,
      },
      {
        color: "primary",
        icon: Edit,
        toolTip: "Edit",
        fun: () => editIncome(selectedRecords[0]),
        show: selectedRecords.length === 1 ? true : false,
      },
      {
        color: "inherit",
        icon: Delete,
        toolTip: "Delete",
        fun: () => handleDeleteIncomes(),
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

  const handleMainCategoryExpand = (incomeId) => {
    /*  let setupJSON = JSON.stringify(setupData);
    let setup = JSON.parse(setupJSON);
    setup.incomeCategories[index].collapsed = !setup.incomeCategories[index]
      .collapsed;
    setSetupData(setup); */
    let _collapsedItems = [...collapsedItems];
    let collapsedItem = collapsedItems.find((item) => item === incomeId);
    if (collapsedItem) {
      _collapsedItems = _collapsedItems.filter((item) => item !== incomeId);
    } else {
      _collapsedItems.push(incomeId);
    }
    setCollapsedItems(_collapsedItems);
  };

  const getRow = (income, main, isItemSelected, mainIndex) => {
    return (
      <TableRow
        hover
        key={income.id}
        onDoubleClick={(event) => editIncome(income)}
        selected={isItemSelected}
      >
        <TableCell className={classes.tableCell}>
          <Checkbox
            checked={isItemSelected}
            onChange={(event) => handleRowCheck(event, income)}
            size="small"
          />
        </TableCell>
        <TableCell
          className={
            main ? classes.tableCellMainTitle : classes.tableCellSubTitle
          }
        >
          <div style={{ width: "100%", height: "100%", position: "relative" }}>
            {income.name}

            {main && income.subCategories.length > 0 && (
              <IconButton
                disableRipple
                style={{
                  backgroundColor: "transparent",
                  padding: 0,
                  right: "30px",
                  position: "absolute",
                }}
                onClick={() => handleMainCategoryExpand(income.id)}
              >
                {collapsedItems.find((item) => item === income.id) ? (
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
                  onClick={(event) => addSubIncome(event, mainIndex, income)}
                >
                  <PlaylistAddIcon color="primary" />
                </IconButton>
              </Tooltip>
            )}
          </div>
        </TableCell>
        <TableCell className={classes.tableCell} align="center">
          {income.appearOnStatement ? "Yes" : "No"}
        </TableCell>
        <TableCell className={classes.tableCell} align="left">
          {income.defaultAccount}
        </TableCell>
        <TableCell className={classes.tableCell} align="left">
          {income.defaultClass}
        </TableCell>
        {(config.taxType === "1 Tax" || config.taxType === "2 Tax") && (
          <TableCell className={classes.tableCell} align="left">
            {getDefaultTaxes(income.defaultTaxes)}
          </TableCell>
        )}
        <TableCell className={classes.tableCell} align="right">
          {income.openingBalance}
        </TableCell>
      </TableRow>
    );
  };

  const getMainCategoriesRows = (mainCategory, mainIndex) => {
    return (
      <React.Fragment key={mainCategory.id}>
        {getRow(mainCategory, true, isSelected(mainCategory.id), mainIndex)}
        {mainCategory.subCategories.map((income, key) => {
          const isItemSelected = isSelected(income.id);
          return (
            !collapsedItems.find((item) => item === mainCategory.id) &&
            getRow(income, false, isItemSelected, mainIndex)
          );
        })}
      </React.Fragment>
    );
  };

  const validateIncome = () => {
    let valid = true;
    if (
      currentIncome.defaultClass === "" ||
      currentIncome.defaultClass === "Select"
    ) {
      valid = false;
    } else if (
      currentIncome.defaultAccount === "" ||
      currentIncome.defaultAccount === "Select"
    ) {
      valid = false;
    } else if (currentIncome.name === "") {
      valid = false;
    }
    return valid;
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
              <Typography>Income Categories</Typography>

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
                        <TableSortLabel>Income Name</TableSortLabel>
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
                  </TableHead>
                  <TableBody style={{ width: "100%" }}>
                    {setupData.incomeCategories.map((mainCategory, index) => {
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
                  onClick={addIncome}
                >
                  Add New Income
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
            {currentIncome.categoryType === "sub" && " Sub"} Income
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
                  currentIncome.appearOnStatement ? "Yes" : "No",
                  handleAppearChange,
                  true
                )}
              </Grid>

              <Grid item>
                <TextField
                  error={
                    validationActivated && currentIncome.name === ""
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
                  label="Income Name"
                  margin="dense"
                  fullWidth
                  value={currentIncome.name}
                  onChange={handleIncomeNameChange}
                />
              </Grid>
              <Grid item>
                {getDropdownMenu(
                  setupData.accountCollection,
                  "Default Account",
                  "100%",
                  currentIncome.defaultAccount,
                  handleAccountChange,
                  true
                )}
              </Grid>
              <Grid item>
                {getDropdownMenu(
                  setupData.classCollection,
                  "Default Class",
                  "100%",
                  currentIncome.defaultClass,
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
                                checked={currentIncome.defaultTaxes[index]}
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
                  value={currentIncome.openingBalance}
                  onChange={handleOpeningBalanceChange}
                  onBlur={handleIncomeOnBlur}
                  onFocus={handleIncomeFocus}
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
                  onClick={handleSaveIncome}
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
