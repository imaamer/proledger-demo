import React, { useState, useEffect } from "react";
import firebase from "firebase/app";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogActions from "@material-ui/core/DialogActions";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { useTheme, makeStyles } from "@material-ui/core/styles";
import Typography from "@material-ui/core/Typography";
import IconButton from "@material-ui/core/IconButton";
import Button from "@material-ui/core/Button";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";
import Portal from "@material-ui/core/Portal";
import TableContainer from "@material-ui/core/TableContainer";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableRow from "@material-ui/core/TableRow";
import TableCell from "@material-ui/core/TableCell";
import Tooltip from "@material-ui/core/Tooltip";
import Badge from "@material-ui/core/Badge";
import { useHistory } from "react-router-dom";
import Slide from "@material-ui/core/Slide";
import DialogContentText from "@material-ui/core/DialogContentText";
import ReactPlayer from "react-player/youtube";

import styles from "assets/jss/proledger/views/workspaceStyle.js";

///// icons
import CloseIcon from "@material-ui/icons/Close";
import Delete from "@material-ui/icons/Delete";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";
import ErrorOutlineIcon from "@material-ui/icons/ErrorOutline";
import NotificationsIcon from "@material-ui/icons/Notifications";
import CircularProgress from "@material-ui/core/CircularProgress";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";

import { useSelector, useDispatch } from "react-redux";

import {
  handleClientRequest,
  updateUserConfigOnServer,
  getFileList,
} from "store/actions/api";

import { filterWorkspaceFiles, cloneObject } from "processor/dataProcessor";

import {
  updateUserConfig,
  loadClients,
  setFileList,
  updateClientsData,
  setRecordLoading,
  showAdminAlert,
} from "store/actions";

