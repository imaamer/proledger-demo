import React, { useState } from "react";
import TextField from "@material-ui/core/TextField";
import Grid from "@material-ui/core/Grid";
import Typography from "@material-ui/core/Typography";
//import useMediaQuery from "@material-ui/core/useMediaQuery";
import Button from "@material-ui/core/Button";
import firebase from "firebase/app";
import "firebase/auth";
import LinearProgress from "@material-ui/core/LinearProgress";

///// icons
import CheckCircleOutlineIcon from "@material-ui/icons/CheckCircleOutline";
import CircularProgress from "@material-ui/core/CircularProgress";

import MuiAlert from "@material-ui/lab/Alert";
import Snackbar from "@material-ui/core/Snackbar";

import { generateOTP, changeEmail } from "store/actions/api";

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function EmailManagement(props) {
  const { screenMode, setScreenMode, classes } = props;
  //const theme = useTheme();
  //const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarType, setSnackbarType] = useState("error");
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [generatingOTP, setGeneratingOTP] = useState(false);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [signoutAck, setSignoutAck] = useState(false);

  const [otp1, setOtp1] = useState("");
  const [otp2, setOtp2] = useState("");

  const getOTP = () => {
    if (newEmail === "") {
      displaySnackbar("error", "Please enter new email address");
    } else if (!verifyEmail(newEmail)) {
      displaySnackbar("error", "Invalid email address");
    } else if (
      firebase.auth().currentUser &&
      firebase.auth().currentUser.email.toLowerCase() === newEmail.toLowerCase()
    ) {
      displaySnackbar("error", "You are already using this Email");
    } else {
      setGeneratingOTP(true);
      generateOTP(newEmail)
        .then((response) => {
          setGeneratingOTP(false);
          setScreenMode("otp");
          //console.log(response.data);
        })
        .catch((error) => {
          setGeneratingOTP(false);
          //console.log(error.response);
        });
    }
  };

  const onCheckResetKeyDown = (event) => {
    if (event.key === "Enter") {
      getOTP();
    }
  };

  const onCheckOTPKeyDown = (event) => {
    if (event.key === "Enter") {
      sendOTP();
    }
  };

  const verifyEmail = (value) => {
    var emailRex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    if (emailRex.test(value)) {
      return true;
    }
    return false;
  };

  const sendOTP = () => {
    if (otp1 === "" && otp2 === "") {
      displaySnackbar("error", "Please enter OTP1 and OTP2");
    } else if (otp1 === "") {
      displaySnackbar("error", "Please enter OTP1");
    } else if (otp2 === "") {
      displaySnackbar("error", "Please enter OTP2");
    } else {
      setSendingOTP(true);
      changeEmail(newEmail, otp1, otp2)
        .then((response) => {
          displaySnackbar("success", response.data.message);
          setSendingOTP(false);
          setScreenMode("logout");
        })
        .catch((error) => {
          displaySnackbar("error", error.response.data.message);
          //console.log("otp error: ", error.response);
          setSendingOTP(false);
        });
    }
  };

  const handleChangeInOTP1 = (event) => {
    setOtp1(event.target.value);
  };

  const handleChangeInOTP2 = (event) => {
    setOtp2(event.target.value);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const displaySnackbar = (type, message) => {
    setSnackbarType(type);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const handleNewEmailChange = (event) => {
    setNewEmail(event.target.value);
  };

  const continueClickHandler = () => {
    setSignoutAck(true);
  };

  React.useEffect(() => {
    if (screenMode === "logout" && signoutAck) {
      setTimeout(() => {
        firebase.auth().signOut();
      }, 2000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenMode, signoutAck]);

  return (
    <div style={{ width: "100%" }}>
      {screenMode === "email" && (
        <Grid
          container
          style={{ height: "100%", width: "100%", paddingBottom: "10px" }}
          justify="center"
          spacing={2}
          direction="column"
        >
          <Grid item xs={12}>
            <div>
              <Typography style={{ marginBottom: "10px" }}>
                We will send you OTP (One Time Password) to your current and new
                email address for verification.
              </Typography>
              <Typography
                style={{
                  color: "#009444",
                }}
              >
                * You will be required to signout and create new password after
                changing email address
              </Typography>
            </div>
          </Grid>
          <Grid item xs={12}>
            <TextField
              type={"text"}
              variant="outlined"
              InputProps={{
                style: { fontSize: "14px" },
              }}
              InputLabelProps={{
                className: classes.selectLabel,
              }}
              autoFocus
              label="New Email"
              margin="dense"
              fullWidth
              value={newEmail}
              onChange={handleNewEmailChange}
              onKeyDown={(event) => onCheckResetKeyDown(event)}
            />
          </Grid>
          <Grid item xs={12}>
            <div style={{ position: "relative", width: "100%" }}>
              <Button
                disableElevation
                onClick={getOTP}
                color="primary"
                style={{ height: "50px" }}
                variant="contained"
                fullWidth
              >
                {generatingOTP ? "" : "Submit"}
              </Button>
              {generatingOTP && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CircularProgress
                    size={24}
                    //color="secondary"
                    classes={{ colorPrimary: classes.loader }}
                  />
                </div>
              )}
            </div>
          </Grid>
        </Grid>
      )}
      {screenMode === "otp" && (
        <Grid
          container
          style={{ height: "100%", width: "100%", paddingBottom: "10px" }}
          justify="center"
          spacing={2}
          direction="column"
        >
          <Grid item xs={12}>
            <div>
              <Typography
                style={{
                  color: "#009444",
                  fontSize: "20px",
                  fontWeight: "bold",
                }}
              >
                Verification
              </Typography>
              <div style={{ display: "flex" }}>
                <Typography style={{ fontSize: "14px" }}>
                  We have sent you OTP to your email address{" "}
                  <strong>
                    {firebase.auth().currentUser &&
                      firebase.auth().currentUser.email}{" "}
                  </strong>
                  and <strong>{newEmail}</strong>
                </Typography>
              </div>
            </div>
          </Grid>
          <Grid item xs={12} style={{ paddingBottom: 0 }}>
            <Typography>
              Enter OTP sent to{" "}
              {firebase.auth().currentUser && firebase.auth().currentUser.email}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <TextField
              type={"text"}
              variant="outlined"
              InputProps={{
                style: { fontSize: "14px" },
              }}
              InputLabelProps={{
                className: classes.selectLabel,
              }}
              autoFocus
              label="OTP 1"
              margin="dense"
              fullWidth
              value={otp1}
              onChange={handleChangeInOTP1}
              onKeyDown={(event) => onCheckOTPKeyDown(event)}
            />
          </Grid>
          <Grid item xs={12} style={{ paddingBottom: 0 }}>
            <Typography style={{ marginTop: "10px" }}>
              Enter OTP sent to {newEmail}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <TextField
              type={"text"}
              variant="outlined"
              InputProps={{
                style: { fontSize: "14px" },
              }}
              InputLabelProps={{
                className: classes.selectLabel,
              }}
              label="OTP 2"
              margin="dense"
              fullWidth
              value={otp2}
              onChange={handleChangeInOTP2}
              onKeyDown={(event) => onCheckOTPKeyDown(event)}
            />
          </Grid>
          <Grid item xs={12}>
            <div style={{ position: "relative", width: "100%" }}>
              <Button
                disableElevation
                onClick={sendOTP}
                color="primary"
                style={{ height: "50px" }}
                variant="contained"
                fullWidth
              >
                {sendingOTP ? "" : "Submit"}
              </Button>
              {sendingOTP && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CircularProgress
                    size={24}
                    //color="secondary"
                    classes={{ colorPrimary: classes.loader }}
                  />
                </div>
              )}
            </div>
          </Grid>
        </Grid>
      )}
      {screenMode === "logout" && (
        <Grid
          container
          style={{ width: "100%", paddingBottom: "10px" }}
          justify="center"
          //alignItems="center"
        >
          {signoutAck ? (
            <Grid item xs={12}>
              <div>
                <Typography>Signing Out ...</Typography>
                <LinearProgress color="secondary" />
              </div>
            </Grid>
          ) : (
            <Grid item xs={12}>
              <div>
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-start",
                    alignItems: "center",
                    marginBottom: "10px",
                  }}
                >
                  <CheckCircleOutlineIcon color="secondary" />
                  <Typography
                    style={{
                      color: "#a4c336",
                      fontSize: "20px",
                      fontWeight: "bold",
                      marginLeft: "10px",
                    }}
                  >
                    Transferred!
                  </Typography>
                </div>
                <Typography style={{ marginBottom: "10px" }}>
                  Successfully transferred to email address{" "}
                  <strong>{newEmail}</strong>.
                </Typography>
                <Typography>
                  You will need to signin with new email address and new
                  password after signed out automatically.
                </Typography>
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <Button onClick={continueClickHandler} color="primary">
                    Press to continue..
                  </Button>
                </div>
              </div>
            </Grid>
          )}
        </Grid>
      )}
      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={handleSnackbarClose}
        style={{ zIndex: 2000 }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarType}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </div>
  );
}
