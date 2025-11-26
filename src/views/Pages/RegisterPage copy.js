import React, { useState } from "react";

// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";
import InputAdornment from "@material-ui/core/InputAdornment";
import Icon from "@material-ui/core/Icon";
import Button from "@material-ui/core/Button";
import Grid from "@material-ui/core/Grid";
import { ThemeProvider } from "@material-ui/styles";
import IconButton from "@material-ui/core/IconButton";

// @material-ui/icons
import Face from "@material-ui/icons/Face";
import Email from "@material-ui/icons/Email";
import Close from "@material-ui/icons/Close";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";
// import LockOutline from "@material-ui/icons/LockOutline";

// core components
import CustomInput from "components/CustomInput/CustomInput.js";
import Card from "components/Card/Card.js";
import CardBody from "components/Card/CardBody.js";

import customTheme from "assets/jss/Theme";

import { Redirect } from "react-router-dom";
import { useSelector } from "react-redux";
import firebase from "firebase/app";
import "firebase/auth";

import styles from "assets/jss/proledger/views/registerPageStyle";

const useStyles = makeStyles(styles);

export default function RegisterPage() {
  const user = useSelector((state) => state.user.data);
  const [error, setError] = React.useState("");
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailState, setEmailState] = useState("");
  const [nameState, setNameState] = useState("");
  const [passwordState, setPasswordState] = useState("");
  const [loading, setLoading] = useState(false);
  const [cardAnimaton, setCardAnimation] = React.useState("cardHidden");
  const [showPassword, setShowPassword] = useState(false);

  React.useEffect(() => {
    let id = setTimeout(() => {
      setCardAnimation("cardSignup");
    }, 300);

    return function cleanup() {
      window.clearTimeout(id);
    };
  });

  const verifyEmail = (value) => {
    var emailRex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    if (emailRex.test(value)) {
      return true;
    }
    return false;
  };
  const verifyPassword = (value) => {
    if (value.length > 4) {
      return true;
    }
    return false;
  };
  const verifyName = (value) => {
    if (value.length > 4) {
      return true;
    }
    return false;
  };

  const onCheckResetKeyDown = (event) => {
    if (event.key === "Enter") {
      createAccount();
    }
  };

  const createAccount = () => {
    setLoading(true);
    setError("");
    if (emailState && passwordState && nameState) {
      firebase
        .auth()
        .createUserWithEmailAndPassword(email, password)
        .then((response) => {
          firebase.auth().currentUser.updateProfile({ displayName: userName });
          //setLoading(false);
        })
        .catch((error) => {
          setLoading(false);
          //var errorCode = error.code;
          var errorMessage = error.message;
          setError(errorMessage);
        });
    } else {
      setLoading(false);
      setError("feilds are incomplete");
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const checkUser = () => {
    if (user !== null) {
      return <Redirect to="/admin" />;
    }
  };
  const classes = useStyles();
  return (
    <ThemeProvider theme={customTheme}>
      <div className={classes.container}>
        {checkUser()}
        <Grid container justify="center">
          <Grid item xs={12} sm={12} md={8}>
            <Card className={classes[cardAnimaton]}>
              <h2 className={classes.cardTitle}>Register</h2>
              <CardBody>
                <Grid container justify="center">
                  <Grid item xs={12} sm={8} md={8}>
                    <form className={classes.form}>
                      <CustomInput
                        formControlProps={{
                          fullWidth: true,
                          className: classes.customFormControlClasses,
                        }}
                        inputProps={{
                          startAdornment: (
                            <InputAdornment
                              position="start"
                              className={classes.inputAdornment}
                            >
                              <Face className={classes.inputAdornmentIcon} />
                            </InputAdornment>
                          ),
                          endAdornment:
                            nameState === "error" ? (
                              <InputAdornment position="end">
                                <Close className={classes.danger} />
                              </InputAdornment>
                            ) : undefined,
                          placeholder: "Name...",
                          onKeyDown: (event) => onCheckResetKeyDown(event),
                          onChange: (event) => {
                            if (verifyName(event.target.value)) {
                              setNameState("success");
                            } else {
                              setNameState("error");
                            }
                            setUserName(event.target.value);
                          },
                        }}
                      />
                      <CustomInput
                        formControlProps={{
                          fullWidth: true,
                          className: classes.customFormControlClasses,
                        }}
                        inputProps={{
                          startAdornment: (
                            <InputAdornment
                              position="start"
                              className={classes.inputAdornment}
                            >
                              <Email className={classes.inputAdornmentIcon} />
                            </InputAdornment>
                          ),
                          endAdornment:
                            emailState === "error" ? (
                              <InputAdornment position="end">
                                <Close className={classes.danger} />
                              </InputAdornment>
                            ) : undefined,
                          placeholder: "Email...",
                          onKeyDown: (event) => onCheckResetKeyDown(event),
                          onChange: (event) => {
                            if (verifyEmail(event.target.value)) {
                              setEmailState("success");
                            } else {
                              setEmailState("error");
                            }
                            setEmail(event.target.value);
                          },
                        }}
                      />
                      <CustomInput
                        formControlProps={{
                          fullWidth: true,
                          className: classes.customFormControlClasses,
                        }}
                        inputProps={{
                          type: showPassword ? "text" : "password",
                          startAdornment: (
                            <InputAdornment
                              position="start"
                              className={classes.inputAdornment}
                            >
                              <Icon className={classes.inputAdornmentIcon}>
                                lock_outline
                              </Icon>
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={handleClickShowPassword}
                                onMouseDown={handleMouseDownPassword}
                                disableRipple
                                style={{
                                  backgroundColor: "transparent",
                                  padding: 0,
                                }}
                              >
                                {showPassword ? (
                                  <Visibility />
                                ) : (
                                  <VisibilityOff />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                          placeholder: "Password...",
                          onKeyDown: (event) => onCheckResetKeyDown(event),
                          onChange: (event) => {
                            if (verifyPassword(event.target.value)) {
                              setPasswordState("success");
                            } else {
                              setPasswordState("error");
                            }
                            setPassword(event.target.value);
                          },
                        }}
                      />

                      <div
                        className={classes.center}
                        style={{ marginTop: "20px" }}
                      >
                        <Button
                          onClick={() => createAccount()}
                          color="primary"
                          //simple
                          //fullWidth
                          disableElevation
                          variant="contained"
                        >
                          {loading && (
                            <i
                              className="fa fa-refresh fa-spin"
                              style={{ marginRight: "5px" }}
                            />
                          )}
                          {loading && <span>Signing up</span>}
                          {!loading && <span>Sign up</span>}
                        </Button>
                      </div>
                      <div
                        className={classes.center}
                        style={{ marginTop: "10px", color: "red" }}
                      >
                        {error}
                      </div>
                    </form>
                  </Grid>
                </Grid>
              </CardBody>
            </Card>
          </Grid>
        </Grid>
      </div>
    </ThemeProvider>
  );
}
