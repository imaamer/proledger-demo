import React from "react";
import TableContainer from "@material-ui/core/TableContainer";
import Table from "@material-ui/core/Table";
import PerfectScrollbar from "perfect-scrollbar";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";

//// components
import RecordTableHead from "./RecordTableHead";
import RecordTableBody from "./RecordTableBody";

//// store
import { useSelector } from "react-redux";

export default function RecordTable(props) {
  const {
    tableMaxHeight,
    classes,
    selectedRecords,
    order,
    orderBy,
    fieldsCheck,
    getFilteredRecords,
    setSelectedRecords,
    setBookmarkState,
    handleRequestSort,
    recordsPerPage,
    page,
    records,
    deleteSelectedRecords,
    editRecord,
    loadingRecordId,
    promptUser,
    setLoadingRecordId,
    setRecValue,
  } = props;
  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const setupData = useSelector((state) => state.setupDataReducer);

  const headCells = [
    {
      id: "rec",
      numeric: false,
      disablePadding: false,
      label: "Rec",
    },
    {
      id: "date",
      numeric: false,
      disablePadding: false,
      label: "Date",
    },
    {
      id: "account",
      numeric: false,
      disablePadding: false,
      label: "Account",
    },
    {
      id: "class",
      numeric: false,
      disablePadding: false,
      label: "Class",
    },
    {
      id: "category",
      numeric: false,
      disablePadding: false,
      label: "Category",
    },
    {
      id: "description",
      numeric: false,
      disablePadding: false,
      label: "Description",
    },
    {
      id: "total",
      numeric: true,
      disablePadding: false,
      label: "Total",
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
  ];

  const tableWrapperClass =
    classes.tableWrapper +
    " " +
    classes.tableWithPerfectScrollbar +
    "" +
    classes.table;

  const checkUniqueEntries = (record, property) => {
    var propertyCheck = record.subRecords[0][property];
    for (var i = 0; i < record.subRecords.length; i++) {
      if (propertyCheck !== record.subRecords[i][property]) {
        return false;
      }
    }
    return true;
  };

  const handleSelectAllClick = (event) => {
    var filteredRecords = getFilteredRecords();

    if (event.target.checked) {
      if (filteredRecords.length > 0) {
        let allBookmarked = true;
        let recIdentical = true;
        let _rec = filteredRecords[0].rec;
        const newSelecteds = filteredRecords.map((n) => {
          if (!n.bookmark) allBookmarked = false;
          if (n.rec !== _rec) recIdentical = false;
          return n;
        });
        setSelectedRecords(newSelecteds);
        if (allBookmarked) setBookmarkState(true);
        else setBookmarkState(false);
        if (recIdentical) setRecValue(_rec);
        else setRecValue("Select");
        return;
      } else {
        setSelectedRecords([]);
      }
    }
    setSelectedRecords([]);
  };

  var tableHead = (
    <RecordTableHead
      classes={classes}
      numSelected={selectedRecords.length}
      order={order}
      orderBy={orderBy}
      onSelectAllClick={handleSelectAllClick}
      onRequestSort={handleRequestSort}
      recordsCount={getFilteredRecords().length}
      records={getFilteredRecords()}
      headCells={headCells}
      fieldsCheck={fieldsCheck}
    />
  );

  var tableBody = (
    <RecordTableBody
      classes={classes}
      fieldsCheck={fieldsCheck}
      checkUniqueEntries={checkUniqueEntries}
      recordsPerPage={recordsPerPage}
      page={page}
      orderBy={orderBy}
      order={order}
      records={records}
      deleteSelectedRecords={deleteSelectedRecords}
      editRecord={editRecord}
      selectedRecords={selectedRecords}
      setSelectedRecords={setSelectedRecords}
      setRecValue={setRecValue}
      setBookmarkState={setBookmarkState}
      promptUser={promptUser}
      loadingRecordId={loadingRecordId}
      setLoadingRecordId={setLoadingRecordId}
    ></RecordTableBody>
  );

  return (
    <TableContainer
      id="pro-table"
      style={{
        maxHeight: !(matchesXS || matchesSM) ? tableMaxHeight : "inherit",
      }}
    >
      <TableWrapper
        className={tableWrapperClass}
        tableMaxHeight={tableMaxHeight}
        tableHead={tableHead}
        tableBody={tableBody}
        matchesXS={matchesXS}
        matchesSM={matchesSM}
      />
    </TableContainer>
  );
}

var ps;
class TableWrapper extends React.Component {
  sidebarWrapper = React.createRef();
  componentDidMount() {
    if (navigator.platform.indexOf("Win") > -1) {
      ps = new PerfectScrollbar(this.sidebarWrapper.current, {
        suppressScrollX: false,
        suppressScrollY: false,
      });
    }
  }
  componentWillUnmount() {
    if (navigator.platform.indexOf("Win") > -1) {
      ps.destroy();
    }
  }
  render() {
    const {
      className,
      tableBody,
      tableHead,
      tableMaxHeight,
      matchesXS,
      matchesSM,
    } = this.props;
    return (
      <div
        className={className}
        style={{
          height: !(matchesXS || matchesSM) ? tableMaxHeight : "inherit",
        }}
        ref={this.sidebarWrapper}
      >
        <Table size="small" stickyHeader>
          {tableHead}
          {tableBody}
        </Table>
      </div>
    );
  }
}
