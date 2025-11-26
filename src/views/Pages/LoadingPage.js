import React, { useState } from "react";
import Typography from "@material-ui/core/Typography";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { useTheme, makeStyles } from "@material-ui/core/styles";
import firebase from "firebase/app";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import Divider from "@material-ui/core/Divider";
import "firebase/auth";
import { ThemeProvider } from "@material-ui/styles";
import "firebase/auth";

import SubscriptionPage from "./SubscriptionPage";

import styles from "assets/jss/proledger/views/workspaceStyle.js";

// store
import { useDispatch, useSelector } from "react-redux";
import {
  getFileList,
  getFileRecords,
  updateFileMetaData,
  getNotes,
  updateUserConfigOnServer,
  handleClientRequest,
} from "store/actions/api";
import {
  setFileList,
  setFileRecords,
  setRecordLoading,
  setFilesLoading,
  updateActivityTime,
  updateActiveMetaFile,
  updateFileMetaInStore,
  setActiveFilePermission,
  addNotes,
  updateActiveNoteId,
  updateUserConfig,
  showAdminAlert,
  loadClients,
  updateClientsData,
} from "store/actions";

//// icons
import CircularProgress from "@material-ui/core/CircularProgress";

import {
  filterWorkspaceFiles,
  checkFilePermission,
  cloneObject,
} from "processor/dataProcessor";

import mainTheme from "assets/jss/Theme";

const useStyles = makeStyles(styles);