const useStyles = makeStyles(styles);

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function Workspaces(props) {
  const { handleCloseWorkspaces } = props;

  const history = useHistory();
  const theme = useTheme();
  const classes = useStyles();
  const dispatch = useDispatch();

  const userConfig = useSelector((state) => state.userConfig);
  const activeClients = useSelector((state) => state.clients);
  const initData = useSelector((state) => state.initData);
  const user = useSelector((state) => state.user.data);

  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("error");
  const [pendingClients, setPendingClients] = useState([]);
  const [handlingClientRequest, setHandlingClientRequest] = useState("");
  const [loadingWorkspace, setLoadingWorkspace] = useState("");
  const [deletingWorkspace, setDeletingWorkspace] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingClient, setDeletingClient] = useState(null);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  const handleDialogClose = () => {
    handleCloseWorkspaces("", "");
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const manageClients = () => {
    ///// pending clients
    let pClients = initData.clients.filter(
      (client) => client.status === "pending"
    );
    setPendingClients(pClients);

    ///// active clients
    let aClients = initData.clients.filter(
      (client) => client.status === "active"
    );
    aClients.unshift({
      client_id: "own",
      client: {
        email: firebase.auth().currentUser.email,
        subscription_status: {
          status: user.subscription_status.status,
        },
        subscription_type: "expanded",
      },
    });
    dispatch(loadClients(aClients));
  };

  const displayPrompt = (message, type) => {
    setSnackbarMessage(message);
    setSnackbarType(type);
    setSnackbarOpen(true);
  };

  const handleClientAccept = (client) => {
    setHandlingClientRequest(client.client_id);
    handleClientRequest(client.client_id, "active")
      .then((response) => {
        setHandlingClientRequest("");

        //// setting pending clients
        removeFromPending(client);
        //// setting active clients
        let _activeClients = cloneObject(activeClients);
        _activeClients.push(response.data.client);
        dispatch(loadClients(_activeClients));
        displayPrompt(
          client.client.email + " is added in your workspace",
          "success"
        );
      })
      .catch((error) => {
        setHandlingClientRequest("");
        displayPrompt("Sorry! Unable to accept", "error");
      });
  };

  const handleClientReject = (client) => {
    setHandlingClientRequest(client.client_id);
    handleClientRequest(client.client_id, "rejected")
      .then((response) => {
        setHandlingClientRequest("");
        removeFromPending(client);
      })
      .catch((error) => {
        setHandlingClientRequest("");
        displayPrompt("Sorry! Unable to decline", "error");
      });
  };

  const removeFromPending = (client) => {
    let pClients = [...pendingClients];
    pClients = pClients.filter(
      (_client) => _client.client_id !== client.client_id
    );
    setPendingClients(pClients);
    /////////
    let initClients = cloneObject(initData.clients);
    for (var i = 0; i < initClients.length; i++) {
      if (initClients[i].client_id === client.client_id) {
        initClients[i].status = "active";
      }
    }

    dispatch(updateClientsData(initClients));
    displayPrompt("Invitation declined", "success");
  };

  const handleWorkspaceClick = (client) => {
    if (client.client_id !== userConfig.workspace.workspaceId) {
      if (
        client.client_id !== "own" &&
        client.client.subscription_status.status === "canceled"
      ) {
        dispatch(
          showAdminAlert(
            true,
            "Subscription of this workspace is canceled",
            "Unalbe to load workspace"
          )
        );
      } else {
        setLoadingWorkspace(client.client_id);
        let _userConfig = { ...userConfig };
        _userConfig.workspace.workspaceId = client.client_id;
        _userConfig.activeFileId = "";
        _userConfig.workspace.workspaceEmail = client.client.email;
        _userConfig.workspace.clientSubscriptionType =
          client.client.subscription_type;
        _userConfig.workspace.clientSubscriptionStatus =
          client.client.subscription_status.status;
        updateUserConfigOnServer(_userConfig)
          .then((response) => {
            dispatch(updateUserConfig(_userConfig));

            loadClientFiles(client);
          })
          .catch((error) => {
            setLoadingWorkspace("");
            displayPrompt("Sorry! Unable to switch workspace", "error");
          });
      }
    }
  };

  const loadClientFiles = (client) => {
    getFileList().then((response) => {
      dispatch(setFileList(response.data, null));
      dispatch(setFileList(filterWorkspaceFiles(response.data, client)));
      setLoadingWorkspace("");

      handleCloseWorkspaces(
        "Workspace switched to " + client.client.email,
        "success"
      );
      navigateTo("/admin/file-explorer");
    });
  };

  const navigateTo = (path) => {
    history.push({
      pathname: path,
    });
  };

  const handleWorkspaceDelete = (client) => {
    setDeletingClient(client);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    deleteClient(deletingClient);
    closeConfirmationDialog();
  };

  const deleteClient = (client) => {
    setDeletingWorkspace(client.client_id);
    handleClientRequest(client.client_id, "rejected")
      .then((response) => {
        if (
          client.client_id === userConfig.workspace.workspaceId &&
          user.subscription_plan !== ""
        ) {
          let _userConfig = { ...userConfig };
          _userConfig.workspace.workspaceId = "own";
          _userConfig.workspace.workspaceEmail = "";
          updateUserConfigOnServer(_userConfig)
            .then((response) => {
              dispatch(updateUserConfig(_userConfig));
              setLoadingWorkspace("");
              manageWorkspaceDelete(client);
            })
            .catch((error) => {
              setLoadingWorkspace("");
              displayPrompt(
                "Sorry! Unable to delete workspace " + client.client.email,
                "error"
              );
            });
        } else {
          manageWorkspaceDelete(client);
        }
      })
      .catch((error) => {
        displayPrompt(
          "Sorry! Unable to delete workspace " + client.client.email,
          "error"
        );
      });
  };

  const manageWorkspaceDelete = (_client) => {
    let _activeClients = cloneObject(activeClients);
    let filtered = _activeClients.filter(
      (client) => client.client_id !== _client.client_id
    );
    dispatch(loadClients(filtered));

    let initClients = cloneObject(initData.clients);
    let initFiltered = initClients.filter(
      (initClient) => initClient.client_id !== _client.client_id
    );
    dispatch(updateClientsData(initFiltered));
    setDeletingWorkspace("");
    displayPrompt("Workspace " + _client.client.email + " deleted", "success");
    if (filtered.length === 1) {
      dispatch(setRecordLoading(true));
    }
  };

  const addDefaultWorkspace = (client) => {
    if (client.client_id === "own" && user.subscription_plan === "") {
      return false;
    }
    return true;
  };

  const closeConfirmationDialog = () => {
    setShowDeleteConfirm(false);
  };

  useEffect(() => {
    manageClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initData.clients]);

  return (
    <div>
      <Dialog
        fullScreen={matchesXS}
        maxWidth={false}
        open={true}
        onClose={handleDialogClose}
      >
        <DialogTitle
          style={{ borderBottom: "1px solid rgba(224, 224, 224, 1)" }}
        >
          <Typography style={{ fontSize: "20px", fontWeight: "bold" }}>
            Workspaces
          </Typography>
          <div className={classes.headerBtns}>
            <Tooltip title="About Workspace!">
              <IconButton
                color="primary"
                onClick={() => setVideoDialogOpen(true)}
                style={{ padding: 5 }}
              >
                <PlayCircleFilledIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Close">
              <IconButton
                onClick={handleDialogClose}
                aria-label="close"
                className={classes.closeButton}
                style={{ padding: 5 }}
              >
                <CloseIcon color="primary" />
              </IconButton>
            </Tooltip>
          </div>
        </DialogTitle>
        <DialogContent
          style={{
            minWidth: matchesSM ? "300px" : matchesMD ? "600px" : "600px",
            maxWidth: "600px",
            //height: "400px",
            marginTop: "10px",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              //justifyContent: "center",
            }}
          >
            <div style={{ width: "100%" }}>
              <Typography
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  marginBottom: 10,
                }}
              >
                Select Workspace
              </Typography>
              <TableContainer
                style={{
                  width: "100%",
                  border: "1px solid rgba(224, 224, 224, 1)",
                }}
              >
                <Table size="small" stickyHeader>
                  <TableBody>
                    {activeClients.map((client, index) => {
                      return (
                        addDefaultWorkspace(client) && (
                          <TableRow
                            key={index}
                            hover
                            selected={
                              userConfig.workspace.workspaceId ===
                              client.client_id
                            }
                          >
                            <TableCell>
                              {userConfig.workspace.workspaceId ===
                                client.client_id && (
                                <CheckCircleIcon
                                  color="primary"
                                  fontSize="small"
                                  style={{ marginTop: 4 }}
                                />
                              )}
                              {client.client.subscription_status.status ===
                                "canceled" &&
                                client.client_id !== "own" && (
                                  <ErrorOutlineIcon
                                    fontSize="small"
                                    style={{ marginTop: 4, color: "red" }}
                                  />
                                )}
                            </TableCell>
                            <TableCell
                              align="left"
                              style={{
                                width: "100%",
                                cursor:
                                  userConfig.workspace.workspaceId !==
                                  client.client_id
                                    ? "pointer"
                                    : "inherit",
                              }}
                              onClick={() => handleWorkspaceClick(client)}
                            >
                              {loadingWorkspace === client.client_id ? (
                                <CircularProgress size={16} color="primary" />
                              ) : (
                                <Tooltip
                                  arrow
                                  title={
                                    userConfig.workspace.workspaceId !==
                                    client.client_id
                                      ? "Select this workspace"
                                      : ""
                                  }
                                >
                                  <Typography style={{ fontSize: 14 }}>
                                    {client.client.email}{" "}
                                    <span style={{ color: "grey" }}>
                                      {client.client_id === "own"
                                        ? "(default)"
                                        : ""}
                                    </span>
                                  </Typography>
                                </Tooltip>
                              )}
                            </TableCell>
                            <TableCell>
                              {deletingWorkspace === client.client_id ? (
                                <CircularProgress
                                  size={16}
                                  color="primary"
                                  style={{ marginTop: 4 }}
                                />
                              ) : (
                                client.client_id !== "own" && (
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      handleWorkspaceDelete(client)
                                    }
                                  >
                                    <Delete color="inherit" fontSize="small" />
                                  </IconButton>
                                )
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
            {activeClients.length === 1 && (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: "80%",
                    marginTop: 30,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid rgba(224, 224, 224, 1)",
                  }}
                >
                  <Typography style={{ fontSize: 14, padding: 20 }}>
                    Currently you have only 1 workspace. People can invite you
                    as a collaborator where you can work on and switch between
                    more than one workspaces
                  </Typography>
                </div>
              </div>
            )}
            {pendingClients.length > 0 && (
              <div style={{ width: "100%", marginTop: 30 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <Typography
                    style={{
                      fontSize: 16,
                      fontWeight: "bold",
                      marginRight: 10,
                    }}
                  >
                    Notifications
                  </Typography>
                  <Badge badgeContent={pendingClients.length} color="secondary">
                    <NotificationsIcon fontSize="small" />
                  </Badge>
                </div>
                {pendingClients.map((client, index) => {
                  return (
                    <div
                      key={index}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "flex-start",
                      }}
                    >
                      <Typography
                        style={{
                          fontSize: 14,
                          flex: 1,
                          paddingRight: 10,
                          paddingTop: 6,
                        }}
                      >
                        <strong>{client.client.email}</strong> wants to add you
                        as a collaborator
                      </Typography>
                      <div
                        style={{
                          display: "flex",
                          width: "128px",
                          height: "36px",
                        }}
                      >
                        {handlingClientRequest === client.client_id ? (
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "center",
                              width: "130px",
                            }}
                          >
                            <CircularProgress size={24} color="primary" />
                          </div>
                        ) : (
                          <div style={{ display: "flex" }}>
                            <Button
                              onClick={(event) => handleClientAccept(client)}
                              className={classes.btnStyle}
                              color="primary"
                            >
                              Accept
                            </Button>
                            <Button
                              onClick={(event) => handleClientReject(client)}
                              className={classes.btnStyle}
                            >
                              Decline
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
        <DialogActions
          classes={{ root: classes.dialogActions }}
          style={{
            borderTop: "1px solid rgba(224, 224, 224, 1)",
            marginTop: 20,
          }}
        >
          <Button tabIndex={994} onClick={handleDialogClose} color="primary">
            Cancel
          </Button>
        </DialogActions>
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
      <Dialog
        style={{ zIndex: 1500 }}
        open={showDeleteConfirm}
        TransitionComponent={Transition}
        keepMounted
        onClose={closeConfirmationDialog}
      >
        <DialogTitle>Delete!</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this workspace?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeConfirmationDialog}>No</Button>
          <Button color="primary" onClick={confirmDelete}>
            Yes
          </Button>
        </DialogActions>
      </Dialog>
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            How to work with workspaces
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
              url="https://youtu.be/BYk1lY-Mp30"
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
