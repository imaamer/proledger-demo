import React, { useState, useEffect } from "react";
import cx from "classnames";
import { Switch, Route, Redirect, useLocation } from "react-router-dom";
// creates a beautiful scrollbar
import PerfectScrollbar from "perfect-scrollbar";
import "perfect-scrollbar/css/perfect-scrollbar.css";

import firebase from "firebase/app";
import "firebase/auth";

// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";
import { ThemeProvider } from "@material-ui/styles";
import LoadingPage from "views/Pages/LoadingPage";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import Typography from "@material-ui/core/Typography";
import Popover from "@material-ui/core/Popover";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";
import Backdrop from "@material-ui/core/Backdrop";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import DialogActions from "@material-ui/core/DialogActions";
import Button from "@material-ui/core/Button";
import Slide from "@material-ui/core/Slide";
//import Fab from "@material-ui/core/Fab";
//import AddIcon from "@material-ui/icons/Add";
import { IconButton } from "@material-ui/core";
import ReactPlayer from "react-player/youtube";

import {
  updateUserConfig,
  setImportOpen,
  showAdminAlert,
  setShowBilling,
  updateRecords,
  deleteRecords,
  addRecords,
  updateSetup,
} from "store/actions";
import { useSelector, useDispatch } from "react-redux";

import { updateUserConfigOnServer } from "store/actions/api";

//// Custom Components
import ImportCSV from "views/Components/ImportCSV/index";
import Billing from "views/Components/Billing";
//import ImportCSV from "views/Components/ImportCSV";
import Import from "views/Components/Import";
import Notes from "views/Components/Notes";

// core components
import AdminNavbar from "components/Navbars/AdminNavbar.js";
//import Footer from "components/Footer/Footer.js";
import Sidebar from "components/Sidebar/Sidebar.js";

import routes from "routes.js";
import { recentFilesLimit } from "data/metaData";
import theme from "assets/jss/Theme";

///// icons
import importIcon from "assets/img/file-import-solid.png";
//import exportIcon from "assets/img/file-export-solid.png";
//import PrintOutlined from "@material-ui/icons/PrintOutlined";
import ColorLensIcon from "@material-ui/icons/ColorLens";
import CircularProgress from "@material-ui/core/CircularProgress";
import CloseIcon from "@material-ui/icons/Close";
import InsertDriveFileIcon from "@material-ui/icons/InsertDriveFile";

import AccountManagement from "views/Components/Account/AccountManagement";

import styles from "assets/jss/proledger/layouts/adminStyle.js";

var ps;

const useStyles = makeStyles(styles);

const sidebarUseStyles = makeStyles({
  testStyle: {
    color: "white",
    "&:after": {
      background: (props) => props.pallete.primary,
      //opacity: ".8",
    },
  },
});

