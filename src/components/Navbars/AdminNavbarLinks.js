import React, { useState } from "react";
import PropTypes from "prop-types";
import firebase from "firebase/app";
import "firebase/auth";
// import { Manager, Target, Popper } from "react-popper";

// @material-ui/core components
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import MenuItem from "@material-ui/core/MenuItem";
import MenuList from "@material-ui/core/MenuList";
import Hidden from "@material-ui/core/Hidden";
import Popover from "@material-ui/core/Popover";
import Divider from "@material-ui/core/Divider";
import ArrowDropDownIcon from "@material-ui/icons/ArrowDropDown";
import Typography from "@material-ui/core/Typography";
import Dialog from "@material-ui/core/Dialog";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import IconButton from "@material-ui/core/IconButton";
import useMediaQuery from "@material-ui/core/useMediaQuery";

import AccountManagement from "views/Components/Account/AccountManagement";
import Collaborators from "views/Components/Collaborators";

///// icons
import GroupIcon from "@material-ui/icons/Group";
import AttachMoneyIcon from "@material-ui/icons/AttachMoney";
import PersonAddIcon from "@material-ui/icons/PersonAdd";
import PowerSettingsNewIcon from "@material-ui/icons/PowerSettingsNew";
import SettingsIcon from "@material-ui/icons/Settings";
import LaptopWindowsIcon from "@material-ui/icons/LaptopWindows";
import ArrowDropUpIcon from "@material-ui/icons/ArrowDropUp";
import CloseIcon from "@material-ui/icons/Close";

import SubscriptionPage from "views/Pages/SubscriptionPage";

import styles from "assets/jss/proledger/components/adminNavbarLinksStyle.js";

//// store
import { setShowBilling } from "store/actions";
import { useDispatch, useSelector } from "react-redux";

const useStyles = makeStyles(styles);

const poperUseStyles = makeStyles({
  pStyle: {
    borderRadius: "0px",
    marginLeft: "1px",
    backgroundColor: (props) => props.pallete.primary,
  },
});

