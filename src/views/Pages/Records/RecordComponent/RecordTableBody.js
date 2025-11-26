import React from "react";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import Checkbox from "@material-ui/core/Checkbox";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import Typography from "@material-ui/core/Typography";
import Divider from "@material-ui/core/Divider";
import IconButton from "@material-ui/core/IconButton";
import Tooltip from "@material-ui/core/Tooltip";

////icons
import Edit from "@material-ui/icons/Edit";
import Delete from "@material-ui/icons/Delete";
import BookmarkIcon from "@material-ui/icons/Bookmark";
import BookmarkBorderIcon from "@material-ui/icons/BookmarkBorder";
import KeyboardArrowDownIcon from "@material-ui/icons/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@material-ui/icons/KeyboardArrowUp";
import AttachmentIcon from "@material-ui/icons/Attachment";
import CircularProgress from "@material-ui/core/CircularProgress";
import ArrowDownwardIcon from "@material-ui/icons/ArrowDownward";
import ArrowUpwardIcon from "@material-ui/icons/ArrowUpward";

//// store
import { useSelector, useDispatch } from "react-redux";
import {
  updateRecords,
  updateCollapse,
  updateActivityTime,
} from "store/actions";
import { updateRecordsOnServer } from "store/actions/api";

//// processor
import {
  filterRecords,
  filterSubRecords,
  formatDate,
  calculateNet,
} from "processor/dataProcessor";