export default function LoadingPage(props) {
  const user = useSelector((state) => state.user.data);
  const error = useSelector((state) => state.error);
  const initData = useSelector((state) => state.initData);
  const userConfig = useSelector((state) => state.userConfig);
  const clients = useSelector((state) => state.clients);
  const [logo] = React.useState(require("assets/img/logo.png"));
  const [loader] = React.useState(require("assets/img/loader.gif"));
  const [logo_small] = React.useState(require("assets/img/logo_small.png"));
  const [loadingMessage, setLoadingMessage] = useState("Loading");
  const [userSubscribed, setUserSubscribed] = useState(true);
  const [pendingInvitation, setPendingInvitation] = useState([]);
  const [showSubscription, setShowSubscription] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [handlingClientRequest, setHandlingClientRequest] = useState("");

  const dispatch = useDispatch();

  const theme = useTheme();
  const classes = useStyles();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const checkLoadingOptions = () => {
    try {
      const activeWorkspaceId = userConfig.workspace.workspaceId;
      const activeClient = clients.find(
        (client) => client.client_id === activeWorkspaceId
      );
      const userSubscribed =
        user !== "unlisted" && user.subscription_plan !== "" ? true : false;
      if (activeClient) {
        if (userSubscribed && activeWorkspaceId === "own") {
          ///// load files
          setUserSubscribed(true);
          loadFiles(activeClient);
        } else if (
          activeWorkspaceId !== "own" &&
          activeClient.client.subscription_status.status !== "canceled"
        ) {
          ///// load files
          setUserSubscribed(true);
          loadFiles(activeClient);
        } else if (userSubscribed) {
          ///// switch to default workspace
          switchToDefaultWorkspace();
        } else if (clients.length > 1) {
          handleNextAvailableClient();
        } else {
          handleShowSubscription();
        }
      } else {
        if (userSubscribed) {
          switchToDefaultWorkspace();
        } else if (clients.length > 1) {
          handleNextAvailableClient();
        } else {
          handleShowSubscription();
        }
      }
    } catch (error) {
      alert("Error code: 894524");
      console.error("Error code: 894524");
    }
  };

  const switchToDefaultWorkspace = () => {
    switchWorkspace(
      {
        client_id: "own",
        client: {
          email: firebase.auth().currentUser.email,
          subscription_type: "expanded",
          subscription_status: { status: "active" },
        },
      },
      true
    );
  };

  const handleNextAvailableClient = () => {
    try {
      let nextClient = clients.find(
        (_client) =>
          _client.client_id !== "own" &&
          _client.client.subscription_status.status !== "canceled"
      );
      if (nextClient) {
        ////// switch to next client
        switchWorkspace(nextClient, true);
      } else {
        ///// show subscription
        handleShowSubscription();
      }
    } catch (error) {
      alert("Error code: 894528");
      console.error("Error code: 894528");
    }
  };

  const handleShowSubscription = () => {
    try {
      let pClients = [];
      if (initData) {
        if (initData.clients) {
          pClients = initData.clients.filter(
            (client) => client.status === "pending"
          );
        }
      }
      setPendingInvitation(pClients);
      if (pClients.length === 0) {
        setShowSubscription(true);
      } else {
        setShowSubscription(false);
      }
      setUserSubscribed(false);
    } catch (error) {
      alert("Error code: 894527");
      console.error("Error code: 894527");
    }
  };

  ///////////////////////

  const loadFiles = (activeClient) => {
    try {
      dispatch(setFilesLoading(true));
      setLoadingMessage("Loading Files");

      getFileList().then((fileResponse) => {
        if (userConfig.workspace.workspaceId !== "own") {
          loadNotes();
        }
        let fileList = fileResponse.data;
        let activeFile = fileList.find(
          (file) => file.file_id === userConfig.activeFileId
        );
        dispatch(
          setFileList(filterWorkspaceFiles(fileList, activeClient), activeFile)
        );
        if (activeFile) {
          const editable = checkFilePermission(
            userConfig.workspace.workspaceId,
            clients,
            activeFile.file_id
          );
          dispatch(setActiveFilePermission(editable));
          if (initData.fileData) {
            dispatch(
              setFileRecords(
                initData.fileData.records,
                initData.fileData.setup,
                user.customer_id
              )
            );
            resetSetStateVariables(activeFile);
          } else {
            getFileRecords(activeFile.file_id)
              .then((response) => {
                if (response.data.success) {
                  dispatch(
                    setFileRecords(
                      response.data.records,
                      response.data.setup,
                      user.customer_id
                    )
                  );
                  resetSetStateVariables(activeFile);
                } else {
                  //console.log("error");
                  //displaySnackbar("error", "error updating records");
                  //setRecordsUpdating(false);
                }
              })
              .catch((error) => {
                //console.log(error.message);
                //setRecordsUpdating(false);
                //displaySnackbar("error", error.message);
              });
          }
        } else {
          resetSetStateVariables(activeFile);
        }
      });
    } catch (error) {
      alert("Error code: 894525");
      console.error("Error code: 894525");
    }
  };

  const loadNotes = () => {
    getNotes().then((response) => {
      dispatch(addNotes(response.data.data));
      dispatch(updateActiveNoteId(response.data.activeNoteId));
    });
  };

  const switchWorkspace = (client, showPrompt) => {
    try {
      setUserSubscribed(true);
      let revokedEmail = userConfig.workspace.workspaceEmail;
      let _userConfig = { ...userConfig };
      _userConfig.workspace.workspaceId = client.client_id;
      _userConfig.activeFileId = "";
      _userConfig.workspace.workspaceEmail = client.client.email;
      _userConfig.workspace.clientSubscriptionType =
        client.client.subscription_type;
      _userConfig.workspace.clientSubscriptionStatus =
        client.client.subscription_status.status;
      dispatch(updateUserConfig(_userConfig));
      updateUserConfigOnServer(_userConfig)
        .then((response) => {
          loadClientFiles(revokedEmail, showPrompt, client);
        })
        .catch((error) => {
          //displayPrompt("Sorry! Unable to switch workspace", "error");
        });
    } catch (error) {
      alert("Error code: 894526");
      console.error("Error code: 894526");
    }
  };

  const loadClientFiles = (revokedEmail, showPrompt, client) => {
    getFileList().then((response) => {
      let filteredFiles = filterWorkspaceFiles(response.data, client);
      dispatch(setFileList(filteredFiles, null));
      dispatch(setRecordLoading(false));
      dispatch(setFilesLoading(false));

      if (showPrompt) {
        let msg =
          client.client.email === ""
            ? " is revoked. You are switched to your default workspace"
            : " is revoked. You are switched to workspace " +
              client.client.email;
        dispatch(
          showAdminAlert(
            true,
            "Your collaboration with " + revokedEmail + msg,
            "Collaboration revoked"
          )
        );
      }

      navigateTo("/admin/file-explorer");
    });
  };

  const navigateTo = (path) => {
    props.history.push({
      pathname: path,
    });
  };

  const resetSetStateVariables = (activeFile) => {
    if (activeFile) {
      updateFileMetaData(activeFile).then((metaResponse) => {
        dispatch(updateFileMetaInStore(activeFile));
        dispatch(
          updateActivityTime(
            activeFile.lastActivity
              ? activeFile.lastActivity
              : new Date().getTime()
          )
        );
        dispatch(updateActiveMetaFile(activeFile));

        dispatch(setRecordLoading(false));
        dispatch(setFilesLoading(false));
      });

      //dispatch(logFileLastUpdate(activeFile));
    } else {
      dispatch(setRecordLoading(false));
      dispatch(setFilesLoading(false));
    }
  };

  const handleClientAccept = (client) => {
    try {
      setHandlingClientRequest(client.client_id);
      handleClientRequest(client.client_id, "active")
        .then((response) => {
          setHandlingClientRequest("");

          //// setting pending clients
          removeFromPending(client, "accept");
          switchWorkspace(client);
          //// setting active clients
          let _activeClients = cloneObject(clients);
          _activeClients.push(response.data.client);
          dispatch(loadClients(_activeClients));
        })
        .catch((error) => {
          setHandlingClientRequest("");
          //console.log(error.response);
        });
    } catch (error) {
      alert("Error code: 894529");
      console.error("Error code: 894529");
    }
  };

  const handleClientReject = (client) => {
    try {
      setHandlingClientRequest(client.client_id);
      handleClientRequest(client.client_id, "rejected")
        .then((response) => {
          setHandlingClientRequest("");
          removeFromPending(client, "reject");
        })
        .catch((error) => {
          setHandlingClientRequest("");
          //console.log(error.response);
        });
    } catch (error) {
      alert("Error code: 894530");
      console.error("Error code: 894530");
    }
  };

  const removeFromPending = (client, requestType) => {
    try {
      let pClients = [...pendingInvitation];
      pClients = pClients.filter(
        (_client) => _client.client_id !== client.client_id
      );
      setPendingInvitation(pClients);

      if (pClients.length === 0 && requestType === "reject") {
        setShowSubscription(true);
        setUserSubscribed(false);
      }
      /////////
      let initClients = cloneObject(initData.clients);
      for (var i = 0; i < initClients.length; i++) {
        if (initClients[i].client_id === client.client_id) {
          initClients[i].status = "active";
        }
      }

      dispatch(updateClientsData(initClients));
    } catch (error) {
      alert("Error code: 894531");
      console.error("Error code: 894531");
    }
  };

  const singOutUser = () => {
    firebase.auth().signOut();
  };

  const resendVerificationEmail = () => {
    setSendingEmail(true);
    var actionCodeSettings = {
      url:
        "https://app.pro-ledger.com/auth/login-page?email=" +
        firebase.auth().currentUser.email,
    };
    firebase
      .auth()
      .currentUser.sendEmailVerification(actionCodeSettings)
      .then((response) => {
        setSendingEmail(false);
      });
  };

  React.useEffect(() => {
    if (user) {
      checkLoadingOptions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  React.useEffect(() => {
    if (error.length > 0) {
      //console.log("error: ", error[0].message);
      setLoadingMessage(error[0].message);
    }
  }, [error]);

  return (
    <ThemeProvider theme={mainTheme}>
      <div
        style={{
          width: "100%",
          height: "calc(100vh)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
        }}
      >
        {userSubscribed ? (
          <div
            style={{
              width: "100%",
              height: "100%",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
              display: "flex",
            }}
          >
            <img
              src={matchesXS || matchesSM ? logo_small : logo}
              alt="logo"
              style={{ width: matchesXS || matchesSM ? "250px" : "400px" }}
            />
            <Typography style={{ marginTop: "50px", fontSize: "20px" }}>
              {loadingMessage}
            </Typography>
            <img src={loader} style={{ marginTop: "30px" }} alt="loader" />
          </div>
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
            }}
          >
            <div style={{ width: "100%", height: "90px" }}>
              <Grid container style={{ width: "100%", height: "100%" }}>
                <Grid item xs={4}>
                  <img
                    src={logo_small}
                    alt="logo"
                    style={{
                      width: "200px",
                      marginTop: "20px",
                      marginLeft: "20px",
                    }}
                  />
                </Grid>
                <Grid
                  item
                  container
                  xs={8}
                  justify="flex-end"
                  alignItems="center"
                  spacing={1}
                >
                  <Grid
                    item
                    style={{
                      display: matchesSM || matchesXS ? "none" : "inherit",
                    }}
                  >
                    <Typography style={{ fontWeight: "lighter" }}>
                      Welcome:{" "}
                      {firebase.auth().currentUser
                        ? firebase.auth().currentUser.displayName
                          ? firebase.auth().currentUser.displayName
                          : firebase.auth().currentUser.email
                        : ""}
                    </Typography>
                  </Grid>
                  <Grid item>
                    <Button
                      color="primary"
                      variant="outlined"
                      onClick={() => singOutUser()}
                    >
                      Log out
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
            </div>
            <div
              style={{
                display: "flex",
                width: "100%",
                height: "calc(100vh - 90px)",
                alignItems:
                  firebase.auth().currentUser &&
                  firebase.auth().currentUser.emailVerified
                    ? "center"
                    : "start",
                justifyContent: "center",
              }}
            >
              {/* SUBSCRIPTION PAGE => Show when user is verified */}
              <div
                style={{
                  maxWidth: "800px",
                  maxHeight: "430px",
                  margin: 10,
                  display:
                    firebase.auth().currentUser &&
                    firebase.auth().currentUser.emailVerified
                      ? "flex"
                      : "none",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Typography
                  style={{
                    fontWeight: "lighter",
                    marginBottom: "20px",
                    display: matchesSM || matchesXS ? "inherit" : "none",
                  }}
                >
                  Welcome:{" "}
                  {firebase.auth().currentUser
                    ? firebase.auth().currentUser.displayName
                      ? firebase.auth().currentUser.displayName
                      : firebase.auth().currentUser.email
                    : ""}
                </Typography>
                {showSubscription ? (
                  <SubscriptionPage></SubscriptionPage>
                ) : (
                  pendingInvitation.map((client, index) => {
                    return (
                      <div
                        key={index}
                        style={{
                          marginLeft: "20px",
                          marginRight: "20px",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-start",
                        }}
                      >
                        <Typography
                          style={{
                            flex: 1,
                            paddingLeft: 5,
                            paddingRight: 10,
                            paddingTop: 6,
                            fontSize: 20,
                          }}
                        >
                          <strong>{client.client.email}</strong> wants to add
                          you as a collaborator
                        </Typography>
                        <div
                          style={{
                            display: "flex",
                            marginTop: 10,
                          }}
                        >
                          {handlingClientRequest === client.client_id ? (
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                                //width: "130px",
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
                                style={{ fontSize: 16 }}
                              >
                                Accept
                              </Button>
                              <Button
                                onClick={(event) => handleClientReject(client)}
                                className={classes.btnStyle}
                                style={{ fontSize: 16 }}
                              >
                                Decline
                              </Button>
                            </div>
                          )}
                        </div>
                        {pendingInvitation.length > 1 &&
                          index < pendingInvitation.length - 1 && (
                            <Divider
                              style={{
                                height: "1px",
                                width: "100%",
                                marginTop: 10,
                                marginBottom: 10,
                              }}
                              orientation="horizontal"
                            />
                          )}
                      </div>
                    );
                  })
                )}
              </div>
              {/* USER VARIFICATION =>  Show if user is not varified */}
              <div
                style={{
                  maxWidth: "940px",
                  maxHeight: "430px",
                  margin: 20,
                  marginTop: "100px",
                  display:
                    firebase.auth().currentUser &&
                    firebase.auth().currentUser.emailVerified
                      ? "none"
                      : "flex",
                  flexDirection: "column",
                }}
              >
                <Typography
                  color="primary"
                  style={{
                    fontWeight: "bold",
                    fontSize: "30px",
                  }}
                >
                  Welcome,{" "}
                  {/* {firebase.auth().currentUser
                    ? firebase.auth().currentUser.displayName
                      ? firebase.auth().currentUser.displayName
                      : firebase.auth().currentUser.email
                    : ""} */}
                </Typography>
                <Typography
                  style={{
                    fontSize: "24px",
                    marginTop: "20px",
                    fontWeight: "bold",
                  }}
                >
                  Thanks for getting started with Pro Ledger. You are just one
                  step away for signing up.
                </Typography>
                <Typography
                  style={{
                    fontSize: "24px",
                    marginTop: "20px",
                    fontWeight: "bold",
                  }}
                >
                  Please follow the link sent to your email address "
                  {firebase.auth().currentUser
                    ? firebase.auth().currentUser.email
                    : ""}
                  " for verification
                </Typography>
                <div
                  style={{
                    marginTop: "20px",
                    display: "flex",
                    height: "30px",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    color="primary"
                    style={{
                      fontStyle: "italic",
                      fontSize: "20px",
                    }}
                  >
                    Did not receive verification email?
                  </Typography>
                  <Button
                    color="primary"
                    variant="contained"
                    disableElevation
                    style={{ marginLeft: "10px" }}
                    onClick={() => resendVerificationEmail()}
                  >
                    {sendingEmail && (
                      <i
                        className="fa fa-refresh fa-spin"
                        style={{ marginRight: "5px" }}
                      />
                    )}
                    {sendingEmail && <span>Sending</span>}
                    {!sendingEmail && <span>Resend</span>}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ThemeProvider>
  );
}
