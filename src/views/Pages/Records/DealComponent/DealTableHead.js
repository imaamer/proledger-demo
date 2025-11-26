import React, { useState } from "react";
import PropTypes from "prop-types";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import TableCell from "@material-ui/core/TableCell";
import Checkbox from "@material-ui/core/Checkbox";
import TableSortLabel from "@material-ui/core/TableSortLabel";
import IconButton from "@material-ui/core/IconButton";
import Tooltip from "@material-ui/core/Tooltip";

//// icons
import KeyboardArrowDownIcon from "@material-ui/icons/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@material-ui/icons/KeyboardArrowUp";

//// store
import { useSelector, useDispatch } from "react-redux";
import { updateCollapse } from "store/actions";

export default function RecordTableHead(props) {
  const {
    classes,
    onSelectAllClick,
    order,
    orderBy,
    numSelected,
    recordsCount,
    onRequestSort,
    records,
  } = props;

  const dispatch = useDispatch();
  const activeFileEditable = useSelector((state) => state.activeFileEditable);
  const config = useSelector((state) => state.ledgerFileConfigReducer);
  const [openCollapse, setopenCollapse] = useState(true);
  const [selectAllTooltip, setSelectAllTooltip] = useState("Select All");
  const [expandAllTooltip, setExpandAllTooltip] = useState("Expand All");

  const setupData = useSelector((state) => state.setupDataReducer);

  const headCells = [
    {
      id: "dealDate",
      numeric: false,
      disablePadding: false,
      label: "Deal Date",
    },
    {
      id: "dealCloseDate",
      numeric: false,
      disablePadding: false,
      label: "Close Date",
    },
    {
      id: "payoutDate",
      numeric: false,
      disablePadding: false,
      label: "Payout Date",
    },
    {
      id: "propertyAddress",
      numeric: false,
      disablePadding: false,
      label: "Address",
    },
    {
      id: "total",
      numeric: true,
      disablePadding: false,
      label: "Total",
    },
    {
      id: "deduction",
      numeric: true,
      disablePadding: false,
      label: "Deductions",
    },
    {
      id: "tax1",
      numeric: true,
      disablePadding: false,
      label: setupData.taxCollection[0].name,
    },
    {
      id: "tax2",
      numeric: true,
      disablePadding: false,
      label: setupData.taxCollection[1].name,
    },
    {
      id: "net",
      numeric: true,
      disablePadding: false,
      label: "Net",
    },
    {
      id: "dealStatus",
      numeric: false,
      disablePadding: false,
      label: "Status",
    },
  ];

  const handleCollapseChange = (event) => {
    setopenCollapse(!openCollapse);
    dispatch(updateCollapse(records, !openCollapse));
  };

  const createSortHandler = (property) => (event) => {
    setopenCollapse(false);
    dispatch(updateCollapse(records, false));
    onRequestSort(event, property);
  };

  const passHeadingFilter = (cellId) => {
    if (cellId === "tax2" && config.taxType !== "2 Tax") {
      return false;
    }
    return true;
  };

  React.useEffect(() => {
    /* let newArray = [...headCells];
    if (config) {
      if (config.taxType === "1 Tax") {
        newArray[7].label = "Tax";
      } else if (config.taxType === "2 Tax") {
        newArray[7].label = "Tax1";
      } else if (config.taxType === "No Tax") {
        newArray[7].id = "tax1";
      }
    }
    setHeadCells(newArray); */
    let allCollapseIn = true;
    for (var i = 0; i < records.length; i++) {
      if (!records[i].collapseIn) {
        allCollapseIn = false;
      }
    }
    setopenCollapse(allCollapseIn);
    if (allCollapseIn) {
      setExpandAllTooltip("Collapse Split Records");
    } else {
      setExpandAllTooltip("Expand Split Records");
    }

    if (numSelected === records.length) {
      setSelectAllTooltip("Deselect All");
    } else {
      setSelectAllTooltip("Select All");
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numSelected, records]);
  return (
    <TableHead>
      <TableRow>
        <TableCell>
          <Tooltip title={selectAllTooltip}>
            <Checkbox
              size="small"
              indeterminate={numSelected > 0 && numSelected < recordsCount}
              checked={recordsCount > 0 && numSelected === recordsCount}
              onChange={onSelectAllClick}
            />
          </Tooltip>
          <Tooltip title={expandAllTooltip}>
            <IconButton
              size="small"
              color="primary"
              onClick={(event) => handleCollapseChange(event)}
              style={{ marginLeft: "0px" }}
            >
              {openCollapse ? (
                <KeyboardArrowUpIcon />
              ) : (
                <KeyboardArrowDownIcon />
              )}
            </IconButton>
          </Tooltip>
        </TableCell>
        {headCells.map(
          (headCell) =>
            passHeadingFilter(headCell.id) && (
              <TableCell
                key={headCell.id}
                align={headCell.numeric ? "right" : "left"}
                padding={headCell.disablePadding ? "none" : "default"}
                sortDirection={orderBy === headCell.id ? order : false}
              >
                <TableSortLabel
                  hideSortIcon={headCell.label === "Actions" ? true : false}
                  active={
                    headCell.label === "Actions"
                      ? false
                      : orderBy === headCell.id
                  }
                  direction={orderBy === headCell.id ? order : "asc"}
                  onClick={createSortHandler(headCell.id)}
                >
                  {headCell.label}
                  {orderBy === headCell.id ? (
                    <span className={classes.visuallyHidden}>
                      {order === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </span>
                  ) : null}
                </TableSortLabel>
              </TableCell>
            )
        )}
        {activeFileEditable && <TableCell align="center">Actions</TableCell>}
      </TableRow>
    </TableHead>
  );
}

RecordTableHead.propTypes = {
  classes: PropTypes.object.isRequired,
  numSelected: PropTypes.number.isRequired,
  onRequestSort: PropTypes.func.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(["asc", "desc"]).isRequired,
  orderBy: PropTypes.string.isRequired,
  recordsCount: PropTypes.number.isRequired,
  records: PropTypes.array.isRequired,
};
