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
    headCells,
    fieldsCheck,
    records,
  } = props;

  const dispatch = useDispatch();
  const activeFileEditable = useSelector((state) => state.activeFileEditable);
  const [openCollapse, setopenCollapse] = useState(true);
  const [selectAllTooltip, setSelectAllTooltip] = useState("Select All");
  const [expandAllTooltip, setExpandAllTooltip] = useState("Expand All");

  const handleCollapseChange = (event) => {
    setopenCollapse(!openCollapse);
    dispatch(updateCollapse(records, !openCollapse));
  };

  const createSortHandler = (property) => (event) => {
    setopenCollapse(false);
    dispatch(updateCollapse(records, false));
    onRequestSort(event, property);
  };

  const getFieldIndex = (id) => {
    let targetId = 0;
    fieldsCheck.map((field, index) => {
      if (id === field.id) {
        targetId = index;
      }
      return 0;
    });
    return targetId;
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
  }, [numSelected, records, fieldsCheck]);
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
            fieldsCheck[getFieldIndex(headCell.id)]["enabled"] && (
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
