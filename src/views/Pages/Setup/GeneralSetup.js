import React, { useEffect, useState } from "react";
import Grid from "@material-ui/core/Grid";
import TextField from "@material-ui/core/TextField";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import Button from "@material-ui/core/Button";
import Typography from "@material-ui/core/Typography";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import firebase from "firebase/app";
import "firebase/auth";
import Dialog from "@material-ui/core/Dialog";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import IconButton from "@material-ui/core/IconButton";

//// icons
import Save from "@material-ui/icons/Save";
import CircularProgress from "@material-ui/core/CircularProgress";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";
import CloseIcon from "@material-ui/icons/Close";

import SubscriptionPage from "views/Pages/SubscriptionPage";

// store
import { useSelector, useDispatch } from "react-redux";
import { setShowBilling } from "store/actions";
import { getSubscriptionMessage } from "processor/dataProcessor";

export default function GeneralSetup(props) {
  const {
    classes,
    setupData,
    saveSetupData,
    setupLoading,
    cloneObject,
    setVideoDialogOpen,
  } = props;
  const dispatch = useDispatch();

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));

  const user = useSelector((state) => state.user.data);
  const activeFileEditable = useSelector((state) => state.activeFileEditable);
  const dateFormatList = ["dd/MM/yyyy", "MM/dd/yyyy"];
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const [setup, setSetup] = useState({
    dateFormat: "dd/MM/yyyy",
    financialMonth: 0,
    businessName: "Proledger Private Limited",
  });
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleBusinessNameChange = (event) => {
    let value = event.target.value;
    setSetup({ ...setup, businessName: value });
  };

  const onFinancialMonthChange = (event) => {
    let value = event.target.value;
    let monthIndex = monthNames.findIndex((month) => month === value);
    setSetup({ ...setup, financialMonth: monthIndex });
  };

  const onDateFormatChange = (event) => {
    let value = event.target.value;
    setSetup({ ...setup, dateFormat: value });
  };

  const handleSaveSettings = () => {
    saveSetupData(setup, settingsSaved);
  };

  const settingsSaved = () => {};

  const getDropdownMenu = (items, value, label, onChange) => {
    return (
      <FormControl fullWidth variant="outlined" size="small">
        <InputLabel className={classes.selectLabel}>{label}</InputLabel>
        <Select
          MenuProps={{
            className: classes.selectMenu,
          }}
          classes={{
            select: classes.select,
          }}
          value={value}
          onChange={onChange}
          label={label}
        >
          {items.map((item, index) => {
            return (
              <MenuItem
                key={index}
                classes={{
                  root: classes.selectMenuItem,
                  selected: classes.selectMenuItemSelected,
                }}
                value={item}
              >
                {item}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  };

  const getCamelCase = (str) => {
    str = str.toLowerCase();
    str = str.charAt(0).toUpperCase() + str.slice(1);
    if (str === "Trialing") {
      str = "Trial";
    }
    return str;
  };

  const activateSubscription = () => {
    if (user.subscription_status.status === "canceled") {
      setDialogOpen(true);
    } else {
      dispatch(setShowBilling(true));
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  useEffect(() => {
    setSetup(cloneObject(setupData));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setupData]);

  return (
    <div style={{ width: "100%" }}>
      <Grid style={{ padding: "20px" }} container spacing={2}>
        <Grid item lg={4} md={6} sm={6} xs={12}>
          <TextField
            fullWidth
            InputProps={{
              style: { fontSize: "14px" },
            }} // font size of input text
            InputLabelProps={{
              className: classes.selectLabel,
            }} // font size of input label
            label="Business Name"
            variant="outlined"
            size="small"
            value={setup.businessName}
            onChange={handleBusinessNameChange}
          />
        </Grid>
        <Grid item lg={2} md={4} sm={6} xs={12}>
          {getDropdownMenu(
            dateFormatList,
            setup.dateFormat,
            "Date Format",
            onDateFormatChange
          )}
        </Grid>
        <Grid item lg={2} md={4} sm={6} xs={12}>
          {getDropdownMenu(
            monthNames,
            monthNames[setup.financialMonth],
            "Financial Month",
            onFinancialMonthChange
          )}
        </Grid>
      </Grid>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {activeFileEditable && (
          <div style={{ position: "relative", paddingLeft: 20 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSaveSettings}
              classes={{ label: classes.submitButton }}
              disableElevation
              startIcon={<Save style={{ opacity: setupLoading ? 0 : 1 }} />}
            >
              Save Settings
            </Button>
            {setupLoading && (
              <CircularProgress
                size={24}
                color="primary"
                style={{ position: "absolute", left: "30px", top: "6px" }}
                classes={{ colorPrimary: classes.setupLoader }}
              />
            )}
          </div>
        )}
        {matchesXS && (
          <Button
            color="primary"
            variant="outlined"
            classes={{ root: classes.btnStyle }}
            disableElevation
            startIcon={<PlayCircleFilledIcon />}
            style={{ marginRight: "20px" }}
            onClick={() => setVideoDialogOpen(true)}
          >
            Setup Tour
          </Button>
        )}
      </div>
      <div
        style={{
          borderTop: "1px solid rgba(224, 224, 224, 1)",
          margin: 20,
        }}
      >
        <Grid
          container
          direction="column"
          style={{ width: "100%", marginTop: "20px" }}
          spacing={1}
        >
          <Grid item xs={12} style={{ marginBottom: "20px" }}>
            <Typography style={{ fontSize: "30px", fontWeight: "bold" }}>
              Subscription
            </Typography>
          </Grid>
          <Grid item container xs={12} md={6} lg={4}>
            <Grid item xs={3}>
              <Typography>Email: </Typography>
            </Grid>
            <Grid item xs={9}>
              <Typography style={{ fontWeight: "bold" }}>
                {firebase.auth().currentUser
                  ? firebase.auth().currentUser.email
                  : ""}
              </Typography>
            </Grid>
          </Grid>
          <Grid item container xs={12} md={6} lg={4}>
            <Grid item xs={3}>
              <Typography>Type: </Typography>
            </Grid>
            <Grid item xs={9}>
              <Typography style={{ fontWeight: "bold" }}>
                {getCamelCase(user && user.subscription_type)}
              </Typography>
            </Grid>
          </Grid>
          <Grid item container xs={12} md={6} lg={4}>
            <Grid item xs={3}>
              <Typography>Plan: </Typography>
            </Grid>
            <Grid item xs={9}>
              <Typography style={{ fontWeight: "bold" }}>
                {getCamelCase(user && user.subscription_plan)}
              </Typography>
            </Grid>
          </Grid>
          <Grid item container xs={12} md={6} lg={4}>
            <Grid item xs={3}>
              <Typography>Status: </Typography>
            </Grid>
            <Grid item xs={9}>
              <Typography style={{ fontWeight: "bold" }}>
                {getCamelCase(user && user.subscription_status.status)}
              </Typography>
            </Grid>
          </Grid>
          <Grid item container xs={12}>
            <div
              style={{
                marginRight: "10px",
                paddingRight: "10px",
                display:
                  user && user.subscription_status.status === "active"
                    ? "none"
                    : "flex",
                alignItems: "center",
              }}
            >
              <Typography style={{ color: "#F46036", marginRight: "10px" }}>
                {user ? getSubscriptionMessage(user) : ""}
              </Typography>
              <Button
                style={{ height: "30px" }}
                color="primary"
                variant="contained"
                disableElevation
                classes={{ endIcon: classes.filterButton }}
                onClick={() => activateSubscription()}
              >
                {user && user.subscription_status.status === "canceled"
                  ? "Activate Now"
                  : "Go to Billing"}
              </Button>
            </div>
          </Grid>
        </Grid>
      </div>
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
            maxWidth: "800px",
            maxHeight: "430px",
            minWidth: matchesXS ? "inherit" : "800px",
            minHeight: matchesXS ? "inherit" : "430px",
          }}
        >
          <SubscriptionPage></SubscriptionPage>
        </DialogContent>
        {/* <DialogActions>
          <Button onClick={handleDialogClose} color="primary">
            Cancel
          </Button>
        </DialogActions> */}
      </Dialog>
    </div>
  );
}
