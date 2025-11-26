import React, { useState } from "react";

import firebase from "firebase/app";
import "firebase/auth";
import "firebase/analytics";
// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";
import InputAdornment from "@material-ui/core/InputAdornment";
import Icon from "@material-ui/core/Icon";
import Button from "@material-ui/core/Button";
import Grid from "@material-ui/core/Grid";
import IconButton from "@material-ui/core/IconButton";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogActions from "@material-ui/core/DialogActions";
import { ThemeProvider } from "@material-ui/styles";
import TextField from "@material-ui/core/TextField";
import Typography from "@material-ui/core/Typography";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";

// @material-ui/icons
import Email from "@material-ui/icons/Email";
// import LockOutline from "@material-ui/icons/LockOutline";

// core components
import CustomInput from "components/CustomInput/CustomInput.js";
import Card from "components/Card/Card.js";
import CardBody from "components/Card/CardBody.js";
import CardHeader from "components/Card/CardHeader.js";
import CardFooter from "components/Card/CardFooter.js";
import { Redirect } from "react-router-dom";
import styles from "assets/jss/proledger/views/loginPageStyle.js";
import { useSelector } from "react-redux";
import customTheme from "assets/jss/Theme";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";

///// icons
import CloseIcon from "@material-ui/icons/Close";
import CircularProgress from "@material-ui/core/CircularProgress";

