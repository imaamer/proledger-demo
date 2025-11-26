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
import Chip from "@material-ui/core/Chip";
import Popover from "@material-ui/core/Popover";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";

import CardHeader from "@material-ui/core/CardHeader";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
//// icons
import AddCircleOutlineIcon from "@material-ui/icons/AddCircleOutline";
import Edit from "@material-ui/icons/Edit";
import Delete from "@material-ui/icons/Delete";
import CloseIcon from "@material-ui/icons/Close";
import CircularProgress from "@material-ui/core/CircularProgress";

//// store
import { useSelector } from "react-redux";

//// processor
import { mergeCategories, cloneObject } from "processor/dataProcessor";

export default function DescriptionSetup(props) {
  const {
    classes,
    setupData,
    saveSetupData,
    setupLoading,
    warningWithConfirmMessage,
    //basicAlert,
    openSnackbar,
    updateRelevantRecords,
  } = props;

  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const records = useSelector((state) => state.ledgerFileReducer);
  const activeFileEditable = useSelector((state) => state.activeFileEditable);

  const [
    descriptionValidationActivated,
    setDescriptionValidationActivated,
  ] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState("edit");
  const [selectedRecords, setSelectedRecords] = React.useState([]);
  const [currentDescription, setCurrentDescription] = useState({ name: "" });
  const [chipAnchorEl, setChipAnchorEl] = useState(null);
  const transactionTypes = [
    "Expense",
    "Cost of Goods Sold",
    "Income",
    "Transfer",
  ];

  const [selectedCategoryTag, setSelectedCategoryTag] = useState({
    type: "Expense",
    category: "",
  });

  var changedDescriptionName = "";

  const handleTransactionTypeChange = (event) => {
    let value = event.target.value;
    setSelectedCategoryTag({ ...selectedCategoryTag, type: value });
  };

  const handleCategoryChange = (event) => {
    let value = event.target.value;
    setSelectedCategoryTag({ ...selectedCategoryTag, category: value });
    addNewTag(value);
  };

  const addNewTag = (category) => {
    let crtDescription = { ...currentDescription };
    let tags = crtDescription.categoryTags;
    const selectedTag = { ...selectedCategoryTag };
    var _date = new Date();
    tags.push({
      id: _date.getTime().toString(),
      type: selectedTag.type,
      category: category,
    });
    crtDescription.categoryTags = tags;
    setCurrentDescription(crtDescription);
    setSelectedCategoryTag({ ...selectedCategoryTag, category: "" });
    setChipAnchorEl(null);
  };

  const getCategoriesDropdown = () => {
    let merged = mergeCategories(selectedCategoryTag.type, setupData);
    return (
      <FormControl
        fullWidth
        className={classes.formControlStyle}
        variant="outlined"
        size="small"
      >
        <InputLabel className={classes.selectLabel}>* Categories</InputLabel>
        <Select
          MenuProps={{
            className: classes.selectMenu,
          }}
          classes={{
            select: classes.select,
          }}
          value={selectedCategoryTag.category}
          onChange={handleCategoryChange}
          label="* Categories"
        >
          {merged.map((item, index) => {
            return (
              <MenuItem
                key={index}
                classes={{
                  root: classes.selectMenuItem,
                  selected: classes.selectMenuItemSelected,
                }}
                style={{
                  fontWeight: item.categoryType === "main" ? "bold" : "inherit",
                  paddingLeft: item.categoryType === "sub" ? "20px" : "10px",
                }}
                value={item.name}
              >
                {item.name}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const getDropdownMenu = (items, label, width, value, onChange, important) => {
    return (
      <FormControl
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

  const closeChipMenu = () => {
    setChipAnchorEl(null);
  };

  const openChipMenu = (event) => {
    setChipAnchorEl(event.currentTarget);
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = setupData.descriptionCollection.map((n) => {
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

  const handleRowCheck = (event, description) => {
    const selectedIndex = selectedRecords.indexOf(description);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRecords, description);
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

  const addDescription = (event) => {
    var date = new Date();
    setCurrentDescription({
      id: date.getTime().toString(),
      name: "",
      categoryTags: [],
    });
    setDialogType("new");
    setDialogOpen(true);
  };

  const editDescription = (description) => {
    var ac = cloneObject(description);
    setCurrentDescription(ac);
    setDialogType("edit");
    setDialogOpen(true);
  };

  const handleDescriptionNameChange = (event) => {
    setCurrentDescription({ ...currentDescription, name: event.target.value });
  };

  /* const recordsHaveDescription = () => {
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      for (var j = 0; j < record.subRecords.length; j++) {
        const subRecord = record.subRecords[j];
        const matchedDescription = selectedRecords.find(
          (description) => description.name === subRecord.description
        );
        if (matchedDescription) {
          return true;
        }
      }
    }
    return false;
  }; */

  const handleDeleteDescription = () => {
    const confirmMessage =
      "You are going to delete " +
      (selectedRecords.length === 1
        ? "this Description"
        : "these " + selectedRecords.length + " Descriptions");
    const finalMessage =
      (selectedRecords.length === 1
        ? "Description has "
        : selectedRecords.length + "Descriptions have ") + "been deleted.";
    warningWithConfirmMessage(confirmMessage, finalMessage, deleteDescription);

    /*  if (recordsHaveDescription()) {
      const str1 =
        "Cannot delete these descriptions. May contain associated records.";
      const str2 =
        "Cannot delete this description. May contain associated records";
      basicAlert(selectedRecords.length > 1 ? str1 : str2);
    } else {
      const confirmMessage =
        "You are going to delete " +
        (selectedRecords.length === 1
          ? "this Description"
          : "these " + selectedRecords.length + " Descriptions");
      const finalMessage =
        (selectedRecords.length === 1
          ? "Description has "
          : selectedRecords.length + "Descriptions have ") + "been deleted.";
      warningWithConfirmMessage(
        confirmMessage,
        finalMessage,
        deleteDescription
      );
    } */
  };

  const deleteDescription = () => {
    var setup = cloneObject(setupData);
    let filteredDescriptions = setup.descriptionCollection.filter(
      (description) => {
        let included = false;
        for (var i = 0; i < selectedRecords.length; i++) {
          if (selectedRecords[i].id === description.id) {
            included = true;
          }
        }
        if (included) {
          return null;
        } else {
          return description;
        }
      }
    );
    setup.descriptionCollection = filteredDescriptions;
    saveSetupData(setup, descriptionDeleted);
  };

  const descriptionDeleted = () => {
    setSelectedRecords([]);
  };

  const handleDialogClose = () => {
    setDescriptionValidationActivated(false);
    setDialogOpen(false);
  };

  const checkDuplicateDescription = () => {
    if (
      changedDescriptionName === currentDescription.name ||
      changedDescriptionName === ""
    ) {
      return false;
    } else {
      for (var i = 0; i < setupData.descriptionCollection.length; i++) {
        if (
          setupData.descriptionCollection[i].name === currentDescription.name
        ) {
          return true;
        }
      }
      return false;
    }
  };

  const handleSaveDescription = () => {
    setDescriptionValidationActivated(true);
    if (currentDescription.name === "") {
      openSnackbar("Missing Description Entries", "error");
    } else {
      var setup = cloneObject(setupData);
      if (dialogType === "new") {
        var newDescription = {
          id: new Date().getTime(),
          name: currentDescription.name,
          categoryTags: currentDescription.categoryTags,
        };
        setup.descriptionCollection.unshift(newDescription);
      } else {
        var ac = setup.descriptionCollection.find((description) => {
          return description.id === currentDescription.id;
        });
        changedDescriptionName = ac.name;
        ac.name = currentDescription.name;
        ac.categoryTags = currentDescription.categoryTags;
        /* setup.expenseCategories = updateReferences(setup.expenseCategories);
        setup.costOfGoodsCategories = updateReferences(
          setup.costOfGoodsCategories
        );
        setup.incomeCategories = updateReferences(setup.incomeCategories); */
      }
      if (checkDuplicateDescription()) {
        openSnackbar("Description already exists", "error");
      } else {
        saveSetupData(
          setup,
          dialogType === "new" ? handleDialogClose : handleDescriptionUpdates
        );
      }
    }
  };

  /* const updateReferences = (categories) => {
    for (var i = 0; i < categories.length; i++) {
      if (categories[i].defaultDescription === changedDescriptionName) {
        categories[i].defaultDescription = currentDescription.name;
        for (var j = 0; j < categories[i].subCategories.length; j++) {
          if (
            categories[i].subCategories[j].defaultDescription ===
            changedDescriptionName
          ) {
            categories[i].subCategories[j].defaultDescription =
              currentDescription.name;
          }
        }
      }
    }
    return categories;
  }; */

  const handleDescriptionUpdates = () => {
    let newRecords = [];
    for (var i = 0; i < records.length; i++) {
      let record = { ...records[i] };
      let searchFlag = false;
      for (var j = 0; j < record.subRecords.length; j++) {
        if (record.subRecords[j].description === changedDescriptionName) {
          searchFlag = true;
          record.subRecords[j].description = currentDescription.name;
        }
      }
      if (searchFlag) {
        newRecords.push(record);
      }
    }
    updateRelevantRecords(newRecords);
    handleDialogClose();
  };

  const handleMouseEnterRow = (description) => {};

  const handleMouseLeaveRow = (description) => {};

  const getEditableCategoryChip = (categoryTag, index) => {
    return (
      <Chip
        key={index}
        size="small"
        onDelete={() => deleteCategoryChip(categoryTag)}
        //onClick={() => handleAttachmentClick(attachment)}
        label={categoryTag.category}
        className={classes.chipStyle}
        variant="outlined"
        color="secondary"
      ></Chip>
    );
  };

  const getCategoryChip = (categoryTag, index) => {
    return (
      <Chip
        key={index}
        size="small"
        //onDelete={() => deleteCategoryChip(categoryTag)}
        //onClick={() => handleAttachmentClick(attachment)}
        label={categoryTag.category}
        className={classes.chipStyle}
        variant="outlined"
        color="secondary"
      ></Chip>
    );
  };

  const deleteCategoryChip = (categoryTag) => {
    let description = cloneObject(currentDescription);
    let filteredTags = currentDescription.categoryTags.filter(
      (tag) => tag.id !== categoryTag.id
    );

    description.categoryTags = filteredTags;
    setCurrentDescription(description);
  };

  const getRoundButtons = () => {
    const btns = [
      {
        color: "primary",
        icon: AddCircleOutlineIcon,
        toolTip: "Add Description",
        fun: () => addDescription(),
        show: true,
      },
      {
        color: "primary",
        icon: Edit,
        toolTip: "Edit",
        fun: () => editDescription(selectedRecords[0]),
        show: selectedRecords.length === 1 ? true : false,
      },
      {
        color: "inherit",
        icon: Delete,
        toolTip: "Delete",
        fun: () => handleDeleteDescription(),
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
              <Typography>Pre-Written Descriptions</Typography>
              {!setupLoading && activeFileEditable && getRoundButtons()}{" "}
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
                        Description
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody style={{ width: "100%" }}>
                    {setupData.descriptionCollection.map((description, key) => {
                      const isItemSelected = isSelected(description.id);
                      return (
                        <TableRow
                          hover
                          key={description.id}
                          onMouseEnter={() => handleMouseEnterRow(description)}
                          onMouseLeave={() => handleMouseLeaveRow(description)}
                          onDoubleClick={(event) =>
                            editDescription(description)
                          }
                          selected={isItemSelected}
                        >
                          <TableCell>
                            <Checkbox
                              checked={isItemSelected}
                              onChange={(event) =>
                                handleRowCheck(event, description)
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell className={classes.cellText}>
                            <div
                              style={{ display: "flex", alignItems: "center" }}
                            >
                              <Typography style={{ marginRight: "10px" }}>
                                {description.name}
                              </Typography>

                              <div>
                                {description.categoryTags.map(
                                  (categoryTag, index) => {
                                    return getCategoryChip(categoryTag, index);
                                  }
                                )}
                              </div>
                            </div>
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
                  onClick={addDescription}
                >
                  Add New Description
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
            {dialogType === "edit" ? "Edit" : "Add New"} Description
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
              spacing={1}
              direction="column"
            >
              <Grid item lg={12}>
                <TextField
                  error={
                    descriptionValidationActivated &&
                    currentDescription.name === ""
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
                  label="Description Name"
                  margin="dense"
                  fullWidth
                  value={currentDescription.name}
                  onChange={handleDescriptionNameChange}
                />
              </Grid>
              <Grid item lg={12}>
                {currentDescription.categoryTags.map((categoryTag, index) => {
                  return getEditableCategoryChip(categoryTag, index);
                })}
                <Tooltip title="Add Category Tag">
                  <IconButton
                    disableRipple
                    color="secondary"
                    style={{
                      marginLeft: "5px",
                      padding: 0,
                      backgroundColor: "transparent",
                    }}
                    onClick={(event) => openChipMenu(event)}
                  >
                    <AddCircleOutlineIcon />
                  </IconButton>
                </Tooltip>
              </Grid>
            </Grid>
            <Popover
              open={Boolean(chipAnchorEl)}
              anchorEl={chipAnchorEl}
              onClose={closeChipMenu}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "center",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "center",
              }}
            >
              <Card variant="outlined" style={{ width: 300 }}>
                <CardHeader>
                  <Typography>Category Tag</Typography>
                </CardHeader>
                <CardContent>
                  <Grid container spacing={1}>
                    <Grid item xs={12}>
                      {getDropdownMenu(
                        transactionTypes,
                        "Transaction Type",
                        "100%",
                        selectedCategoryTag.type,
                        handleTransactionTypeChange,
                        false
                      )}
                    </Grid>
                    <Grid item xs={12}>
                      {getCategoriesDropdown()}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Popover>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDialogClose} color="primary">
              Cancel
            </Button>
            {activeFileEditable && (
              <div style={{ position: "relative" }}>
                <Button
                  onClick={handleSaveDescription}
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
