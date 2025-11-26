import React from "react";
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
//// style sheets
import styles from "assets/jss/proledger/views/lab/registerStyle.js";
var _ = require("lodash");

const Root = styled("div")(({ theme }) => ({
  "& .leftSection": {},

  "& .rightSection": {
    background: `linear-gradient(to right, ${
      theme.palette.primary.dark
    } 0%, ${darken(theme.palette.primary.dark, 0.5)} 100%)`,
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
  acceptTermsConditions: yup
    .boolean()
    .oneOf([true], "The terms and conditions must be accepted."),
});

const defaultValues = {
  name: "",
  email: "",
  password: "",
  passwordConfirm: "",
  acceptTermsConditions: false,
};

const useStyles = makeStyles(styles);

function RegisterPage() {
  const classes = useStyles();
  const { control, formState, handleSubmit, reset } = useForm({
    mode: "onChange",
    defaultValues,
    resolver: yupResolver(schema),
  });
  const [logo] = React.useState(require("assets/img/logo.png"));

  const theme = useTheme();
  const matchesMD = useMediaQuery(theme.breakpoints.down("md"));

  const { isValid, dirtyFields, errors } = formState;

  function onSubmit() {
    reset(defaultValues);
  }

  return (
    <Root className={classes.root}>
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
                  marginBottom: "4.8rem",
                }}
              >
                <img style={{ width: "8rem" }} src={logo} alt="logo" />
              </div>
            </motion.div>

            <form
              name="registerForm"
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

              <Button
                variant="contained"
                color="primary"
                style={{
                  marginLeft: "auto",
                  marginRight: "auto",
                  marginTop: "1.6rem",
                }}
                aria-label="Register"
                disabled={_.isEmpty(dirtyFields) || !isValid}
                type="submit"
              >
                Create an account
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
            <span style={{ fontWeight: 400 }}>Already have an account?</span>
            <Link style={{ fontWeight: 400 }} to="/lab/login">
              Login
            </Link>
          </div>
        </Card>

        <div
          id="rightSection"
          style={{
            display: matchesMD ? "none" : "flex",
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
                Welcome <br />
                to the <br /> Proledger Online
              </Typography>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.3 } }}
            >
              <Typography
                variant="subtitle1"
                style={{ marginTop: "3.2rem", fontWeight: 500, color: "white" }}
              >
                Easy & inexpensive cloud-based bookkeeping software
              </Typography>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </Root>
  );
}

export default RegisterPage;
