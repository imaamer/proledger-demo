import React, { useState } from "react";
import IconButton from "@material-ui/core/IconButton";
import TextField from "@material-ui/core/TextField";
import Grid from "@material-ui/core/Grid";
import InputAdornment from "@material-ui/core/InputAdornment";
//import useMediaQuery from "@material-ui/core/useMediaQuery";
import Button from "@material-ui/core/Button";
import firebase from "firebase/app";
import "firebase/auth";

///// icons
import CircularProgress from "@material-ui/core/CircularProgress";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";

import MuiAlert from "@material-ui/lab/Alert";
import Snackbar from "@material-ui/core/Snackbar";

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function PasswordManagement(props) {
  const { classes } = props;
  //const theme = useTheme();
  //const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarType, setSnackbarType] = useState("error");
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetingPassword, setResetingPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [confirmResetPassword, setConfirmResetPassword] = useState("");

  const handleOldPasswordChange = (event) => {
    setOldPassword(event.target.value);
  };

  const handleResetPasswordChange = (event) => {
    setResetPassword(event.target.value);
  };

  const handleConfirmResetPasswordChange = (event) => {
    setConfirmResetPassword(event.target.value);
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const onCheckResetKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSendClick();
    }
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  const handleSendClick = () => {
    if (oldPassword === "") {
      displaySnackbar("error", "Please enter old password");
    } else if (resetPassword === "") {
      displaySnackbar("error", "Please enter new password");
    } else if (confirmResetPassword === "") {
      displaySnackbar("error", "Please enter confirm new password");
    } else if (resetPassword !== confirmResetPassword) {
      displaySnackbar("error", "Passwords do not match");
    } else {
      sendToResetPassword();
    }
  };

  const displaySnackbar = (type, message) => {
    setSnackbarType(type);
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const sendToResetPassword = () => {
    setResetingPassword(true);
    firebase
      .auth()
      .signInWithEmailAndPassword(
        firebase.auth().currentUser.email,
        oldPassword
      )
      .then(() => {
        firebase
          .auth()
          .currentUser.updatePassword(resetPassword)
          .then(() => {
            displaySnackbar("success", "New password is set");
            setResetingPassword(false);
            handleResetDialogClose();
          })
          .catch((error) => {
            displaySnackbar("error", error.message);
            setResetingPassword(false);
          });
      })
      .catch((error) => {
        let oldPasswordError = error.message;
        if (
          error.message ===
          "The password is invalid or the user does not have a password."
        ) {
          oldPasswordError = "Old password is incorrect";
        }
        displaySnackbar("error", oldPasswordError);
        setResetingPassword(false);
      });

    ///////
  };

  const handleResetDialogClose = () => {
    setResetingPassword(false);
    setResetPassword("");
    setConfirmResetPassword("");
    setOldPassword("");
  };

  return (
    <div>
      <Grid
        container
        style={{ height: "100%", paddingBottom: "10px" }}
        justify="center"
        spacing={2}
        direction="column"
      >
        <Grid item lg={12}>
          <TextField
            type={showPassword ? "text" : "password"}
            variant="outlined"
            InputProps={{
              style: { fontSize: "14px" },
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    disableRipple
                    style={{ backgroundColor: "transparent", padding: 0 }}
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            InputLabelProps={{
              className: classes.selectLabel,
            }}
            autoFocus
            label="Old Password"
            margin="dense"
            fullWidth
            value={oldPassword}
            onChange={(event) => handleOldPasswordChange(event)}
            onKeyDown={(event) => onCheckResetKeyDown(event)}
          />
        </Grid>
        <Grid item lg={12}>
          <TextField
            type={showPassword ? "text" : "password"}
            variant="outlined"
            InputProps={{
              style: { fontSize: "14px" },
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    disableRipple
                    style={{ backgroundColor: "transparent", padding: 0 }}
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            InputLabelProps={{
              className: classes.selectLabel,
            }}
            label="New Password"
            margin="dense"
            fullWidth
            value={resetPassword}
            onChange={(event) => handleResetPasswordChange(event)}
            onKeyDown={(event) => onCheckResetKeyDown(event)}
          />
        </Grid>
        <Grid item lg={12}>
          <TextField
            type={showPassword ? "text" : "password"}
            variant="outlined"
            InputProps={{
              style: { fontSize: "14px" },
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    disableRipple
                    style={{ backgroundColor: "transparent", padding: 0 }}
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            InputLabelProps={{
              className: classes.selectLabel,
            }}
            label="Confirm New Password"
            margin="dense"
            fullWidth
            value={confirmResetPassword}
            onChange={(event) => handleConfirmResetPasswordChange(event)}
            onKeyDown={(event) => onCheckResetKeyDown(event)}
          />
        </Grid>
        <Grid item xs={12}>
          <div style={{ position: "relative", width: "100%" }}>
            <Button
              disableElevation
              onClick={handleSendClick}
              color="primary"
              style={{ height: "50px" }}
              variant="contained"
              fullWidth
            >
              {resetingPassword ? "" : "Submit"}
            </Button>
            {resetingPassword && (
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