const poperUseStyles = makeStyles({
  pStyle: {
    borderRadius: "0px",
    marginLeft: "1px",
    backgroundColor: (props) => props.pallete.primary,
  },
});

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function Admin(props) {
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesXL = useMediaQuery(theme.breakpoints.up("xl"));
  const matchesLG = useMediaQuery(theme.breakpoints.up("lg"));
  const matchesMD = useMediaQuery(theme.breakpoints.up("md"));
  const location = useLocation();

  const user = useSelector((state) => state.user.data);
  const isUserLoading = useSelector((state) => state.user.loading);
  const isRecordLoading = useSelector((state) => state.isRecordLoading);
  const appConfig = useSelector((state) => state.appConfig);
  const userConfig = useSelector((state) => state.userConfig);
  const adminLoading = useSelector((state) => state.adminLoading);
  const importOpenReducer = useSelector((state) => state.importOpenReducer);
  const showBilling = useSelector((state) => state.showBilling);
  const adminAlert = useSelector((state) => state.adminAlert);
  const [accountOpen, setAccountOpen] = useState(false);

  const { ...rest } = props;
  // states and functions
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [miniActive] = React.useState(true);
  //const [image] = React.useState(require("assets/img/money-plant-2.jpg"));
  const [color] = React.useState("ledgerBlue");
  const [bgColor] = React.useState("black");
  const [logo] = React.useState(require("assets/img/logo.png"));
  const [smallLogo] = React.useState(require("assets/img/smallLogo.png"));
  const [backdropOpen, setBackdropOpen] = React.useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = React.useState(null);
  const [themeMenuAnchorEl, setThemeMenuAnchorEl] = useState(null);
  const [userMenuAnchorEl, setUserMenuAnchorEl] = React.useState(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarType, setSnackbarType] = useState("success");
  const [snackbarMessage, setSnackbarMessage] = useState("initialState");
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);
  const [importCSVOpen, setImportCSVOpen] = useState(false);

  var notificationFirstLoad = false;

  const metaFiles = useSelector((state) => state.metaFiles);
  const dispatch = useDispatch();
  // styles
  const classes = useStyles();
  const sidebarClasses = sidebarUseStyles({
    pallete: appConfig.themeColors.find(
      (pallete) => pallete.id === userConfig.selectedThemeId
    ),
  });
  const poperClasses = poperUseStyles({
    pallete: appConfig.themeColors.find(
      (pallete) => pallete.id === userConfig.selectedThemeId
    ),
  });
  const mainPanelClasses =
    classes.mainPanel +
    " " +
    cx({
      [classes.mainPanelSidebarMini]: miniActive,
      [classes.mainPanelWithPerfectScrollbar]:
        navigator.platform.indexOf("Win") > -1,
    });

  const sideBarHide =
    classes.mainPanel +
    " " +
    cx({
      [classes.mainPanelSidebarMiniHide]: miniActive,
      [classes.mainPanelWithPerfectScrollbar]:
        navigator.platform.indexOf("Win") > -1,
    });

  const handleCloseAccount = () => {
    setAccountOpen(false);
  };

  let unsub;
  const addFileNotificationListener = () => {
    try {
      notificationFirstLoad = false;
      unsub = firebase
        .firestore()
        .collection("data")
        .doc(
          userConfig && userConfig.activeFileId !== ""
            ? userConfig.activeFileId
            : "abc"
        )
        .collection("notification")
        .doc("file_id")
        .onSnapshot((doc) => {
          if (notificationFirstLoad) {
            const notificationType = doc.data().notification.type; ///// record_updated, record_added, record_deleted, setup_updated
            const notificationData = doc.data().notification.data;
            if (user.customer_id !== notificationData.collaborator_id) {
              if (notificationType === "record_updated") {
                handleUpdateRecords(notificationData.records);
              } else if (notificationType === "record_deleted") {
                handleDeleteRecords(notificationData.records);
              } else if (notificationType === "record_added") {
                handleAddRecords(notificationData.records);
              } else if (notificationType === "setup_updated") {
                handleSetupUpdate(notificationData.setup.data);
              }
            }
          }

          notificationFirstLoad = true;
        });
    } catch (error) {
      //console.log("record notification error");
    }
  };

  const handleUpdateRecords = (records) => {
    dispatch(updateRecords(records));
  };

  const handleDeleteRecords = (recordIds) => {
    dispatch(deleteRecords(recordIds));
  };

  const handleAddRecords = (records) => {
    dispatch(addRecords(records));
  };

  const handleSetupUpdate = (setup) => {
    dispatch(updateSetup(setup));
  };

  // ref for main panel div
  const mainPanel = React.createRef();
  // effect instead of componentDidMount, componentDidUpdate and componentWillUnmount
  useEffect(() => {
    if (mainPanel && !(isUserLoading || isRecordLoading)) {
      if (navigator.platform.indexOf("Win") > -1) {
        ps = new PerfectScrollbar(mainPanel.current, {
          suppressScrollX: true,
          suppressScrollY: false,
        });
        document.body.style.overflow = "hidden";
      }
      window.addEventListener("resize", resizeFunction);

      // Specify how to clean up after this effect:
      return function cleanup() {
        if (navigator.platform.indexOf("Win") > -1) {
          ps.destroy();
        }
        window.removeEventListener("resize", resizeFunction);
      };
    }
    //startTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    addFileNotificationListener();

    return function cleanup() {
      try {
        unsub();
      } catch (error) {
        //console.log("Admin => error in unsub");
      }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userConfig.activeFileId, user]);

  const closeUserMenu = () => {
    setUserMenuAnchorEl(null);
  };

  const closeThemeMenu = () => {
    setThemeMenuAnchorEl(null);
  };

  const closeMenu = () => {
    setMenuAnchorEl(null);
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };
  const getRoute = () => {
    return window.location.pathname !== "/admin/full-screen-maps";
  };
  const getActiveRoute = (routes) => {
    let activeRoute = "Default Brand Text";
    for (let i = 0; i < routes.length; i++) {
      if (routes[i].collapse) {
        let collapseActiveRoute = getActiveRoute(routes[i].views);
        if (collapseActiveRoute !== activeRoute) {
          return collapseActiveRoute;
        }
      } else {
        if (
          window.location.href.indexOf(routes[i].layout + routes[i].path) !== -1
        ) {
          return routes[i].name;
        }
      }
    }
    return activeRoute;
  };
  const getRoutes = (routes) => {
    return routes.map((prop, key) => {
      if (user === null) {
        return <Redirect to="/auth/login-page" key={key} />;
      }
      if (prop.collapse) {
        return getRoutes(prop.views);
      }
      if (prop.layout === "/admin") {
        return (
          <Route
            path={prop.layout + prop.path}
            component={prop.component}
            key={key}
          />
        );
      } else {
        return null;
      }
    });
  };
  const sidebarMinimize = () => {
    //setMiniActive(!miniActive);
  };
  const resizeFunction = () => {
    if (window.innerWidth >= 960) {
      setMobileOpen(false);
    }
  };

  const getRecentFiles = () => {
    let recent = [...metaFiles];
    recent.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));
    var filteredArray = [];
    for (var i = 0; i < recent.length; i++) {
      if (i < recentFilesLimit) {
        var obj = recent[i];
        filteredArray.push(obj);
      }
    }
    return filteredArray;
  };

  const handleSignOut = () => {
    firebase.auth().signOut();
  };

  const handleUserListItemClick = (itemType) => {
    if (itemType === "logout") {
      handleSignOut();
    }
    setUserMenuAnchorEl(null);
  };

  const handleManageBilling = () => {
    setUserMenuAnchorEl(null);
    dispatch(setShowBilling(true));
  };

  const handleAccountDialogOpen = () => {
    setUserMenuAnchorEl(null);
    setAccountOpen(true);
  };

  const handleListItemClick = (itemType) => {
    if (itemType === "importCSV") {
      setImportCSVOpen(true);
    } else if (itemType === "notes") {
      setNotesOpen(true);
    } else if (itemType === "theme") {
      setThemeMenuAnchorEl(menuAnchorEl);
    } else if (itemType === "files") {
      navigateTo("/admin/file-explorer");
    }
    setMenuAnchorEl(null);
  };

  const handleImportDialogClose = () => {
    dispatch(setImportOpen(false));
    navigateTo("/admin/records");
    displaySnackbar("success", "File imported successfully");
  };

  const handleImportCSVDialogClose = (message) => {
    setImportCSVOpen(false);
    if (message !== "") displaySnackbar("success", message);
  };

  const navigateTo = (path) => {
    props.history.push({
      pathname: path,
      //search: "?query=abc",
      //state: { detail: file },
    });
  };

  const displaySnackbar = (type, message) => {
    setSnackbarType(type);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const getPallete = () => {
    const changeThemeColor = (pallete) => {
      let _userConfig = { ...userConfig };
      for (var i = 0; i < appConfig.themeColors.length; i++) {
        if (appConfig.themeColors[i].id === pallete.id) {
          _userConfig.selectedThemeId = pallete.id;
        }
      }

      dispatch(updateUserConfig(_userConfig));
      updateUserConfigOnServer(_userConfig)
        .then((response) => {})
        .catch((error) => {});
    };

    return (
      <List style={{ width: "100%" }}>
        {appConfig.themeColors.map((pallete, index) => {
          return (
            <ListItem
              key={index}
              button
              className={classes.listItemStyle}
              onClick={(event) => changeThemeColor(pallete)}
              selected={pallete.id === userConfig.selectedThemeId}
            >
              <div
                style={{
                  width: "100%",
                }}
              >
                <div
                  style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "10px",
                    backgroundColor: pallete.secondary,
                  }}
                ></div>
              </div>
            </ListItem>
          );
        })}
      </List>
    );
  };

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  const closeAlert = () => {
    dispatch(showAdminAlert(false, "", ""));
  };

  /* React.useEffect(() => {
    let selectedColor = appConfig.themeColors.find(
      (color) => color.id === userConfig.selectedThemeId
    );
    selectedColor.logoAccent === "original"
      ? setSmallLogo(require("assets/img/smallLogo.png"))
      : setSmallLogo(require("assets/img/smallLogo_white.png"));
  }, [appConfig, userConfig]); */

  return (
    <ThemeProvider theme={theme}>
      {isUserLoading || isRecordLoading ? (
        <LoadingPage {...props} />
      ) : (
        <div className={classes.wrapper} style={{ backgroundColor: "white" }}>
          <Sidebar
            routes={routes}
            recentFiles={getRecentFiles()}
            logoText={"Proledger"}
            logo={logo}
            smallLogo={smallLogo}
            //image={image}
            handleDrawerToggle={handleDrawerToggle}
            open={mobileOpen}
            setMobileOpen={setMobileOpen}
            color={color}
            bgColor={bgColor}
            backdropOpen={backdropOpen}
            setBackdropOpen={setBackdropOpen}
            miniActive={miniActive}
            location={location}
            setMenuAnchorEl={setMenuAnchorEl}
            setUserMenuAnchorEl={setUserMenuAnchorEl}
            setVideoDialogOpen={setVideoDialogOpen}
            sidebarClasses={sidebarClasses}
            pallete={appConfig.themeColors.find(
              (pallete) => pallete.id === userConfig.selectedThemeId
            )}
            matchesXL={matchesXL}
            matchesLG={matchesLG}
            matchesMD={matchesMD}
            {...rest}
          />
          {/* <SideMenu /> */}
          <div
            className={
              location.pathname === "/admin/file-explorer/" ||
              location.pathname === "/admin/file-explorer"
                ? sideBarHide
                : mainPanelClasses
            }
            ref={mainPanel}
            style={{ position: "relative" }}
          >
            <AdminNavbar
              sidebarMinimize={sidebarMinimize.bind(this)}
              miniActive={miniActive}
              brandText={getActiveRoute(routes)}
              handleDrawerToggle={handleDrawerToggle}
              {...rest}
            />
            {/* On the /maps/full-screen-maps route we want the map to be on full screen - this is not possible if the content and conatiner classes are present because they have some paddings which would make the map smaller */}
            {getRoute() ? (
              <div className={classes.content}>
                <div className={classes.container}>
                  <Switch>
                    {getRoutes(routes)}
                    <Redirect from="/admin" to="/admin/dashboard" />
                  </Switch>
                </div>
              </div>
            ) : (
              <div className={classes.map}>
                <Switch>
                  {getRoutes(routes)}
                  <Redirect from="/admin" to="/admin/dashboard" />
                </Switch>
              </div>
            )}
            {/* {getRoute() ? <Footer fluid /> : null} */}
          </div>

          <Popover
            open={Boolean(userMenuAnchorEl)}
            anchorEl={userMenuAnchorEl}
            onClose={closeUserMenu}
            anchorOrigin={{
              vertical: "top",
              horizontal: matchesSM || matchesXS ? "left" : "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: matchesSM || matchesXS ? "right" : "left",
            }}
            style={{ zIndex: 1400, borderRadius: 0 }}
            classes={{
              paper: classes.popoverStyle,
            }}
            elevation={2}
          >
            <div style={{ width: "150px", height: "180px" }}>
              <Typography
                noWrap
                style={{
                  color: "white",
                  fontWeight: "lighter",
                  padding: 10,
                  fontSize: 12,
                  width: "100%",
                  textAlign: "center",
                }}
              >
                {firebase.auth().currentUser
                  ? firebase.auth().currentUser.displayName
                    ? firebase.auth().currentUser.displayName
                    : firebase.auth().currentUser.email
                  : ""}
              </Typography>
              <div
                style={{
                  width: "100%",
                  height: "1px",
                  backgroundColor: "white",
                  //border: "1px solid rgba(224, 224, 224, 1)",
                }}
              />
              <List style={{ width: "100%" }}>
                <ListItem
                  disabled={
                    user && user.subscription_status.status === "canceled"
                  }
                  button
                  className={classes.listItemStyle}
                  onClick={handleManageBilling}
                >
                  <div style={{ width: "100%" }}>
                    <Typography className={classes.listItemText}>
                      Manage Billing $$
                    </Typography>
                  </div>
                </ListItem>
                <ListItem
                  button
                  className={classes.listItemStyle}
                  onClick={handleAccountDialogOpen}
                >
                  <div style={{ width: "100%" }}>
                    <Typography className={classes.listItemText}>
                      Manage Account
                    </Typography>
                  </div>
                </ListItem>
                <ListItem
                  button
                  className={classes.listItemStyle}
                  onClick={(event) => handleUserListItemClick("logout")}
                >
                  <div style={{ width: "100%" }}>
                    <Typography className={classes.listItemText}>
                      Logout
                    </Typography>
                  </div>
                </ListItem>
              </List>
            </div>
          </Popover>
          <Popover
            id="tools_menu"
            open={Boolean(menuAnchorEl)}
            anchorEl={menuAnchorEl}
            onClose={closeMenu}
            anchorOrigin={{
              vertical: "top",
              horizontal: matchesSM || matchesXS ? "left" : "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: matchesSM || matchesXS ? "right" : "left",
            }}
            classes={{
              paper: poperClasses.pStyle,
            }}
            style={{ zIndex: 1400, borderRadius: 0 }}
            elevation={2}
          >
            <div style={{ width: "85px", height: "210px" }}>
              <List style={{ width: "100%" }}>
                <ListItem
                  //style={{ display: "none" }}
                  button
                  className={classes.listItemStyle}
                  onClick={(event) => handleListItemClick("importCSV")}
                >
                  <div style={{ width: "100%" }}>
                    <img src={importIcon} className={classes.itemIcon} alt="" />
                    <Typography className={classes.listItemText}>
                      Import
                    </Typography>
                  </div>
                </ListItem>
                <ListItem
                  button
                  className={classes.listItemStyle}
                  onClick={(event) => handleListItemClick("files")}
                >
                  <div style={{ width: "100%" }}>
                    <InsertDriveFileIcon className={classes.itemIcon} />
                    <Typography className={classes.listItemText}>
                      Files
                    </Typography>
                  </div>
                </ListItem>
                <ListItem
                  button
                  className={classes.listItemStyle}
                  onClick={(event) => handleListItemClick("theme")}
                >
                  <div style={{ width: "100%" }}>
                    <ColorLensIcon className={classes.itemIcon} />
                    <Typography className={classes.listItemText}>
                      Theme
                    </Typography>
                  </div>
                </ListItem>
              </List>
            </div>
          </Popover>
          <Popover
            id="theme_menu"
            open={Boolean(themeMenuAnchorEl)}
            anchorEl={themeMenuAnchorEl}
            onClose={closeThemeMenu}
            anchorOrigin={{
              vertical: "top",
              horizontal: matchesSM || matchesXS ? "left" : "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: matchesSM || matchesXS ? "right" : "left",
            }}
            style={{ zIndex: 1400, borderRadius: 0 }}
            classes={{
              paper: classes.themePopoverStyle,
            }}
            elevation={2}
          >
            <div style={{ width: "55px", height: "235px" }}>{getPallete()}</div>
          </Popover>

          {importCSVOpen && (
            <ImportCSV
              handleImportCSVDialogClose={handleImportCSVDialogClose}
            ></ImportCSV>
          )}
          {importOpenReducer && (
            <Import
              handleImportDialogClose={handleImportDialogClose}
              setImportOpen={setImportOpen}
            ></Import>
          )}
          {notesOpen && <Notes setNotesOpen={setNotesOpen}></Notes>}
        </div>
      )}
      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={handleSnackbarClose}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarType}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
      <Backdrop className={classes.backdrop} open={adminLoading}>
        <CircularProgress color="inherit" />
      </Backdrop>
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            Quick Tour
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
              url="https://www.youtube.com/watch?v=m-u6uYd6Ec8"
            />
          </DialogContent>
        </Dialog>
      )}
      {showBilling && <Billing></Billing>}
      <Dialog
        style={{ zIndex: 1500 }}
        open={adminAlert.show}
        TransitionComponent={Transition}
        keepMounted
        onClose={closeAlert}
      >
        <DialogTitle>{adminAlert.title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{adminAlert.message}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color="primary" onClick={closeAlert}>
            Ok
          </Button>
        </DialogActions>
      </Dialog>
      {accountOpen && (
        <AccountManagement handleCloseAccount={handleCloseAccount} />
      )}
    </ThemeProvider>
  );
}