export default function HeaderLinks(props) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);
  const appConfig = useSelector((state) => state.appConfig);
  const userConfig = useSelector((state) => state.userConfig);
  const activeClients = useSelector((state) => state.clients);
  const [openProfile, setOpenProfile] = React.useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [collaboratorOpen, setCollaboratorOpen] = useState(false);
  const [subscriptionDialogOpen, setSubscriptionDialogOpen] = useState(false);

  const downArrow = React.createRef();

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));

  const poperClasses = poperUseStyles({
    pallete: appConfig.themeColors.find(
      (pallete) => pallete.id === userConfig.selectedThemeId
    ),
  });

  const handleClickProfile = (event) => {
    if (openProfile && openProfile.contains(downArrow.current)) {
      setOpenProfile(null);
    } else {
      //setOpenProfile(event.currentTarget);
      setOpenProfile(downArrow.current);
      //handleSignOut();
    }
  };

  const handleCloseAccount = () => {
    setAccountOpen(false);
  };

  const handleCloseProfile = () => {
    setOpenProfile(null);
  };

  const handleManageBilling = () => {
    handleCloseProfile();
    dispatch(setShowBilling(true));
  };

  const handleManageSubscription = () => {
    handleCloseProfile();
    setSubscriptionDialogOpen(true);
  };

  const handleSubscriptionDialogClose = (subscribed) => {
    setSubscriptionDialogOpen(false);
    if (subscribed) {
      dispatch(setShowBilling(true));
    }
  };

  const handleSignOut = () => {
    firebase.auth().signOut();
    handleCloseProfile();
  };

  const handleAccountDialogOpen = () => {
    handleCloseProfile();
    setAccountOpen(true);
  };

  const handleCollaboratorOpen = () => {
    setCollaboratorOpen(true);
  };

  const handleCloseCollaborator = () => {
    setCollaboratorOpen(false);
  };

  const getActiveWorkspace = () => {
    let _active = activeClients.find(
      (client) => client.client_id === userConfig.workspace.workspaceId
    );
    return _active ? _active.client.email : "NA";
  };

  const classes = useStyles();
  const { handleWorkspacesOpen, rtlActive } = props;

  return (
    <div>
      <div
        //className={managerClasses}
        style={{ display: "flex", alignItems: "center", cursor: "pointer" }}
        onClick={handleClickProfile}
      >
        <div>
          <Typography
            style={{
              color: "white",
              fontWeight: "lighter",
              //marginTop: "3px",
              marginRight: "10px",
              fontSize: 16,
            }}
          >
            {firebase.auth().currentUser
              ? firebase.auth().currentUser.displayName
                ? firebase.auth().currentUser.displayName
                : firebase.auth().currentUser.email
              : ""}
          </Typography>
          <Typography
            style={{
              color: "#ffb703",
              fontWeight: "lighter",
              //marginTop: "3px",
              marginRight: "10px",
              fontSize: 12,
            }}
          >
            Workspace: {getActiveWorkspace()}
          </Typography>
        </div>
        <div style={{ position: "relative" }}>
          <ArrowDropDownIcon
            ref={downArrow}
            className={
              classes.headerLinksSvg +
              " " +
              (rtlActive
                ? classes.links + " " + classes.linksRTL
                : classes.links)
            }
          />
          {openProfile && (
            <ArrowDropUpIcon
              fontSize={"large"}
              style={{
                color: appConfig.themeColors.find(
                  (pallete) => pallete.id === userConfig.selectedThemeId
                ).primary,
                position: "absolute",
                top: "23px",
                left: "-5px",
              }}
            />
          )}
        </div>

        <Hidden mdUp implementation="css">
          <span onClick={handleClickProfile} className={classes.linkText}>
            {rtlActive ? "الملف الشخصي" : "Profile"}
          </span>
        </Hidden>
        <Popover
          open={Boolean(openProfile)}
          anchorEl={openProfile}
          onClose={handleCloseProfile}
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
          style={{ marginTop: "23px", marginLeft: "5px" }}
        >
          <Card
            variant="outlined"
            style={{
              margin: 0,
              backgroundColor: "transparent",
              width: "220px",
            }}
          >
            <CardContent style={{ padding: 0, backgroundColor: "transparent" }}>
              <MenuList role="menu">
                {user && user.subscription_plan !== "" ? (
                  <MenuItem
                    disabled={
                      user && user.subscription_status.status === "canceled"
                    }
                    onClick={handleManageBilling}
                    className={classes.menuDropdown}
                  >
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <AttachMoneyIcon
                        fontSize="small"
                        style={{ color: "white" }}
                      />
                      <Typography
                        style={{
                          fontSize: 13,
                          marginLeft: 10,
                          paddingTop: 2,
                          fontWeight: "lighter",
                        }}
                      >
                        Manage Billing
                      </Typography>
                    </div>
                  </MenuItem>
                ) : (
                  <MenuItem
                    disabled={
                      user && user.subscription_status.status === "canceled"
                    }
                    onClick={handleManageSubscription}
                    className={classes.menuDropdown}
                  >
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <PersonAddIcon
                        fontSize="small"
                        style={{ color: "white" }}
                      />
                      <Typography
                        style={{
                          fontSize: 13,
                          marginLeft: 10,
                          paddingTop: 2,
                          fontWeight: "lighter",
                        }}
                      >
                        Subscribe
                      </Typography>
                    </div>
                  </MenuItem>
                )}

                <MenuItem
                  onClick={handleAccountDialogOpen}
                  className={classes.menuDropdown}
                >
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <SettingsIcon fontSize="small" style={{ color: "white" }} />
                    <Typography
                      style={{
                        fontSize: 13,
                        marginLeft: 10,
                        paddingTop: 2,
                        fontWeight: "lighter",
                      }}
                    >
                      Manage Account
                    </Typography>
                  </div>
                </MenuItem>
                <Divider
                  light
                  style={{
                    marginBottom: "5px",
                    marginTop: "5px",
                    backgroundColor: "hsla(0,0%,100%,.3)",
                  }}
                />
                <MenuItem
                  onClick={handleWorkspacesOpen}
                  className={classes.menuDropdown}
                >
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <LaptopWindowsIcon
                      fontSize="small"
                      style={{ color: "white" }}
                    />
                    <Typography
                      style={{
                        fontSize: 13,
                        marginLeft: 10,
                        paddingTop: 2,
                        fontWeight: "lighter",
                      }}
                    >
                      Workspaces
                    </Typography>
                  </div>
                </MenuItem>
                {userConfig.workspace.workspaceId === "own" && (
                  <MenuItem
                    disabled={
                      user && user.subscription_status.status === "canceled"
                    }
                    onClick={handleCollaboratorOpen}
                    className={classes.menuDropdown}
                  >
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <GroupIcon fontSize="small" style={{ color: "white" }} />
                      <Typography
                        style={{
                          fontSize: 13,
                          marginLeft: 10,
                          paddingTop: 2,
                          fontWeight: "lighter",
                        }}
                      >
                        Collaborators
                      </Typography>
                    </div>
                  </MenuItem>
                )}
                <Divider
                  light
                  style={{
                    marginBottom: "5px",
                    marginTop: "5px",
                    backgroundColor: "hsla(0,0%,100%,.3)",
                  }}
                />
                <MenuItem
                  onClick={handleSignOut}
                  className={classes.menuDropdown}
                >
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <PowerSettingsNewIcon
                      fontSize="small"
                      style={{ color: "white" }}
                    />
                    <Typography
                      style={{
                        fontSize: 13,
                        marginLeft: 10,
                        paddingTop: 2,
                        fontWeight: "lighter",
                      }}
                    >
                      Logout
                    </Typography>
                  </div>
                </MenuItem>
              </MenuList>
            </CardContent>
          </Card>
        </Popover>
      </div>
      {accountOpen && (
        <AccountManagement
          handleCloseAccount={handleCloseAccount}
        ></AccountManagement>
      )}
      {collaboratorOpen && (
        <Collaborators
          handleCloseCollaborator={handleCloseCollaborator}
        ></Collaborators>
      )}
      <Dialog
        fullScreen={matchesXS}
        maxWidth={false}
        open={subscriptionDialogOpen}
        onClose={() => handleSubscriptionDialogClose(false)}
      >
        <DialogTitle>
          <Typography style={{ fontSize: "20px", fontWeight: "bold" }}>
            Subscribe Now
          </Typography>
          <div className={classes.headerBtns}>
            <IconButton
              onClick={() => handleSubscriptionDialogClose(false)}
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
          <SubscriptionPage
            shouldClose={true}
            handleSubscriptionDialogClose={handleSubscriptionDialogClose}
          ></SubscriptionPage>
        </DialogContent>
      </Dialog>
    </div>
  );
}

HeaderLinks.propTypes = {
  rtlActive: PropTypes.bool,
};