const useStyles = makeStyles(styles);

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function LoginPage() {
  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));
  const user = useSelector((state) => state.user.data);
  const userLoading = useSelector((state) => state.user.loading);
  //const isUserLoading = useSelector((state) => state.user.loading);
  const [cardAnimaton, setCardAnimation] = React.useState("cardHidden");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passowordResetOpen, setPassowordResetOpen] = useState(false);
  const [emailForReset, setEmailForReset] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("error");
  const [showPassword, setShowPassword] = useState(false);

  React.useEffect(() => {
    let id = setTimeout(() => {
      setCardAnimation("");
    }, 700);

    return function cleanup() {
      window.clearTimeout(id);
    };
  });
  const googleLogin = () => {
    setErrorText("");
    var provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: "select_account",
    });
    firebase
      .auth()
      .signInWithPopup(provider)
      .catch(function (error) {
        var errorMessage = error.message;
        setErrorText(errorMessage);
      });
  };

  const signIn = () => {
    setLoading(true);
    firebase
      .auth()
      .signInWithEmailAndPassword(email, password)
      .then(() => {})
      .catch((error) => {
        setLoading(false);
        setErrorText(error.message);
      });
  };

  const checkUser = () => {
    if (user === null && !userLoading) {
      return <Redirect to="/auth/login-page" />;
    } else {
      return <Redirect to="/admin" />;
    }
  };

  const checkKeyDown = (event) => {
    if (event.key === "Enter") {
      signIn();
    }
  };

  const handleDialogClose = () => {
    setPassowordResetOpen(false);
  };

  const handleConfirmDialogClose = () => {
    setEmailSent(false);
    setEmailForReset("");
  };

  const handleResetPasswordChange = (event) => {
    setEmailForReset(event.target.value);
  };

  const prepareForResetPassword = () => {
    if (emailForReset === "") {
      displaySnackbar("error", "Please enter email address");
    } else {
      sendForResetPassword();
    }
  };

  const onCheckResetKeyDown = (event) => {
    if (event.key === "Enter") {
      prepareForResetPassword();
    }
  };

  const sendForResetPassword = () => {
    setPassowordResetOpen(true);
    setSendingEmail(true);
    var actionCodeSettings = {
      url: "https://app.pro-ledger.com/auth/login-page?email=" + emailForReset,
      //url: "http://localhost:3000/?email=" + emailForReset,
    };
    firebase
      .auth()
      .sendPasswordResetEmail(emailForReset, actionCodeSettings)
      .then((response) => {
        setSendingEmail(false);
        handleDialogClose();
        setEmailSent(true);
      })
      .catch((error) => {
        setSendingEmail(false);
        displaySnackbar("error", error.message);
      });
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

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const classes = useStyles();
  return (
    <ThemeProvider theme={customTheme}>
      <div className={classes.container}>
        {checkUser()}
        <Grid container justify="center">
          <Grid item xs={12} sm={6} md={4}>
            <form>
              <Card login className={classes[cardAnimaton]}>
                <CardHeader
                  className={`${classes.cardHeader} ${classes.textCenter}`}
                  color="primary"
                >
                  <h4 className={classes.cardTitle}>Log in</h4>
                  <div className={classes.socialLine}>
                    {["fab fa-google-plus"].map((prop, key) => {
                      return (
                        <Button
                          style={{ backgroundColor: "transparent" }}
                          disableRipple
                          key={key}
                          className={classes.customButtonClass}
                          onClick={() => googleLogin()}
                        >
                          <i className={prop} />
                        </Button>
                      );
                    })}
                  </div>
                </CardHeader>
                <CardBody>
                  <CustomInput
                    labelText="Email..."
                    id="email"
                    autoFocus
                    formControlProps={{
                      fullWidth: true,
                    }}
                    inputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <Email className={classes.inputAdornmentIcon} />
                        </InputAdornment>
                      ),
                      onChange: (event) => {
                        setEmail(event.target.value);
                      },
                      onKeyDown: (event) => {
                        checkKeyDown(event);
                      },
                    }}
                  />
                  <CustomInput
                    labelText="Password"
                    id="password"
                    formControlProps={{
                      fullWidth: true,
                    }}
                    inputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <Icon className={classes.inputAdornmentIcon}>
                            lock_outline
                          </Icon>
                        </InputAdornment>
                      ),
                      onChange: (event) => {
                        setPassword(event.target.value);
                      },
                      type: showPassword ? "text" : "password",
                      autoComplete: "off",

                      onKeyDown: (event) => {
                        checkKeyDown(event);
                      },
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      marginTop: "-10px",
                    }}
                  >
                    <label
                      style={{ color: "#a4c336", cursor: "pointer" }}
                      onClick={() => handleShowPassword()}
                    >
                      {showPassword ? "Hide Password" : "Show Password"}
                    </label>
                    <label
                      className={classes.errorText}
                      style={{ marginTop: "10px" }}
                    >
                      {errorText}
                    </label>
                  </div>
                </CardBody>
                <CardFooter>
                  <div
                    style={{ width: "100%" }}
                    className={classes.justifyContentCenter}
                  >
                    <Button
                      color="primary"
                      //simple
                      fullWidth
                      disableElevation
                      variant="contained"
                      onClick={() => signIn()}
                      style={{ width: "100%" }}
                    >
                      {loading && (
                        <i
                          className="fa fa-refresh fa-spin"
                          style={{ marginRight: "5px" }}
                        />
                      )}
                      {loading && <span>Logging In</span>}
                      {!loading && <span>Next</span>}
                    </Button>
                    <Button
                      onClick={() => setPassowordResetOpen(true)}
                      classes={{ root: classes.loginBtn }}
                      fullWidth
                      disableFocusRipple
                    >
                      Forgot Password?
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </form>
          </Grid>
        </Grid>
        {passowordResetOpen && (
          <Dialog
            fullScreen={matchesSM}
            open={passowordResetOpen}
            onClose={handleDialogClose}
          >
            <DialogTitle>
              Reset Password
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
            <DialogContent style={{ minWidth: matchesSM ? "300px" : "600px" }}>
              <Grid
                container
                style={{ height: "100%" }}
                justify="center"
                spacing={2}
                direction="column"
              >
                <Grid item lg={12}>
                  <TextField
                    variant="outlined"
                    InputProps={{
                      style: { fontSize: "14px" },
                    }}
                    InputLabelProps={{
                      className: classes.selectLabel,
                    }}
                    autoFocus
                    label="Enter Email"
                    margin="dense"
                    fullWidth
                    value={emailForReset}
                    onChange={handleResetPasswordChange}
                    onKeyDown={(event) => onCheckResetKeyDown(event)}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions style={{ marginTop: "10px" }}>
              <Button onClick={handleDialogClose} color="primary">
                Cancel
              </Button>
              <div style={{ position: "relative" }}>
                <Button
                  onClick={prepareForResetPassword}
                  color="primary"
                  style={{ height: "35px" }}
                >
                  {!sendingEmail ? "Send Email" : ""}
                </Button>
                {sendingEmail && (
                  <CircularProgress
                    size={24}
                    color="primary"
                    style={{ position: "absolute", left: "15px", top: "5px" }}
                    //classes={{ colorPrimary: classes.setupLoader }}
                  />
                )}
              </div>
            </DialogActions>
          </Dialog>
        )}
        {emailSent && (
          <Dialog open={emailSent} onClose={() => handleConfirmDialogClose()}>
            <DialogContent>
              <Typography>
                Link to reset your password is sent to "{emailForReset}"
              </Typography>
            </DialogContent>
            <DialogActions style={{ marginTop: "10px" }}>
              <Button
                autoFocus
                disableFocusRipple
                onClick={() => handleConfirmDialogClose()}
                color="primary"
              >
                Ok
              </Button>
            </DialogActions>
          </Dialog>
        )}
      </div>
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
    </ThemeProvider>
  );
}
