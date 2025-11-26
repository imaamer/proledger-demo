import React, { useState, useEffect } from "react";
import useMediaQuery from "@material-ui/core/useMediaQuery";
// nodejs library to set properties for components
import PropTypes from "prop-types";
import cx from "classnames";

// @material-ui/core components
import { makeStyles, useTheme } from "@material-ui/core/styles";
import AppBar from "@material-ui/core/AppBar";
import Toolbar from "@material-ui/core/Toolbar";
import Hidden from "@material-ui/core/Hidden";
import Dialog from "@material-ui/core/Dialog";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import IconButton from "@material-ui/core/IconButton";
import axios from "axios";
import Badge from "@material-ui/core/Badge";
import Popover from "@material-ui/core/Popover";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";
import Portal from "@material-ui/core/Portal";

// material-ui icons
import Menu from "@material-ui/icons/Menu";
//import MoreVert from "@material-ui/icons/MoreVert";
//import ViewList from "@material-ui/icons/ViewList";

// core components
import AdminNavbarLinks from "./AdminNavbarLinks";
import Workspaces from "views/Components/Workspaces";
import Button from "components/CustomButtons/Button.js";

// store
import { useSelector, useDispatch } from "react-redux";
import { BASE_URL } from "store/actions/api";
import { setAdminLoading } from "store/actions";

import styles from "assets/jss/proledger/components/adminNavbarStyle.js";
import { Typography } from "@material-ui/core";
import SubscriptionPage from "views/Pages/SubscriptionPage";
import Notifications from "views/Components/Notifications";

//// icons
import CloseIcon from "@material-ui/icons/Close";
import NotificationsIcon from "@material-ui/icons/Notifications";
import ArrowDropUpIcon from "@material-ui/icons/ArrowDropUp";

const useStyles = makeStyles(styles);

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

