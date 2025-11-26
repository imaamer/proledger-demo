import React from "react";
import TableContainer from "@material-ui/core/TableContainer";
import Table from "@material-ui/core/Table";
import PerfectScrollbar from "perfect-scrollbar";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";

//// components
import DealTableHead from "./DealTableHead";
import DealTableBody from "./DealTableBody";

//// store
import { useSelector } from "react-redux";

export default function DealTable(props) {
  const {
    tableMaxHeight,
    classes,
    selectedRecords,
    order,
    orderBy,
    setSelectedRecords,
    setBookmarkState,
    handleRequestSort,
    recordsPerPage,
    page,
    deals,
    deleteSelectedRecords,
    editRecord,
    loadingRecordId,
    promptUser,
    setLoadingRecordId,
  } = props;
  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const records = useSelector((state) => state.ledgerFileReducer);

  const tableWrapperClass =
    classes.tableWrapper +
    " " +
    classes.tableWithPerfectScrollbar +
    "" +
    classes.table;

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      let dealRecords = records.filter(
        (record) => record.recordType === "deal"
      );

      if (dealRecords.length > 0) {
        let allBookmarked = true;
        const newSelecteds = dealRecords.map((n) => {
          if (!n.bookmark) allBookmarked = false;
          return n;
        });
        setSelectedRecords(newSelecteds);
        if (allBookmarked) setBookmarkState(true);
        else setBookmarkState(false);
        return;
      } else {
        setSelectedRecords([]);
      }
    }
    setSelectedRecords([]);
  };

  var tableHead = (
    <DealTableHead
      classes={classes}
      numSelected={selectedRecords.length}
      order={order}
      orderBy={orderBy}
      onSelectAllClick={handleSelectAllClick}
      onRequestSort={handleRequestSort}
      recordsCount={deals.length}
      records={deals}
    />
  );

  var tableBody = (
    <DealTableBody
      deals={deals}
      deleteSelectedRecords={deleteSelectedRecords}
      editRecord={editRecord}
      selectedRecords={selectedRecords}
      setSelectedRecords={setSelectedRecords}
      setBookmarkState={setBookmarkState}
      loadingRecordId={loadingRecordId}
      setLoadingRecordId={setLoadingRecordId}
      promptUser={promptUser}
      orderBy={orderBy}
      order={order}
      page={page}
      recordsPerPage={recordsPerPage}
    />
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