export default function ProTableBody(props) {
  const {
    classes,
    fieldsCheck,
    checkUniqueEntries,
    recordsPerPage,
    page,
    orderBy,
    order,
    records,
    deleteSelectedRecords,
    editRecord,
    selectedRecords,
    setSelectedRecords,
    setRecValue,
    setBookmarkState,
    promptUser,
    loadingRecordId,
    setLoadingRecordId,
  } = props;

  const setupData = useSelector((state) => state.setupDataReducer);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const activeFileEditable = useSelector((state) => state.activeFileEditable);
  const filterIndex = useSelector((state) => state.filterIndex);
  const dispatch = useDispatch();

  const recList = ["Select", "Done", "No Receipt", "Foreign $$"];

  const handleRowCheck = (event, record) => {
    var selectedIndex = -1;
    for (var i = 0; i < selectedRecords.length; i++) {
      if (selectedRecords[i].id === record.id) {
        selectedIndex = i;
      }
    }

    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRecords, record);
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
    let allBookmarked = true;
    let recIdentical = true;
    let _rec = "Select";
    if (newSelected.length > 0) {
      _rec = newSelected[0].rec;
    }

    newSelected.map((n) => {
      if (!n.bookmark) allBookmarked = false;
      if (n.rec !== _rec) recIdentical = false;
      return n;
    });
    if (allBookmarked) setBookmarkState(true);
    else setBookmarkState(false);
    if (recIdentical) setRecValue(_rec);
    else setRecValue("Select");
    setSelectedRecords(newSelected);
  };

  const isSelected = (id) => {
    for (let i = 0; i < selectedRecords.length; i++) {
      if (selectedRecords[i].id === id) {
        return true;
      }
    }
    return false;
  };

  const handleCollapseChange = (event, record) => {
    //setOpenCollapse(!openCollapse);
    dispatch(updateCollapse([record], !record.collapseIn));
  };

  const handleRecChange = (event, record) => {
    setLoadingRecordId(record.id);
    const rec = event.target.value;
    let newRecord = { ...record };
    newRecord.rec = rec;

    updateRecordsOnServer([newRecord])
      .then((response) => {
        dispatch(updateRecords([newRecord]));
        promptUser("Record Updated", "success");
        dispatch(updateActivityTime(new Date().getTime()));
        setLoadingRecordId("");
      })
      .catch((error) => {
        promptUser(error.message, "error");
        setLoadingRecordId("");
      });
  };

  const getRoundButtons = (record) => {
    const handleSingleRowCheck = (event) => {
      setLoadingRecordId(record.id);
      let newRecord = { ...record };
      newRecord.bookmark = !record.bookmark;
      updateRecordsOnServer([newRecord])
        .then((response) => {
          dispatch(updateRecords([newRecord]));
          dispatch(updateActivityTime(new Date().getTime()));
          promptUser("Record Updated", "success");
          setLoadingRecordId("");
        })
        .catch((error) => {
          promptUser(error.message, "error");
          setLoadingRecordId("");
        });

      //dispatch(updateBookmarks([record], !record.bookmark));
    };

    return loadingRecordId !== record.id ? (
      [
        {
          color: "primary",
          icon: Edit,
          toolTip: "Edit",
          fun: () => editRecord(record),
        },
        {
          color: record.bookmark ? "secondary" : "inherit",
          icon: record.bookmark ? BookmarkIcon : BookmarkBorderIcon,
          toolTip: "Bookmark",
          fun: handleSingleRowCheck,
        },
        {
          color: "inherit",
          icon: Delete,
          toolTip: "Delete",
          fun: () => deleteSelectedRecords([record], true),
        },
      ].map((prop, key) => {
        return (
          <Tooltip key={key} title={prop.toolTip}>
            <IconButton
              size="small"
              onClick={(e) => {
                prop.fun();
              }}
            >
              <prop.icon color={prop.color} fontSize="small" />
            </IconButton>
          </Tooltip>
        );
      })
    ) : (
      <CircularProgress size={24} color="primary" />
    );
  };

  function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) {
      return -1;
    }
    if (b[orderBy] > a[orderBy]) {
      return 1;
    }

    return 0;
  }

  function getComparator(order, orderBy) {
    return order === "desc"
      ? (a, b) => descendingComparator(a, b, orderBy)
      : (a, b) => -descendingComparator(a, b, orderBy);
  }

  function stableSort(array, comparator) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) return order;

      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  }

  const getMainRecordRow = (record, isItemSelected) => {
    const grossFigures = calculateNet(record);
    if (!record.tax1) {
      record.tax1 = 0;
    }
    if (!record.tax2) {
      record.tax2 = 0;
    }
    if (!record.net) {
      record.net = record.total;
    }
    return (
      <TableRow
        hover
        //onDoubleClick={(event) => handleCollapseChange(event, record)}
        onDoubleClick={() => editRecord(record)}
        role="checkbox"
        tabIndex={-1}
        key={record.id}
        selected={isItemSelected}
      >
        <TableCell style={{ width: "80px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <Checkbox
              size="small"
              checked={isItemSelected}
              onChange={(event) => handleRowCheck(event, record)}
              //inputProps={{ "aria-labelledby": labelId }}
            />
            <AttachmentIcon
              style={{
                display: record.attachments.length > 0 ? "inherit" : "none",
                marginRight: "2px",
              }}
              size="small"
              color="primary"
            />
            {record.subRecords.length !== 1 && (
              <IconButton
                size="small"
                color="primary"
                onClick={(event) => handleCollapseChange(event, record)}
                style={{ marginLeft: "0px" }}
              >
                {record.collapseIn ? (
                  <KeyboardArrowUpIcon />
                ) : (
                  <KeyboardArrowDownIcon />
                )}
              </IconButton>
            )}
          </div>
        </TableCell>
        {fieldsCheck[0]["enabled"] && (
          /* <TableCell align="left">{record.rec}</TableCell> */
          <TableCell align="left">
            {loadingRecordId === record.id ? (
              <CircularProgress
                size={24}
                color="primary"
                style={{ marginTop: "10px", marginLeft: "10px" }}
              />
            ) : (
              <FormControl className={classes.formControlStyle} size="small">
                <Select
                  disableUnderline
                  MenuProps={{
                    className: classes.selectMenu,
                  }}
                  classes={{
                    select: classes.recSelect,
                  }}
                  value={record.rec}
                  onChange={(event) => handleRecChange(event, record)}
                  input={null}
                >
                  {recList.map((recItem, index) => {
                    return (
                      <MenuItem
                        key={index}
                        classes={{
                          root: classes.selectMenuItem,
                          selected: classes.selectMenuItemSelected,
                        }}
                        value={recItem}
                      >
                        {recItem}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            )}
          </TableCell>
        )}
        {fieldsCheck[1]["enabled"] && (
          <TableCell align="left">
            <Typography noWrap classes={{ root: classes.tableCellText }}>
              {formatDate(record.date, setupData)}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[2]["enabled"] && (
          <TableCell align="left">
            <Typography noWrap classes={{ root: classes.tableCellText }}>
              {checkUniqueEntries(record, "account")
                ? record.subRecords[0].account
                : "--- Split Invoice ---"}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[3]["enabled"] && (
          <TableCell align="left">
            <Typography noWrap classes={{ root: classes.tableCellText }}>
              {checkUniqueEntries(record, "class")
                ? record.subRecords[0].class
                : "--- Split Invoice ---"}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[4]["enabled"] && (
          <TableCell align="left">
            <Typography noWrap classes={{ root: classes.tableCellText }}>
              {checkUniqueEntries(record, "category")
                ? record.subRecords[0].category
                : "--- Split Invoice ---"}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[5]["enabled"] && (
          <TableCell align="left">
            <Typography noWrap classes={{ root: classes.tableCellText }}>
              {checkUniqueEntries(record, "description")
                ? record.subRecords[0].description
                : "--- Split Invoice ---"}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[6]["enabled"] && (
          <TableCell align="right">
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              {grossFigures.grossIncomeBeforeTax > 0 ? (
                <ArrowUpwardIcon color="secondary" style={{ fontSize: 18 }} />
              ) : (
                <ArrowDownwardIcon style={{ fontSize: 18, color: "#fb8500" }} />
              )}
              <Tooltip
                arrow
                title={
                  grossFigures.grossIncomeBeforeTax > 0 ? "Income" : "Expense"
                }
              >
                <Typography noWrap classes={{ root: classes.tableCellText }}>
                  {Math.abs(grossFigures.grossIncomeBeforeTax).toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}
                  {/* {record.total.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })} */}
                </Typography>
              </Tooltip>
            </div>
          </TableCell>
        )}
        {fieldsCheck[7]["enabled"] && (
          <TableCell align="right">
            <Typography noWrap classes={{ root: classes.tableCellText }}>
              {Math.abs(grossFigures.netTax1).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[8]["enabled"] && (
          <TableCell align="right">
            <Typography noWrap classes={{ root: classes.tableCellText }}>
              {Math.abs(grossFigures.netTax2).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[9]["enabled"] && (
          <TableCell align="right">
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              {grossFigures.grossIncome > 0 ? (
                <ArrowUpwardIcon color="secondary" style={{ fontSize: 18 }} />
              ) : (
                <ArrowDownwardIcon style={{ fontSize: 18, color: "#fb8500" }} />
              )}
              <Tooltip
                arrow
                title={
                  grossFigures.grossIncomeBeforeTax > 0 ? "Income" : "Expense"
                }
                placement="bottom-end"
              >
                <Typography
                  noWrap
                  classes={{ root: classes.tableCellText }}
                  style={{
                    textAlign: "right",
                  }}
                >
                  {config.taxType === "1 Tax"
                    ? (
                        Math.abs(grossFigures.grossIncome) + record.tax2
                      ).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })
                    : Math.abs(grossFigures.grossIncome).toLocaleString(
                        undefined,
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }
                      )}
                  {/* {config.taxType === "1 Tax"
                  ? (record.net + record.tax2).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : record.net.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} */}
                </Typography>
              </Tooltip>
            </div>
          </TableCell>
        )}
        {activeFileEditable && (
          <TableCell style={{ width: "8rem" }} align="center">
            <div
              style={{
                width: "8rem",
                marginLeft: "auto",
                marginRight: "auto",
                display: "block",
              }}
            >
              {getRoundButtons(record)}
            </div>
          </TableCell>
        )}
      </TableRow>
    );
  };

  const getSubRecordRow = (subRecord, record, index) => {
    return (
      <TableRow
        onDoubleClick={() => editRecord(record)}
        hover
        role="checkbox"
        //aria-checked={isItemSelected}
        tabIndex={-1}
        key={index}
        classes={{
          root: classes.subRecordRow,
        }}
      >
        <TableCell
          style={{
            width: "80px",
          }}
        >
          <div
            style={{
              width: "80px",
              visibility: "hidden",
            }}
          ></div>
          <Divider
            variant="middle"
            classes={{
              root: classes.hDividerStyle,
            }}
            style={{
              height: "1px",
              width: "80px",
            }}
            orientation="horizontal"
          />
        </TableCell>
        {fieldsCheck[0]["enabled"] && (
          <TableCell align="left">
            <FormControl
              className={classes.formControlStyle}
              style={{
                visibility: "hidden",
              }}
              size="small"
            ></FormControl>
            <Divider
              variant="middle"
              classes={{
                root: classes.hDividerStyle,
              }}
              style={{
                height: "1px",
                marginBottom: "20px",
              }}
              orientation="horizontal"
            />
          </TableCell>
        )}
        {fieldsCheck[1]["enabled"] && (
          <TableCell align="left">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
              style={{
                visibility: "hidden",
              }}
            >
              {formatDate(record.date, setupData)}
            </Typography>
            <Divider
              variant="middle"
              classes={{
                root: classes.hDividerStyle,
              }}
              style={{
                height: "1px",
                marginBottom: "20px",
              }}
              orientation="horizontal"
            />
          </TableCell>
        )}
        {fieldsCheck[2]["enabled"] && (
          <TableCell align="left">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
            >
              {subRecord.account}
            </Typography>
            {/* <Divider
              classes={{
                root: classes.hDividerStyle,
              }}
              style={{
                height: "1px",
                marginBottom: "20px",
              }}
              orientation="horizontal"
            /> */}
          </TableCell>
        )}
        {fieldsCheck[3]["enabled"] && (
          <TableCell align="left">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
            >
              {subRecord.class}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[4]["enabled"] && (
          <TableCell align="left">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
            >
              {subRecord.category}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[5]["enabled"] && (
          <TableCell align="left">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
            >
              {subRecord.description}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[6]["enabled"] && (
          <TableCell align="right">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
            >
              {subRecord.total.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[7]["enabled"] && (
          <TableCell align="right">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
            >
              {subRecord.taxes[0].value.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[8]["enabled"] && (
          <TableCell align="right">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
            >
              {subRecord.taxes[1].value.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          </TableCell>
        )}
        {fieldsCheck[9]["enabled"] && (
          <TableCell align="right">
            <Typography
              noWrap
              classes={{
                root: classes.subRecordText,
              }}
              style={{
                textAlign: "right",
              }}
            >
              {config.taxType === "1 Tax"
                ? (subRecord.net + subRecord.taxes[1].value).toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )
                : subRecord.net.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
            </Typography>
          </TableCell>
        )}
        <TableCell style={{ width: "8rem" }} align="center">
          <div
            style={{
              width: "8rem",
              marginLeft: "auto",
              marginRight: "auto",
              display: "block",
            }}
          >
            <div
              style={{
                visibility: "hidden",
              }}
            >
              {getRoundButtons(record)}
            </div>

            <Divider
              classes={{
                root: classes.hDividerStyle,
              }}
              style={{
                height: "1px",
                width: "80px",
                marginLeft: "20px",
                marginBottom: "20px",
              }}
              orientation="horizontal"
            />
          </div>
        </TableCell>
      </TableRow>
    );
  };

  const getFilteredRecords = () => {
    let filteredRecords = stableSort(
      filterRecords(
        records,
        setupData.fileFilters[filterIndex].filters,
        setupData
      ),
      getComparator(order, orderBy)
    ).slice(page * recordsPerPage, page * recordsPerPage + recordsPerPage);
    //dispatch(updateCurrentRecords(filteredRecords));
    return filteredRecords;
  };

  return (
    <TableBody>
      {getFilteredRecords().map((record, index) => {
        const isItemSelected = isSelected(record.id);
        return (
          ((setupData.fileFilters[filterIndex].filters.showBookmarks &&
            record.bookmark) ||
            !setupData.fileFilters[filterIndex].filters.showBookmarks) && (
            <React.Fragment key={record.id}>
              {getMainRecordRow(record, isItemSelected)}
              {/* Collapse Items */}
              {record.collapseIn &&
                record.subRecords.length > 1 &&
                filterSubRecords(
                  record.subRecords,
                  setupData.fileFilters[filterIndex].filters
                ).map((subRecord, index) => {
                  return getSubRecordRow(subRecord, record, index);
                })}
            </React.Fragment>
          )
        );
      })}
    </TableBody>
  );
}
