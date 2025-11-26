import React, { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { styled, darken } from "@material-ui/core/styles";
import { motion } from "framer-motion";
import { Controller, useForm } from "react-hook-form";
import Button from "@material-ui/core/Button";
import { makeStyles } from "@material-ui/core/styles";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import TextField from "@material-ui/core/TextField";
import Typography from "@material-ui/core/Typography";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import { Link } from "react-router-dom";
import * as yup from "yup";
import Grid from "@material-ui/core/Grid";
import IconButton from "@material-ui/core/IconButton";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogActions from "@material-ui/core/DialogActions";
import Snackbar from "@material-ui/core/Snackbar";
import MuiAlert from "@material-ui/lab/Alert";
import customTheme from "assets/jss/Theme";
import { ThemeProvider } from "@material-ui/styles";
import firebase from "firebase/app";
import "firebase/auth";
import "firebase/analytics";
///// icons
import CloseIcon from "@material-ui/icons/Close";
import CircularProgress from "@material-ui/core/CircularProgress";
//// style sheets
import styles from "assets/jss/proledger/views/lab/loginStyle.js";

import { Redirect } from "react-router-dom";
import { useSelector } from "react-redux";

var _ = require("lodash");

const Root = styled("div")(({ theme }) => ({
  "& .leftSection": {},

  "& .rightSection": {
    background: `linear-gradient(to right, ${
      theme.palette.primary.dark
    } 0%, ${darken(theme.palette.secondary.dark, 0.5)} 100%)`,
    color: theme.palette.primary.contrastText,
  },
}));

/**
 * Form Validation Schema
 */
const schema = yup.object().shape({
  name: yup.string().required("You must enter your name"),
  email: yup
    .string()
    .email("You must enter a valid email")
    .required("You must enter a email"),
  password: yup
    .string()
    .required("Please enter your password.")
    .min(5, "Password is too short - should be 5 chars minimum."),
  passwordConfirm: yup
    .string()
    .oneOf([yup.ref("password"), null], "Passwords must match"),
});

const defaultValues = {
  name: "",
  email: "",
  password: "",
  passwordConfirm: "",
};

const useStyles = makeStyles(styles);

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

function RegisterPage() {
  const user = useSelector((state) => state.user.data);
  const classes = useStyles();
  const { control, formState, handleSubmit } = useForm({
    mode: "onChange",
    defaultValues,
    resolver: yupResolver(schema),
  });
  const [logo] = React.useState(require("assets/img/logo.png"));

  const theme = useTheme();
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const [passowordResetOpen, setPassowordResetOpen] = useState(false);
  const [emailForReset, setEmailForReset] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("error");
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);

  const { isValid, dirtyFields, errors } = formState;

  function onSubmit(model) {
    setLoading(true);
    setErrorText("");
    firebase
      .auth()
      .createUserWithEmailAndPassword(model.email, model.password)
      .then((response) => {
        // reset(defaultValues);
        firebase.auth().currentUser.updateProfile({ displayName: model.name });
        //setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        //var errorCode = error.code;
        var errorMessage = error.message;
        setErrorText(errorMessage);
      });
  }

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

  const checkUser = () => {
    if (user !== null) {
      return <Redirect to="/admin" />;
    }
  };

  return (
    <ThemeProvider theme={customTheme}>
      <div style={{ width: "100%", height: "100vh" }}>
        <Root className={classes.root}>
          {checkUser()}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            className={classes.motion}
          >
            <Card id="leftSection" className={classes.card} square>
              <CardContent className={classes.cardContent}>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.2 } }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "3rem",
                    }}
                  >
                    <a
                      href="https://www.pro-ledger.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img style={{ width: "14rem" }} src={logo} alt="logo" />
                    </a>
                  </div>
                </motion.div>
                <form
                  name="loginForm"
                  noValidate
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    width: "100%",
                    padding: "2rem",
                  }}
                  onSubmit={handleSubmit(onSubmit)}
                >
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        style={{ marginBottom: "1.6rem" }}
                        label="Name"
                        autoFocus
                        type="name"
                        error={!!errors.name}
                        helperText={errors?.name?.message}
                        variant="outlined"
                        required
                        fullWidth
                      />
                    )}
                  />

                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        style={{ marginBottom: "1.6rem" }}
                        label="Email"
                        type="email"
                        error={!!errors.email}
                        helperText={errors?.email?.message}
                        variant="outlined"
                        required
                        fullWidth
                      />
                    )}
                  />

                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        style={{ marginBottom: "1.6rem" }}
                        label="Password"
                        type="password"
                        error={!!errors.password}
                        helperText={errors?.password?.message}
                        variant="outlined"
                        required
                        fullWidth
                      />
                    )}
                  />

                  <Controller
                    name="passwordConfirm"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        style={{ marginBottom: "1.6rem" }}
                        label="Password (Confirm)"
                        type="password"
                        error={!!errors.passwordConfirm}
                        helperText={errors?.passwordConfirm?.message}
                        variant="outlined"
                        required
                        fullWidth
                      />
                    )}
                  />
                  {errorText !== "" && (
                    <div
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      <label
                        className={classes.errorText}
                        style={{ marginTop: "10px", marginBottom: "10px" }}
                      >
                        {errorText}
                      </label>
                    </div>
                  )}

                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    style={{
                      marginLeft: "auto",
                      marginRight: "auto",
                      marginTop: "1.6rem",
                    }}
                    aria-label="LOG IN"
                    disabled={_.isEmpty(dirtyFields) || !isValid}
                    type="submit"
                  >
                    {loading && (
                      <i
                        className="fa fa-refresh fa-spin"
                        style={{ marginRight: "5px" }}
                      />
                    )}
                    {loading && <span>Creating new account</span>}
                    {!loading && <span>Create an account</span>}
                  </Button>
                </form>
              </CardContent>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "3.2rem",
                }}
              >
                <span style={{ fontWeight: 400 }}>
                  Already have an account?
                </span>
                <Link style={{ fontWeight: 400 }} to="/auth/login-page">
                  Login
                </Link>
              </div>
            </Card>

            <div
              id="rightSection"
              style={{
                display: matchesSM ? "none" : "flex",
                flex: "1 1 auto",
                alignItems: "center",
                justifyContent: "center",
                padding: "6.4rem",
                background: `linear-gradient(to right, ${
                  theme.palette.primary.main
                } 0%, ${darken(theme.palette.primary.main, 0.5)} 100%)`,
              }}
            >
              <div style={{ maxWidth: "32rem" }}>
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }}
                >
                  <Typography
                    style={{
                      fontSize: "3.2rem",
                      fontWeight: 600,
                      lineHeight: 1.25,
                      color: "white",
                    }}
                  >
                    Welcome to <br />
                    Proledger Online
                  </Typography>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.3 } }}
                >
                  <Typography
                    variant="subtitle1"
                    style={{
                      marginTop: "3.2rem",
                      fontWeight: 500,
                      color: "white",
                    }}
                  >
                    Easy & inexpensive cloud-based bookkeeping
                  </Typography>
                </motion.div>
              </div>
            </div>
          </motion.div>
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
              <DialogContent
                style={{ minWidth: matchesSM ? "300px" : "600px" }}
              >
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
        </Root>
      </div>
    </ThemeProvider>
  );
}

export default RegisterPage;
