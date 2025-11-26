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

export default function CostOfGoodsSoldSetup(props) {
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

  const defaultCostOfGoodsSold = {
    id: "0",
    name: "",
    mainCategoryId: "0",
    categoryType: "main",
    appearOnStatement: true,
    defaultClass: "",
    defaultAccount: "",
    defaultTaxes: [true, false],
  };
  const [currentCostOfGoodsSold, setCurrentCostOfGoodsSold] = useState(
    defaultCostOfGoodsSold
  );
  const [currentMainIndex, setCurrentMainIndex] = useState(0);
  const [collapsedItems, setCollapsedItems] = useState([]);
  const taxCollection = ["GST/HST", "PST"];
  const appearOptions = ["Yes", "No"];

  var changedCostOfGoodsName = "";

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      /*  const newSelecteds = setupData.costOfGoodsCategories.subCategories.map(
        (n) => {
          return n;
        }
      ); */
      let newSelecteds = [];
      for (var i = 0; i < setupData.costOfGoodsCategories.length; i++) {
        let mainCategory = setupData.costOfGoodsCategories[i];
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

  const handleRowCheck = (event, costOfGoodsSold) => {
    const selectedIndex = selectedRecords.indexOf(costOfGoodsSold);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRecords, costOfGoodsSold);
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

  const addCostOfGoodsSold = (event) => {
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

    setCurrentCostOfGoodsSold(newCat);
    setDialogType("new main");
    setDialogOpen(true);
  };

  const addSubCostOfGoodsSold = (event, mainIndex, mainCat) => {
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

    setCurrentCostOfGoodsSold(newCat);
    setDialogType("new sub");
    setCurrentMainIndex(mainIndex);
    setDialogOpen(true);
  };

  const editCostOfGoodsSold = (costOfGoodsSold) => {
    var ac = { ...costOfGoodsSold };
    setCurrentCostOfGoodsSold(ac);
    setDialogType("edit");
    setDialogOpen(true);
  };

  const handleCostOfGoodsSoldNameChange = (event) => {
    setCurrentCostOfGoodsSold({
      ...currentCostOfGoodsSold,
      name: event.target.value,
    });
  };

  const handleAppearChange = (event) => {
    let costOfGoodsSoldStr = JSON.stringify(currentCostOfGoodsSold);
    let costOfGoodsSold = JSON.parse(costOfGoodsSoldStr);

    costOfGoodsSold.appearOnStatement =
      event.target.value === "Yes" ? true : false;
    setCurrentCostOfGoodsSold(costOfGoodsSold);
  };

  const handleOpeningBalanceChange = (event) => {
    updateOpeningBalance(event.target.value);
  };

  const updateOpeningBalance = (value) => {
    let costOfGoodsSoldStr = JSON.stringify(currentCostOfGoodsSold);
    let costOfGoodsSold = JSON.parse(costOfGoodsSoldStr);
    costOfGoodsSold.openingBalance = parseFloat(value);

    setCurrentCostOfGoodsSold(costOfGoodsSold);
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

  const handleAccountChange = (event) => {
    let costOfGoodsSoldStr = JSON.stringify(currentCostOfGoodsSold);
    let costOfGoodsSold = JSON.parse(costOfGoodsSoldStr);
    costOfGoodsSold.defaultAccount = event.target.value;
    setCurrentCostOfGoodsSold(costOfGoodsSold);
  };

  const handleClassChange = (event) => {
    let costOfGoodsSoldStr = JSON.stringify(currentCostOfGoodsSold);
    let costOfGoodsSold = JSON.parse(costOfGoodsSoldStr);
    costOfGoodsSold.defaultClass = event.target.value;
    setCurrentCostOfGoodsSold(costOfGoodsSold);
  };

  const handleTaxChange = (event) => {
    let selected = event.target.checked;
    let index = parseInt(event.target.id);
    let costOfGoodsSoldStr = JSON.stringify(currentCostOfGoodsSold);
    let costOfGoodsSold = JSON.parse(costOfGoodsSoldStr);
    costOfGoodsSold.defaultTaxes[index] = selected;
    setCurrentCostOfGoodsSold(costOfGoodsSold);
  };

  const recordsHaveCostOfIncome = () => {
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      for (var j = 0; j < record.subRecords.length; j++) {
        const subRecord = record.subRecords[j];
        for (var k = 0; k < selectedRecords.length; k++) {
          const costOfGoodsSold = selectedRecords[k];
          if (subRecord.transactionType === "Cost of Goods Sold") {
            if (subRecord.category === costOfGoodsSold.name) {
              return true;
            }
            if (costOfGoodsSold.categoryType === "main") {
              const matchedCostOfGoodsSold = costOfGoodsSold.subCategories.find(
                (subCostOfGoodsSold) =>
                  subCostOfGoodsSold.name === subRecord.category
              );
              if (matchedCostOfGoodsSold) {
                return true;
              }
            }
          }
        }
      }
    }
    return false;
  };

  const handleDeleteCostsOfGoodsSold = () => {
    if (recordsHaveCostOfIncome()) {
      const str1 =
        "Cannot delete these Costs of Goods Sold. May contain associated records.";
      const str2 =
        "Cannot delete this Cost of Goods Sold. May contain associated records";
      basicAlert(selectedRecords.length > 1 ? str1 : str2);
    } else {
      let mainHasSubCategories = false;
      for (var i = 0; i < selectedRecords.length; i++) {
        const costOfGoodsSold = selectedRecords[i];
        if (costOfGoodsSold.categoryType === "main") {
          if (costOfGoodsSold.subCategories.length > 0) {
            mainHasSubCategories = true;
          }
        }
      }
      const confirmMessage = mainHasSubCategories
        ? "You are going to delete CostsOfGoodsSold that has Sub Categories. Those will also be deleted. Are you sure?"
        : "Are you sure you are going to delete " +
          (selectedRecords.length > 1
            ? " these " + selectedRecords.length + " CostsOfGoodsSold"
            : "this CostOfGoodsSold");
      const finalMessage =
        selectedRecords.length > 1
          ? selectedRecords.length + " CostsOfGoodsSold have been deleted"
          : " CostOfGoodsSold has been deleted";
      warningWithConfirmMessage(
        confirmMessage,
        finalMessage,
        deleteCostOfGoodsSold
      );
    }
  };

  const deleteCostOfGoodsSold = () => {
    let setup = cloneObject(setupData);
    let costOfGoodsCategories = [];
    for (var i = 0; i < setup.costOfGoodsCategories.length; i++) {
      const mainCostOfGoodsSold = setup.costOfGoodsCategories[i];
      let newCostOfGoodsSold = cloneObject(mainCostOfGoodsSold);
      const costOfGoodsSoldIndex = selectedRecords.findIndex(
        (selectedCostOfGoodsSold) =>
          selectedCostOfGoodsSold.id === mainCostOfGoodsSold.id
      );
      if (costOfGoodsSoldIndex === -1) {
        newCostOfGoodsSold.subCategories = [];
        for (var j = 0; j < mainCostOfGoodsSold.subCategories.length; j++) {
          const subCategory = mainCostOfGoodsSold.subCategories[j];
          const subCategoryIndex = selectedRecords.findIndex(
            (selectedCostOfGoodsSold) =>
              selectedCostOfGoodsSold.id === subCategory.id
          );

          if (subCategoryIndex === -1) {
            newCostOfGoodsSold.subCategories.push(subCategory);
          }
        }
        costOfGoodsCategories.push(newCostOfGoodsSold);
      }
    }
    setup.costOfGoodsCategories = costOfGoodsCategories;
    saveSetupData(setup, costDeleted);
  };

  const costDeleted = () => {
    setSelectedRecords([]);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setValidationActivated(false);
  };

  const checkDuplicateCostOfGoods = () => {
    if (
      dialogType === "edit" &&
      (changedCostOfGoodsName === currentCostOfGoodsSold.name ||
        changedCostOfGoodsName === "")
    ) {
      return false;
    } else {
      for (var i = 0; i < setupData.costOfGoodsCategories.length; i++) {
        const costOfGoodsSold = setupData.costOfGoodsCategories[i];
        if (costOfGoodsSold.name === currentCostOfGoodsSold.name) {
          return true;
        }
        for (var j = 0; j < costOfGoodsSold.subCategories.length; j++) {
          const subCostOfGoodsSold = costOfGoodsSold.subCategories[j];
          if (subCostOfGoodsSold.name === currentCostOfGoodsSold.name) {
            return true;
          }
        }
      }
      return false;
    }
  };

  const handleSaveCostOfGoodsSold = () => {
    setValidationActivated(true);
    if (validateCostOfGoodsSold()) {
      var setup = cloneObject(setupData);
      if (dialogType === "edit") {
        let targetCostOfGoodsSold;
        let mainCategoryIndex;
        let subCategoryIndex;
        if (currentCostOfGoodsSold.categoryType === "main") {
          targetCostOfGoodsSold = setup.costOfGoodsCategories.find(
            (costOfGoodsSold) =>
              costOfGoodsSold.id === currentCostOfGoodsSold.id
          );
          changedCostOfGoodsName = targetCostOfGoodsSold.name;
          mainCategoryIndex = setup.costOfGoodsCategories.findIndex(
            (costOfGoodsSold) => costOfGoodsSold === targetCostOfGoodsSold
          );
          setup.costOfGoodsCategories[mainCategoryIndex] = cloneObject(
            currentCostOfGoodsSold
          );
        } else {
          let mainCostOfGoodsSold = setup.costOfGoodsCategories.find(
            (costOfGoodsSold) =>
              costOfGoodsSold.id === currentCostOfGoodsSold.mainCategoryId
          );
          mainCategoryIndex = setup.costOfGoodsCategories.findIndex(
            (costOfGoodsSold) => costOfGoodsSold === mainCostOfGoodsSold
          );
          targetCostOfGoodsSold = mainCostOfGoodsSold.subCategories.find(
            (costOfGoodsSold) =>
              costOfGoodsSold.id === currentCostOfGoodsSold.id
          );
          subCategoryIndex = setup.costOfGoodsCategories[
            mainCategoryIndex
          ].subCategories.findIndex(
            (costOfGoodsSold) => costOfGoodsSold === targetCostOfGoodsSold
          );
          changedCostOfGoodsName =
            setup.costOfGoodsCategories[mainCategoryIndex].subCategories[
              subCategoryIndex
            ].name;
          setup.costOfGoodsCategories[mainCategoryIndex].subCategories[
            subCategoryIndex
          ] = cloneObject(currentCostOfGoodsSold);
        }
      } else {
        var newCostOfGoodsSold = {
          id: new Date().getTime(),
          name: currentCostOfGoodsSold.name,
          categoryType: currentCostOfGoodsSold.categoryType,
          appearOnStatement: currentCostOfGoodsSold.appearOnStatement,
          defaultClass: currentCostOfGoodsSold.defaultClass,
          defaultAccount: currentCostOfGoodsSold.defaultAccount,
          defaultTaxes: currentCostOfGoodsSold.defaultTaxes,
          openingBalance: currentCostOfGoodsSold.openingBalance,
        };
        if (dialogType === "new main") {
          newCostOfGoodsSold.collapsed = false;
          newCostOfGoodsSold.subCategories = [];
          setup.costOfGoodsCategories.push(newCostOfGoodsSold);
        } else {
          newCostOfGoodsSold.mainCategoryId =
            currentCostOfGoodsSold.mainCategoryId;
          setup.costOfGoodsCategories[currentMainIndex].subCategories.push(
            newCostOfGoodsSold
          );
        }
      }
      if (checkDuplicateCostOfGoods()) {
        openSnackbar("Category already exists", "error");
      } else {
        saveSetupData(
          setup,
          dialogType === "edit" ? handleCostOfGoodsUpdates : handleDialogClose
        );
      }
    } else {
      openSnackbar("Missing CostOfGoodsSold Entries", "error");
    }
  };

  const handleCostOfGoodsUpdates = () => {
    let newRecords = [];
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      let searchFlag = false;
      for (var j = 0; j < record.subRecords.length; j++) {
        let subRecord = record.subRecords[j];
        if (subRecord.transactionType === "Cost of Goods Sold") {
          if (subRecord.category === changedCostOfGoodsName) {
            searchFlag = true;
            record.subRecords[j].category = currentCostOfGoodsSold.name;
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
        toolTip: "Add CostOfGoodsSold",
        fun: () => addCostOfGoodsSold(),
        show: true,
      },
      {
        color: "primary",
        icon: Edit,
        toolTip: "Edit",
        fun: () => editCostOfGoodsSold(selectedRecords[0]),
        show: selectedRecords.length === 1 ? true : false,
      },
      {
        color: "inherit",
        icon: Delete,
        toolTip: "Delete",
        fun: () => handleDeleteCostsOfGoodsSold(),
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

  const handleMainCategoryExpand = (costId) => {
    /* let setupJSON = JSON.stringify(setupData);
    let setup = JSON.parse(setupJSON);
    setup.costOfGoodsCategories[index].collapsed = !setup
      .costOfGoodsCategories[index].collapsed;
    setSetupData(setup); */
    let _collapsedItems = [...collapsedItems];
    let collapsedItem = collapsedItems.find((item) => item === costId);
    if (collapsedItem) {
      _collapsedItems = _collapsedItems.filter((item) => item !== costId);
    } else {
      _collapsedItems.push(costId);
    }
    setCollapsedItems(_collapsedItems);
  };

  const getRow = (costOfGoodsSold, main, isItemSelected, mainIndex) => {
    return (
      <TableRow
        hover
        key={costOfGoodsSold.id}
        onDoubleClick={(event) => editCostOfGoodsSold(costOfGoodsSold)}
        selected={isItemSelected}
      >
        <TableCell className={classes.tableCell}>
          <Checkbox
            checked={isItemSelected}
            onChange={(event) => handleRowCheck(event, costOfGoodsSold)}
            size="small"
          />
        </TableCell>
        <TableCell
          className={
            main ? classes.tableCellMainTitle : classes.tableCellSubTitle
          }
        >
          <div style={{ width: "100%", height: "100%", position: "relative" }}>
            {costOfGoodsSold.name}

            {main && costOfGoodsSold.subCategories.length > 0 && (
              <IconButton
                disableRipple
                style={{
                  backgroundColor: "transparent",
                  padding: 0,
                  right: "30px",
                  position: "absolute",
                }}
                onClick={() => handleMainCategoryExpand(costOfGoodsSold.id)}
              >
                {collapsedItems.find((item) => item === costOfGoodsSold.id) ? (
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
                  onClick={(event) =>
                    addSubCostOfGoodsSold(event, mainIndex, costOfGoodsSold)
                  }
                >
                  <PlaylistAddIcon color="primary" />
                </IconButton>
              </Tooltip>
            )}
          </div>
        </TableCell>
        <TableCell className={classes.tableCell} align="center">
          {costOfGoodsSold.appearOnStatement ? "Yes" : "No"}
        </TableCell>
        <TableCell className={classes.tableCell} align="left">
          {costOfGoodsSold.defaultAccount}
        </TableCell>
        <TableCell className={classes.tableCell} align="left">
          {costOfGoodsSold.defaultClass}
        </TableCell>
        {(config.taxType === "1 Tax" || config.taxType === "2 Tax") && (
          <TableCell className={classes.tableCell} align="left">
            {getDefaultTaxes(costOfGoodsSold.defaultTaxes)}
          </TableCell>
        )}
        <TableCell className={classes.tableCell} align="right">
          {costOfGoodsSold.openingBalance}
        </TableCell>
      </TableRow>
    );
  };

  const getMainCategoriesRows = (mainCategory, mainIndex) => {
    return (
      <React.Fragment key={mainCategory.id}>
        {getRow(mainCategory, true, isSelected(mainCategory.id), mainIndex)}
        {mainCategory.subCategories.map((costOfGoodsSold, key) => {
          const isItemSelected = isSelected(costOfGoodsSold.id);
          return (
            !collapsedItems.find((item) => item === mainCategory.id) &&
            getRow(costOfGoodsSold, false, isItemSelected, mainIndex)
          );
        })}
      </React.Fragment>
    );
  };

  const validateCostOfGoodsSold = () => {
    let valid = true;
    if (
      currentCostOfGoodsSold.defaultClass === "" ||
      currentCostOfGoodsSold.defaultClass === "Select"
    ) {
      valid = false;
    } else if (
      currentCostOfGoodsSold.defaultAccount === "" ||
      currentCostOfGoodsSold.defaultAccount === "Select"
    ) {
      valid = false;
    } else if (currentCostOfGoodsSold.name === "") {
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
              <Typography>Cost-Of-Goods-Sold Categories</Typography>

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
                        Cost-Of-Goods-Sold Name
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
                    {setupData.costOfGoodsCategories.map(
                      (mainCategory, index) => {
                        return getMainCategoriesRows(mainCategory, index);
                      }
                    )}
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
                  onClick={addCostOfGoodsSold}
                >
                  Add New Cost-Of-Goods-Sold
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
            {currentCostOfGoodsSold.categoryType === "sub" && " Sub"}{" "}
            Cost-Of-Goods-Sold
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
                  currentCostOfGoodsSold.appearOnStatement ? "Yes" : "No",
                  handleAppearChange,
                  true
                )}
              </Grid>

              <Grid item>
                <TextField
                  error={
                    validationActivated && currentCostOfGoodsSold.name === ""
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
                  label="CostOfGoodsSold Name"
                  margin="dense"
                  fullWidth
                  value={currentCostOfGoodsSold.name}
                  onChange={handleCostOfGoodsSoldNameChange}
                />
              </Grid>
              <Grid item>
                {getDropdownMenu(
                  setupData.accountCollection,
                  "Default Account",
                  "100%",
                  currentCostOfGoodsSold.defaultAccount,
                  handleAccountChange,
                  true
                )}
              </Grid>
              <Grid item>
                {getDropdownMenu(
                  setupData.classCollection,
                  "Default Class",
                  "100%",
                  currentCostOfGoodsSold.defaultClass,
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
                                checked={
                                  currentCostOfGoodsSold.defaultTaxes[index]
                                }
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
                  value={currentCostOfGoodsSold.openingBalance}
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
                  onClick={handleSaveCostOfGoodsSold}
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
