import React from "react";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableRow from "@material-ui/core/TableRow";
import Checkbox from "@material-ui/core/Checkbox";
import IconButton from "@material-ui/core/IconButton";
import Tooltip from "@material-ui/core/Tooltip";

//// icons
import AttachmentIcon from "@material-ui/icons/Attachment";
import Edit from "@material-ui/icons/Edit";
import Delete from "@material-ui/icons/Delete";
import BookmarkIcon from "@material-ui/icons/Bookmark";
import BookmarkBorderIcon from "@material-ui/icons/BookmarkBorder";
import CircularProgress from "@material-ui/core/CircularProgress";

//// store
import { useSelector, useDispatch } from "react-redux";
import { updateRecords, updateActivityTime } from "store/actions";
import { updateRecordsOnServer } from "store/actions/api";

//// processor
import { formatDate } from "processor/dataProcessor";

export default function DealTableBody(props) {
  const {
    deals,
    deleteSelectedRecords,
    editRecord,
    selectedRecords,
    setSelectedRecords,
    setBookmarkState,
    loadingRecordId,
    setLoadingRecordId,
    promptUser,
    orderBy,
    order,
    page,
    recordsPerPage,
  } = props;
  const setupData = useSelector((state) => state.setupDataReducer);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const activeFileEditable = useSelector((state) => state.activeFileEditable);
  const records = useSelector((state) => state.ledgerFileReducer);

  const dispatch = useDispatch();

  const handleRowCheck = (event, __record) => {
    const record = records.find((_record) => _record.id === __record.id);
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

    newSelected.map((n) => {
      if (!n.bookmark) allBookmarked = false;

      return n;
    });
    if (allBookmarked) setBookmarkState(true);
    else setBookmarkState(false);
    setSelectedRecords(newSelected);
  };

  const getRoundButtons = (record) => {
    const handleSingleRowCheck = (event) => {
      setLoadingRecordId(record.id);
      const newRecord = records.find((_record) => _record.id === record.id);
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
          fun: () => handleEditRecord(record),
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

  const handleEditRecord = (deal) => {
    const record = records.find((_record) => _record.id === deal.id);
    editRecord(record);
  };

  const getRow = (deal, index, isItemSelected) => {
    return (
      <TableRow key={index} hover onDoubleClick={() => handleEditRecord(deal)}>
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
              onChange={(event) => handleRowCheck(event, deal)}
              //inputProps={{ "aria-labelledby": labelId }}
            />
            <AttachmentIcon
              style={{
                display: deal.attachments.length > 0 ? "inherit" : "none",
                marginRight: "2px",
              }}
              size="small"
              color="primary"
            />
          </div>
        </TableCell>
        <TableCell>
          {
            (deal.dealDate,
            setupData ? formatDate(deal.dealDate, setupData) : "")
          }
        </TableCell>
        <TableCell>
          {deal.dealCloseDate ? formatDate(deal.dealCloseDate, setupData) : ""}
        </TableCell>
        <TableCell>
          {deal.payoutDate ? formatDate(deal.payoutDate, setupData) : ""}
        </TableCell>
        <TableCell>{deal.propertyAddress}</TableCell>
        <TableCell align="right">
          {Math.abs(deal.total).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </TableCell>
        <TableCell align="right">
          {Math.abs(deal.deduction).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </TableCell>
        <TableCell align="right">
          {Math.abs(deal.tax1).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </TableCell>
        {config.taxType === "2 Tax" && (
          <TableCell align="right">
            {Math.abs(deal.tax2).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
        )}
        <TableCell align="right">
          {config.taxType === "1 Tax"
            ? (Math.abs(deal.net) + deal.tax2).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })
            : Math.abs(deal.net).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
        </TableCell>
        <TableCell>{deal.dealStatus}</TableCell>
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
              {getRoundButtons(deal)}
            </div>
          </TableCell>
        )}
      </TableRow>
    );
  };

  const isSelected = (id) => {
    for (let i = 0; i < selectedRecords.length; i++) {
      if (selectedRecords[i].id === id) {
        return true;
      }
    }
    return false;
  };

  const getFilteredRecords = () => {
    return stableSort(deals, getComparator(order, orderBy)).slice(
      page * recordsPerPage,
      page * recordsPerPage + recordsPerPage
    );
  };

  return (
    <TableBody>
      {getFilteredRecords().map((deal, index) => {
        const isItemSelected = isSelected(deal.id);
        return getRow(deal, index, isItemSelected);
      })}
    </TableBody>
  );
}
