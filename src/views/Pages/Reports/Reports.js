import React, { useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemText from "@material-ui/core/ListItemText";
import Divider from "@material-ui/core/Divider";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import { lighten } from "@material-ui/core/styles";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import IconButton from "@material-ui/core/IconButton";
import ReactPlayer from "react-player/youtube";

//// style sheets
import styles from "assets/jss/proledger/views/reportStyle.js";

/// store
import { useSelector, useDispatch } from "react-redux";
import { updateSetup, updateTempFilters, showAdminAlert } from "store/actions";

//// processor
import {
  filterRecords,
  filterSubRecords,
  mergeCategories,
  cloneObject,
} from "processor/dataProcessor";

//// Report components
import OverallSummary from "./OverallSummary";
import BusinessOnlySummary from "./BusinessOnlySummary";
import TaxSummary from "./TaxSummary";
import AccountsSummary from "./AccountsSummary";
import ReconciliationSummary from "./ReconciliationSummary";
import FiltersToolbar from "views/Components/filters/FiltersToolbar";
import NewRecord from "views/Components/Records/NewRecord";

//// icons
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";
import CloseIcon from "@material-ui/icons/Close";

const useStyles = makeStyles(styles);

export default function Reports(props) {
  const dispatch = useDispatch();

  const setupData = useSelector((state) => state.setupDataReducer);
  const tempFilters = useSelector((state) => state.tempFilters);
  const allRecords = useSelector((state) => state.ledgerFileReducer);
  const allFiles = useSelector((state) => state.metaFiles);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  //const isFilesLoading = useSelector((state) => state.isFilesLoading);
  const userConfig = useSelector((state) => state.userConfig);
  const filterIndex = useSelector((state) => state.filterIndex);

  const [expenseSummaryItems, setExpenseSummaryItems] = useState({
    overall: [],
    businessOnly: [],
  });
  const [
    costOfGoodsSoldSummaryItems,
    setCostOfGoodsSoldSummaryItems,
  ] = useState({
    overall: [],
    businessOnly: [],
  });
  const [incomeSummaryItems, setIncomeSummaryItems] = useState({
    overall: [],
    businessOnly: [],
  });
  const [accountSummaryItems, setAccountSummaryItems] = useState([]);
  const [reconciliationSummary, setReconciliationSummary] = useState({
    totalAmount: 3100,
    totalEntries: 6,
  });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [newRecordOpen, setNewRecordOpen] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(true);
  const [validationActivated, setValidationActivated] = useState(false);
  const [activeRecord, setActiveRecord] = useState(null);
  const [inputRef, setInputRef] = useState(null);
  const [actionToPdf, setActionToPdf] = useState(false);
  const [initPdfName, setInitPdfName] = useState("");
  const [recordType, setRecordType] = useState("general");
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);

  const classes = useStyles();
  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));
  const listItems = [
    "Overall",
    "Business Only",
    "Tax",
    "Accounts",
    "Reconciliation",
  ];

  /* const cloneObject = (object) => {
    let jObject = JSON.stringify(object);
    let newObject = JSON.parse(jObject);
    return newObject;
  }; */

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  const mergeTransactionItems = (setupTransactionItems) => {
    let merged = [];
    for (var i = 0; i < setupTransactionItems.length; i++) {
      merged.push(setupTransactionItems[i]);
      for (var j = 0; j < setupTransactionItems[i].subCategories.length; j++) {
        merged.push(setupTransactionItems[i].subCategories[j]);
      }
    }
    return merged;
  };

  const getReconciliationSummary = (records) => {
    let recSummary = { totalAmount: 0, totalEntries: 0 };
    for (var j = 0; j < records.length; j++) {
      const record = records[j];
      if (record.rec !== "Done") {
        for (var k = 0; k < record.subRecords.length; k++) {
          const subRecord = record.subRecords[k];
          recSummary.totalAmount = recSummary.totalAmount + subRecord.total;
          recSummary.totalEntries = recSummary.totalEntries + 1;
        }
      }
    }
    return recSummary;
  };

  const getAccountSummary = (records) => {
    let summaryItems = [];
    for (var i = 0; i < setupData.accountCollection.length; i++) {
      const account = { ...setupData.accountCollection[i] };
      account.spent = 0;
      account.received = 0;
      account.in = 0;
      account.out = 0;
      account.receivable = 0;
      account.payable = 0;
      summaryItems.push(account);
    }
    for (var j = 0; j < records.length; j++) {
      const record = records[j];
      /* let accountItem = summaryItems.find(
        (summaryItem) => summaryItem.name === record.account
      ); */
      for (var k = 0; k < record.subRecords.length; k++) {
        const subRecord = record.subRecords[k];
        let accountItem = summaryItems.find(
          (summaryItem) => summaryItem.name === subRecord.account
        );
        if (accountItem) {
          if (
            subRecord.transactionType === "Expense" ||
            subRecord.transactionType === "Cost of Goods Sold"
          ) {
            if (accountItem.name === "Payable") {
              accountItem.payable = accountItem.payable + subRecord.total;
            } else {
              accountItem.spent = accountItem.spent + subRecord.total;
            }
          } else if (subRecord.transactionType === "Income") {
            if (accountItem.name === "Receivable") {
              accountItem.receivable = accountItem.receivable + subRecord.total;
            } else {
              accountItem.received = accountItem.received + subRecord.total;
            }
          } else if (subRecord.transactionType === "Transfer") {
            if (subRecord.category === "Transfer Out(-)") {
              accountItem.out = accountItem.out + subRecord.total;
            } else if (subRecord.category === "Transfer In(+)") {
              accountItem.in = accountItem.in + subRecord.total;
            }
          }
        }
      }
    }

    return summaryItems;
  };

  const calculateSummaryItem = (summaryItem, subRecord, transactionItem) => {
    let netTax1 = subRecord.taxes[0].value + subRecord.taxes[0].adjustment;
    let netTax2 = subRecord.taxes[1].value + subRecord.taxes[1].adjustment;
    if (summaryItem) {
      summaryItem.total = summaryItem.total + subRecord.total;
      if (subRecord.class === "Personal") {
        summaryItem.personalTotal = summaryItem.personalTotal + subRecord.total;
      } else if (subRecord.class === "Split") {
        /* summaryItem.tax1Total =
          (summaryItem.tax1Total * transactionItem.splitFigures.business) /
            100 +
          netTax1; */
        /* summaryItem.tax2Total =
          (summaryItem.tax2Total * transactionItem.splitFigures.business) /
            100 +
          netTax2;
        summaryItem.businessTotal =
          summaryItem.businessTotal +
          ((subRecord.total - (netTax1 + netTax2)) *
            transactionItem.splitFigures.business) /
            100; */
        summaryItem.tax1Total =
          (netTax1 * transactionItem.splitFigures.business) / 100 +
          summaryItem.tax1Total;
        summaryItem.tax2Total =
          (netTax2 * transactionItem.splitFigures.business) / 100 +
          summaryItem.tax2Total;
        summaryItem.businessTotal =
          summaryItem.businessTotal +
          ((subRecord.total - (netTax1 + netTax2)) *
            transactionItem.splitFigures.business) /
            100;
        summaryItem.personalTotal =
          summaryItem.personalTotal +
          (subRecord.total * transactionItem.splitFigures.personal) / 100;
      } else {
        summaryItem.tax1Total = summaryItem.tax1Total + netTax1;
        summaryItem.tax2Total = summaryItem.tax2Total + netTax2;
        summaryItem.businessTotal =
          summaryItem.businessTotal + subRecord.total - (netTax1 + netTax2);
      }
    } else {
      if (subRecord.class === "Personal") {
        summaryItem = {
          id: transactionItem.id,
          name: subRecord.category,
          categoryType: transactionItem.categoryType,
          mainCategoryId: transactionItem.mainCategoryId
            ? transactionItem.mainCategoryId
            : null,
          total: subRecord.total,
          tax1Total: 0,
          tax2Total: 0,
          businessTotal: 0,
          personalTotal: subRecord.total,
          subCategories: [],
        };
      } else if (subRecord.class === "Split") {
        summaryItem = {
          id: transactionItem.id,
          name: subRecord.category,
          categoryType: transactionItem.categoryType,
          mainCategoryId: transactionItem.mainCategoryId
            ? transactionItem.mainCategoryId
            : null,
          total: subRecord.total,
          tax1Total: (netTax1 * transactionItem.splitFigures.business) / 100,
          tax2Total: (netTax2 * transactionItem.splitFigures.business) / 100,
          businessTotal:
            ((subRecord.total - (netTax1 + netTax2)) *
              transactionItem.splitFigures.business) /
            100,
          personalTotal:
            (subRecord.total * transactionItem.splitFigures.personal) / 100,

          subCategories: [],
        };
      } else {
        summaryItem = {
          id: transactionItem.id,
          name: subRecord.category,
          categoryType: transactionItem.categoryType,
          mainCategoryId: transactionItem.mainCategoryId
            ? transactionItem.mainCategoryId
            : null,
          total: subRecord.total,
          tax1Total: netTax1,
          tax2Total: netTax2,
          businessTotal: subRecord.total - (netTax1 + netTax2),
          personalTotal: 0,
          subCategories: [],
        };
      }
    }
    return summaryItem;
  };

  const getSummaryItems = (setupTransactionItems, transactionType, records) => {
    let overallSummaryItems = [];
    let businessOnlySummaryItems = [];
    if (transactionType === "Expense") {
    }
    let transactionItems = mergeTransactionItems(setupTransactionItems);
    for (var i = 0; i < transactionItems.length; i++) {
      let transactionItem = transactionItems[i];
      for (var j = 0; j < records.length; j++) {
        let record = records[j];
        /* if (
          !(record.account === "Receivable" || record.account === "Payable")
        ) { */
        for (var k = 0; k < record.subRecords.length; k++) {
          let subRecord = record.subRecords[k];
          if (
            !(
              subRecord.account === "Receivable" ||
              subRecord.account === "Payable"
            )
          ) {
            if (subRecord.transactionType === transactionType) {
              if (transactionItem.name === subRecord.category) {
                let overallSummaryItem = overallSummaryItems.find(
                  (item1, index) => {
                    return item1.name === subRecord.category;
                  }
                );
                let businessOnlySummaryItem = businessOnlySummaryItems.find(
                  (item2, index) => {
                    return item2.name === subRecord.category;
                  }
                );

                ////// overall
                if (overallSummaryItem) {
                  overallSummaryItem = calculateSummaryItem(
                    overallSummaryItem,
                    subRecord,
                    transactionItem
                  );
                } else {
                  overallSummaryItems.push(
                    calculateSummaryItem(
                      overallSummaryItem,
                      subRecord,
                      transactionItem
                    )
                  );
                }

                ////// business only
                if (businessOnlySummaryItem) {
                  businessOnlySummaryItem = calculateSummaryItem(
                    businessOnlySummaryItem,
                    subRecord,
                    transactionItem
                  );
                } else {
                  if (transactionItem.appearOnStatement) {
                    businessOnlySummaryItems.push(
                      calculateSummaryItem(
                        businessOnlySummaryItem,
                        subRecord,
                        transactionItem
                      )
                    );
                  }
                }
              }
            }
          }
        }
      }
    }
    let _overallSummaryItems = normalizeSummaryItems(
      overallSummaryItems,
      setupTransactionItems
    );
    let _businessOnlySummaryItems = normalizeSummaryItems(
      businessOnlySummaryItems,
      setupTransactionItems
    );

    return {
      overall: _overallSummaryItems,
      businessOnly: _businessOnlySummaryItems,
    };
  };

  const normalizeSummaryItems = (summaryItems, setupTransactionItems) => {
    let nSummaryItems = [];
    for (let i = 0; i < summaryItems.length; i++) {
      const summaryItem = summaryItems[i];
      if (summaryItem.categoryType === "main") {
        nSummaryItems.push({ ...summaryItem });
      } else {
        let mainCat = getMainCategory(nSummaryItems, summaryItem);
        if (mainCat === null) {
          let transactionItem = setupTransactionItems.find((item, index) => {
            return item.id === summaryItem.mainCategoryId;
          });
          mainCat = {
            id: transactionItem.id,
            name: transactionItem.name,
            categoryType: transactionItem.categoryType,
            mainCategoryId: null,
            total: 0,
            tax1Total: 0,
            tax2Total: 0,
            businessTotal: 0,
            personalTotal: 0,
            subCategories: [],
          };
          nSummaryItems.push(mainCat);
        }
        mainCat.subCategories.push({ ...summaryItem });
      }
    }
    return nSummaryItems;
  };

  const getMainCategory = (summaryItems, summaryItem) => {
    for (let i = 0; i < summaryItems.length; i++) {
      if (summaryItems[i].id === summaryItem.mainCategoryId) {
        return summaryItems[i];
      }
    }
    return null;
  };

  const calculateReports = () => {
    let filteredRecords = filterRecords(
      allRecords,
      setupData.fileFilters[filterIndex].filters,
      setupData
    );
    for (var i = 0; i < filteredRecords.length; i++) {
      filteredRecords[i].subRecords = filterSubRecords(
        filteredRecords[i].subRecords,
        setupData.fileFilters[filterIndex].filters
      );
    }

    let expenses = getSummaryItems(
      setupData.expenseCategories,
      "Expense",
      filteredRecords
    );
    let costOfGoodsSold = getSummaryItems(
      setupData.costOfGoodsCategories,
      "Cost of Goods Sold",
      filteredRecords
    );
    let incomes = getSummaryItems(
      setupData.incomeCategories,
      "Income",
      filteredRecords
    );
    setExpenseSummaryItems(expenses);
    setCostOfGoodsSoldSummaryItems(costOfGoodsSold);
    setIncomeSummaryItems(incomes);

    let accountSummary = getAccountSummary(filteredRecords);
    setAccountSummaryItems(accountSummary);

    let recSummary = getReconciliationSummary(filteredRecords);
    setReconciliationSummary(recSummary);
  };

  const handleListItemClick = (event, index) => {
    setSelectedIndex(index);
  };

  const handleListItemChanged = (event) => {
    setSelectedIndex(listItems.indexOf(event.target.value));
  };

  const getMainCatTotal = (mainCat) => {
    let total = mainCat.total;
    let business = mainCat.businessTotal;
    let personal = mainCat.personalTotal;
    let tax1 = mainCat.tax1Total;
    let tax2 = mainCat.tax2Total;
    for (let i = 0; i < mainCat.subCategories.length; i++) {
      const subCat = mainCat.subCategories[i];
      total = total + subCat.total;
      business = business + subCat.businessTotal;
      personal = personal + subCat.personalTotal;
      tax1 = tax1 + subCat.tax1Total;
      tax2 = tax2 + subCat.tax2Total;
    }
    return {
      name: "Total " + mainCat.name,
      total: total,
      tax1Total: tax1,
      tax2Total: tax2,
      businessTotal: business,
      personalTotal: personal,
    };
  };

  const getAllTotal = (summaryItems, type) => {
    let total = 0;
    let business = 0;
    let personal = 0;
    let tax1 = 0;
    let tax2 = 0;
    for (var i = 0; i < summaryItems.length; i++) {
      let summaryItem = summaryItems[i];
      total = total + summaryItem.total;
      business = business + summaryItem.businessTotal;
      personal = personal + summaryItem.personalTotal;
      tax1 = tax1 + summaryItem.tax1Total;
      tax2 = tax2 + summaryItem.tax2Total;
      for (var j = 0; j < summaryItem.subCategories.length; j++) {
        let subItem = summaryItem.subCategories[j];
        total = total + subItem.total;
        business = business + subItem.businessTotal;
        personal = personal + subItem.personalTotal;
        tax1 = tax1 + subItem.tax1Total;
        tax2 = tax2 + subItem.tax2Total;
      }
    }

    let allTotal = {
      name: "Total " + type,
      total: total,
      tax1Total: tax1,
      tax2Total: tax2,
      businessTotal: business,
      personalTotal: personal,
    };

    return allTotal;
  };

  const calculateGrossIncome = (_totalIncome, _totalCostOfGoodsSold) => {
    let _grossIncome = {
      name: "Gross Profit",
      total: _totalIncome.total - _totalCostOfGoodsSold.total,
      businessTotal:
        _totalIncome.businessTotal - _totalCostOfGoodsSold.businessTotal,
      personalTotal:
        _totalIncome.personalTotal - _totalCostOfGoodsSold.personalTotal,
      tax1Total: _totalIncome.tax1Total - _totalCostOfGoodsSold.tax1Total,
      tax2Total: _totalIncome.tax2Total - _totalCostOfGoodsSold.tax2Total,
    };
    return _grossIncome;
  };

  const calculateNetIncome = (_grossIncome, _totalExpense) => {
    let netIncome = {
      name: "Net Income",
      total: _grossIncome.total - _totalExpense.total,
      businessTotal: _grossIncome.businessTotal - _totalExpense.businessTotal,
      personalTotal: _grossIncome.personalTotal - _totalExpense.personalTotal,
      tax1Total: _grossIncome.tax1Total - _totalExpense.tax1Total,
      tax2Total: _grossIncome.tax2Total - _totalExpense.tax2Total,
    };
    return netIncome;
  };

  const selectThisCategory = (value) => {
    let categories = value;
    let merged = mergeCategories(
      setupData.fileFilters[filterIndex].filters.transactionType,
      setupData
    );
    for (var i = 0; i < merged.length; i++) {
      categories.push(merged[i].name);
    }
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.categoryValue = categories;
    dispatch(updateSetup(setup));
  };

  const navigateTo = (path) => {
    props.history.push({
      pathname: path,
    });
  };

  const getListItem = (listItem, index) => {
    return (
      <React.Fragment key={index}>
        <ListItem
          button
          selected={selectedIndex === index}
          onClick={(event) => handleListItemClick(event, index)}
        >
          <ListItemText primary={listItem} />
        </ListItem>
        <Divider />
      </React.Fragment>
    );
  };

  React.useEffect(() => {
    /* if (!isFilesLoading) {
      
    } */
    let activeFile = allFiles.find((file) => (file) =>
      file.file_id === userConfig.activeFileId
    );
    if (!activeFile) {
      navigateTo("/admin/file-explorer");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFiles]);

  React.useEffect(() => {
    // calculateReports();
    try {
      calculateReports();
    } catch (err) {
      dispatch(
        showAdminAlert(
          true,
          "We are unable to load Report right now. You may have few errors in your record entries.",
          "Unable to load Report"
        )
      );
      navigateTo("/admin/records");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allRecords, setupData, setupData.fileFilters[filterIndex].filters]);
  React.useEffect(() => {
    selectThisCategory(["All"]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    let accounts = ["All"];
    for (var i = 0; i < setupData.accountCollection.length; i++) {
      accounts.push(setupData.accountCollection[i].name);
    }
    let setup = cloneObject(setupData);
    setup.fileFilters[filterIndex].filters.accountValue = accounts;
    dispatch(updateSetup(setup));

    if (tempFilters) {
      let setup = cloneObject(setupData);
      setup.fileFilters[filterIndex].filters = tempFilters;
      dispatch(updateSetup(setup));
      dispatch(updateTempFilters(null));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 60px)",
        backgroundColor: "white",
        //overflow: "hidden",
        overflowX: "hidden",
        //display: "flex",
        //flexDirection: "column",
      }}
    >
      <FiltersToolbar
        setNewRecordOpen={setNewRecordOpen}
        setIsNewRecord={setIsNewRecord}
        setValidationActivated={setValidationActivated}
        inputRef={inputRef}
        setActionToPdf={setActionToPdf}
        initPdfName={initPdfName}
        exportSource="Reports"
        setRecordType={setRecordType}
        showDashboardSelection={false}
      />
      <Divider
        light
        style={{
          marginTop: matchesXS || matchesSM || matchesMD ? "8px" : "0px",
          marginLeft: "0px",
          marginRight: "0px",
        }}
      />
      <div
        style={{
          display: matchesXS ? "inherit" : "flex",
          marginTop: matchesXS ? "20px" : "0px",
          height: matchesXS
            ? "calc(100% - 265px)"
            : matchesMD || matchesSM
            ? "calc(100% - 138px)"
            : "calc(100% - 65px)",
        }}
      >
        <div
          style={{
            display: matchesXS ? "inherit" : "none",
            width: "100%",
            height: "60px",
            paddingLeft: "10px",
            paddingRight: "10px",
            paddingTop: "10px",
            backgroundColor: lighten("#cdcdcd", 0.7),
          }}
        >
          <FormControl
            //className={classes.formControlStyle}
            style={{ width: "100%" }}
            variant="outlined"
            size="small"
          >
            <InputLabel className={classes.selectLabel}>Report View</InputLabel>
            <Select
              MenuProps={{
                className: classes.selectMenu,
              }}
              classes={{
                select: classes.select,
              }}
              value={listItems[selectedIndex]}
              onChange={handleListItemChanged}
              label="Report View"
            >
              {listItems.map((listItem, index) => {
                return (
                  <MenuItem
                    key={index}
                    classes={{
                      root: classes.selectMenuItem,
                      selected: classes.selectMenuItemSelected,
                    }}
                    value={listItem}
                  >
                    {listItem}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        </div>
        <div
          style={{
            width: matchesXS ? "100%" : "230px",
            height: "100%",
            display: matchesXS ? "none" : "flex",
            justifyContent: "space-between",
            backgroundColor: "white",
            verticalAlign: "top",
            borderRight: "1px solid rgba(224, 224, 224, 1)",
          }}
        >
          <div style={{ width: "100%" }}>
            <List component="nav" style={{ width: "100%" }}>
              {listItems.map((listItem, index) => {
                return listItem !== "Tax"
                  ? getListItem(listItem, index)
                  : config &&
                    (config.taxType === "1 Tax" || config.taxType === "2 Tax")
                  ? getListItem(listItem, index)
                  : null;
              })}
            </List>
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Button
                color="primary"
                variant="outlined"
                classes={{ root: classes.btnStyle }}
                disableElevation
                style={{ marginTop: "20px" }}
                startIcon={<PlayCircleFilledIcon />}
                onClick={() => setVideoDialogOpen(true)}
              >
                Reports Tour
              </Button>
            </div>
          </div>
        </div>
        <Paper
          elevation={0}
          //variant="outlined"
          className={classes.mainPaper}
          style={{
            width:
              matchesSM || matchesXS
                ? "calc(100vw - 0px)"
                : "calc(100vw - 310px)",
          }}
          square={true}
        >
          {selectedIndex === 0 && (
            <OverallSummary
              classes={classes}
              expenseSummaryItems={expenseSummaryItems.overall}
              costOfGoodsSoldSummaryItems={costOfGoodsSoldSummaryItems.overall}
              incomeSummaryItems={incomeSummaryItems.overall}
              getMainCatTotal={getMainCatTotal}
              getAllTotal={getAllTotal}
              calculateGrossIncome={calculateGrossIncome}
              calculateNetIncome={calculateNetIncome}
              setInputRef={setInputRef}
              actionToPdf={actionToPdf}
              setInitPdfName={setInitPdfName}
            />
          )}
          {selectedIndex === 1 && (
            <BusinessOnlySummary
              classes={classes}
              expenseSummaryItems={expenseSummaryItems.businessOnly}
              costOfGoodsSoldSummaryItems={
                costOfGoodsSoldSummaryItems.businessOnly
              }
              incomeSummaryItems={incomeSummaryItems.businessOnly}
              getMainCatTotal={getMainCatTotal}
              getAllTotal={getAllTotal}
              calculateGrossIncome={calculateGrossIncome}
              calculateNetIncome={calculateNetIncome}
              setInputRef={setInputRef}
              actionToPdf={actionToPdf}
              setInitPdfName={setInitPdfName}
            />
          )}
          {selectedIndex === 2 && (
            <TaxSummary
              classes={classes}
              expenseSummaryItems={expenseSummaryItems.businessOnly}
              costOfGoodsSoldSummaryItems={
                costOfGoodsSoldSummaryItems.businessOnly
              }
              incomeSummaryItems={incomeSummaryItems.businessOnly}
              getAllTotal={getAllTotal}
              calculateGrossIncome={calculateGrossIncome}
              setInputRef={setInputRef}
              actionToPdf={actionToPdf}
              setInitPdfName={setInitPdfName}
            ></TaxSummary>
          )}
          {selectedIndex === 3 && (
            <AccountsSummary
              classes={classes}
              accountSummaryItems={accountSummaryItems}
              setInputRef={setInputRef}
              setInitPdfName={setInitPdfName}
            ></AccountsSummary>
          )}
          {selectedIndex === 4 && (
            <ReconciliationSummary
              classes={classes}
              reconciliationSummary={reconciliationSummary}
              setInputRef={setInputRef}
              actionToPdf={actionToPdf}
              setInitPdfName={setInitPdfName}
            ></ReconciliationSummary>
          )}
        </Paper>
      </div>
      {newRecordOpen && (
        <NewRecord
          newRecordOpen={newRecordOpen}
          setNewRecordOpen={setNewRecordOpen}
          classes={classes}
          isNewRecord={isNewRecord}
          activeRecord={activeRecord}
          validationActivated={validationActivated}
          setValidationActivated={setValidationActivated}
          // /deleteSelectedRecords={deleteSelectedRecords}
          setActiveRecord={setActiveRecord}
          recordType={recordType}
          setRecordType={setRecordType}
        />
      )}
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            Setup Tour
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
              url="https://youtu.be/iy_2_GLcr00"
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