export default function AdminNavbar(props) {
  const dispatch = useDispatch();
  const allFiles = useSelector((state) => state.metaFiles);
  const appConfig = useSelector((state) => state.appConfig);
  const userConfig = useSelector((state) => state.userConfig);
  const user = useSelector((state) => state.user.data);
  const initData = useSelector((state) => state.initData);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [pendingClients, setPendingClients] = useState([]);
  const [workspacesOpen, setWorkspacesOpen] = useState(false);
  const [openNotification, setOpenNotification] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("error");

  const notificationPoint = React.createRef();

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  //const matchesLG = useMediaQuery(theme.breakpoints.down("lg"));
  const classes = useStyles();
  const { color, rtlActive, brandText } = props;
  const appBarClasses = cx({
    [" " + classes[color]]: color,
  });

  const poperClasses = poperUseStyles({
    pallete: appConfig.themeColors.find(
      (pallete) => pallete.id === userConfig.selectedThemeId
    ),
  });

  const handleWorkspacesOpen = () => {
    setWorkspacesOpen(true);
  };

  const handleCloseWorkspaces = (message, messageType) => {
    setWorkspacesOpen(false);
    if (message !== "") {
      displayPrompt(message, messageType);
    }
  };

  const displayPrompt = (message, type) => {
    setSnackbarMessage(message);
    setSnackbarType(type);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const handleClickNotification = (event) => {
    if (
      openNotification &&
      openNotification.contains(notificationPoint.current)
    ) {
      setOpenNotification(null);
    } else {
      //setOpenProfile(event.currentTarget);
      setOpenNotification(notificationPoint.current);
      //handleSignOut();
    }
  };

  const handleCloseNotification = () => {
    setOpenNotification(null);
  };

  const getActiveFileName = () => {
    try {
      for (var i = 0; i < allFiles.length; i++) {
        if (allFiles[i].file_id === userConfig.activeFileId) {
          return allFiles[i].name;
        }
      }
      return "";
    } catch (error) {
      alert("Error code: 894532");
      console.error("Error code: 894532");
    }
  };

  const activateSubscription = () => {
    try {
      if (user.subscription_status.status === "canceled") {
        setDialogOpen(true);
      } else {
        ManageBilling();
      }
    } catch (error) {
      alert("Error code: 894533");
      console.error("Error code: 894533");
    }
  };

  const ManageBilling = async () => {
    dispatch(setAdminLoading(true));
    const response = await axios.post(
      BASE_URL + "/create-customer-portal-session",
      {
        return_url: window.location.href,
      }
    );
    const url = await response.data.url;
    dispatch(setAdminLoading(false));
    window.location.href = url;
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const getSubscriptionMessage = () => {
    if (user.subscription_status.status === "trialing") {
      var date = new Date(user.subscription_status.trial_end * 1000);
      return "Your trial ends on: " + date.toDateString();
    } else if (user.subscription_status.status === "past_due") {
      return "Alert! Your invoice is Past Due";
    } else if (user.subscription_status.status === "unpaid") {
      return "Alert! Your invoice is Unpaid";
    } else if (user.subscription_status.status === "canceled") {
      return "Alert! Your subscription is Canceled";
    }
  };

  const manageClients = () => {
    try {
      if (initData.clients) {
        let pClients = initData.clients.filter(
          (client) => client.status === "pending"
        );
        setPendingClients(pClients);
      }
    } catch (error) {
      alert("Error code: 894534");
      console.error("Error code: 894534");
    }
  };

  useEffect(() => {
    if (initData) manageClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initData.clients]);

  return (
    <AppBar
      className={classes.appBar + appBarClasses}
      style={{
        backgroundColor: appConfig.themeColors.find(
          (pallete) => pallete.id === userConfig.selectedThemeId
        ).secondary,
        height: "60px",
      }}
    >
      <Toolbar className={classes.container}>
        <div className={classes.flex}>
          {/* Here we create navbar brand, based on route name */}
          <div
            style={{
              display:
                (matchesXS || matchesSM) &&
                user &&
                user.subscription_status.status !== "active"
                  ? "none"
                  : "flex",
              alignItems: "center",
            }}
          >
            <Button href="#" className={classes.title} color="transparent">
              {brandText}
            </Button>
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                style={{
                  color: "white",
                  //marginLeft: "20px",
                  paddingTop: "2px",
                  textAlign: "center",
                }}
              >
                {getActiveFileName()}
              </Typography>
            </div>
            {/* <Typography style={{ paddingLeft: "20px", display: "inherit" }}>
              {matchesXS
                ? "Extra Small"
                : matchesSM
                ? "Small"
                : matchesMD
                ? "Medium"
                : matchesLG
                ? "Large"
                : "Extra Large"}
            </Typography> */}
          </div>
        </div>
        <div
          style={{
            //borderRight: "1px solid rgba(225, 225, 225, 1)",
            marginRight: "10px",
            paddingRight: "10px",
            display:
              user &&
              (user.subscription_status.status === "canceled" ||
                user.subscription_status.status === "past_due")
                ? "flex"
                : "none",
            alignItems: "center",
          }}
        >
          <Typography style={{ color: "#ffb703", marginRight: "10px" }}>
            {user ? getSubscriptionMessage() : ""}
          </Typography>
          <Button
            style={{ height: "30px" }}
            color="primary"
            variant="contained"
            disableElevation
            classes={{ endIcon: classes.filterButton }}
            onClick={() => activateSubscription()}
          >
            {user && user.subscription_status.status === "trialing"
              ? "Activate Now"
              : "Go to Billing"}
          </Button>
        </div>

        {pendingClients.length > 0 && (
          <div style={{ position: "relative" }}>
            <Badge
              onClick={handleClickNotification}
              ref={notificationPoint}
              badgeContent={pendingClients.length}
              color="secondary"
              style={{
                marginRight: "20px",
                cursor: "pointer",
                marginTop: "7px",
              }}
            >
              <NotificationsIcon style={{ color: "white" }} />
            </Badge>
            {openNotification && (
              <ArrowDropUpIcon
                fontSize={"large"}
                style={{
                  color: appConfig.themeColors.find(
                    (pallete) => pallete.id === userConfig.selectedThemeId
                  ).primary,
                  position: "absolute",
                  top: "24px",
                  left: "-5px",
                }}
              />
            )}
          </div>
        )}
        <Popover
          open={Boolean(openNotification)}
          anchorEl={openNotification}
          onClose={handleCloseNotification}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "center",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "center",
          }}
          classes={{
            paper: poperClasses.pStyle,
          }}
          style={{ marginTop: "13px", marginLeft: "5px" }}
        >
          <Notifications
            handleWorkspacesOpen={handleWorkspacesOpen}
            handleCloseNotification={handleCloseNotification}
            pendingClients={pendingClients}
          ></Notifications>
        </Popover>
        <div
          style={{
            width: "1px",
            height: "100%",
            backgroundColor: "white",
            marginRight: "20px",
          }}
        />
        <Hidden smDown implementation="css">
          <AdminNavbarLinks
            handleWorkspacesOpen={handleWorkspacesOpen}
            rtlActive={rtlActive}
          />
        </Hidden>
        <Hidden mdUp implementation="css">
          <Button
            className={classes.appResponsive}
            color="transparent"
            justIcon
            aria-label="open drawer"
            onClick={props.handleDrawerToggle}
          >
            <Menu style={{ color: "white" }} />
          </Button>
        </Hidden>
      </Toolbar>
      {workspacesOpen && (
        <Workspaces handleCloseWorkspaces={handleCloseWorkspaces}></Workspaces>
      )}
      <Dialog
        fullScreen={matchesXS}
        maxWidth={false}
        open={dialogOpen}
        onClose={handleDialogClose}
      >
        <DialogTitle id="new-record-dialog-title">
          <Typography style={{ fontSize: "20px", fontWeight: "bold" }}>
            Activate Now
          </Typography>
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
        <DialogContent
          style={{
            maxWidth: "740px",
            maxHeight: "430px",
            minWidth: matchesXS ? "inherit" : "740px",
            minHeight: matchesXS ? "inherit" : "430px",
          }}
        >
          <SubscriptionPage></SubscriptionPage>
        </DialogContent>
      </Dialog>
      <Portal>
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
      </Portal>
    </AppBar>
  );
}

AdminNavbar.propTypes = {
  color: PropTypes.oneOf(["primary", "info", "success", "warning", "danger"]),
  rtlActive: PropTypes.bool,
  brandText: PropTypes.string,
  miniActive: PropTypes.bool,
  handleDrawerToggle: PropTypes.func,
  sidebarMinimize: PropTypes.func,
};
