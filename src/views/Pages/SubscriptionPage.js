import React, { useState } from "react";
import Typography from "@material-ui/core/Typography";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Grid from "@material-ui/core/Grid";
import ButtonGroup from "@material-ui/core/ButtonGroup";
import Button from "@material-ui/core/Button";
import CircularProgress from "@material-ui/core/CircularProgress";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import SweetAlert from "react-bootstrap-sweetalert";
import Dialog from "@material-ui/core/Dialog";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import IconButton from "@material-ui/core/IconButton";
import ReactPlayer from "react-player/youtube";

import "firebase/auth";
import { loadStripe } from "@stripe/stripe-js";
import axios from "axios";

//// store
import { setAdminLoading, setUser } from "store/actions";
import { useDispatch, useSelector } from "react-redux";

import { getPrices, activateTrial, BASE_URL } from "store/actions/api";

//// icons
import CloseIcon from "@material-ui/icons/Close";
import PlayCircleFilledIcon from "@material-ui/icons/PlayCircleFilled";

//// style sheets
import styles from "assets/jss/proledger/views/loadingPageStyle";
const useStyles = makeStyles(styles);

export default function SubscriptionPage(props) {
  const { shouldClose, handleSubscriptionDialogClose } = props;
  const classes = useStyles();

  const dispatch = useDispatch();
  const stripePromise = loadStripe(
    "pk_live_51Hd1n2KdT47jVHIHLW40rC3dqbHSZYEZcxTRsjdmH2X1rP2S7EzcDCzVXRHWKWIKmyR6iTgcOferhzDuEM2AdRDY00aeecF3M4"
    //"pk_test_51Hd1n2KdT47jVHIHI0SPYSRnKTM5bmGTFqIQNgQ1szGnMCWfMIamG7Ouf8aWB4eB7J1BTCFK49gT2tYyoWDMIKo300a0XD53kT"
  );
  const user = useSelector((state) => state.user.data);
  const [showSubscription, setShowSubscription] = useState(false);
  const [showYearly, setShowYearly] = useState(true);
  const [monthlyPrices, setMonthlyPrices] = useState({
    basic: { id: 0, price: 0 },
    expanded: { id: 1, price: 0 },
  });
  const [yearlyPrices, setYearlyPrices] = useState({
    basic: { id: 0, price: 0 },
    expanded: { id: 1, price: 0 },
  });
  const [alert, setAlert] = useState(null);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const handleVideoDialogClose = () => {
    setVideoDialogOpen(false);
  };

  const basicAlert = (message) => {
    setAlert(
      <SweetAlert
        warning={true}
        style={{ display: "block", marginTop: "-100px" }}
        title={message}
        onConfirm={() => hideAlert()}
        onCancel={() => hideAlert()}
        confirmBtnCssClass={classes.sweetAlertButton + " " + classes.danger}
      />
    );
  };

  const hideAlert = () => {
    setAlert(null);
  };

  const loadPrices = () => {
    try {
      getPrices()
        .then((response) => {
          let prices = response.data.data;
          let _monthly = { ...monthlyPrices };
          let _yearly = { ...yearlyPrices };
          for (var i = 0; i < prices.length; i++) {
            let price = prices[i];
            let id = price.id;
            let metadata = price.metadata;
            let unitPrice = price.unit_amount / 100;
            if (metadata.plan.toLowerCase() === "yearly") {
              if (metadata.type.toLowerCase() === "expanded") {
                _yearly.expanded.price = unitPrice;
                _yearly.expanded.id = id;
              } else {
                _yearly.basic.price = unitPrice;
                _yearly.basic.id = id;
              }
            } else {
              if (metadata.type.toLowerCase() === "expanded") {
                _monthly.expanded.price = unitPrice;
                _monthly.expanded.id = id;
              } else {
                _monthly.basic.price = unitPrice;
                _monthly.basic.id = id;
              }
            }
          }
          setMonthlyPrices(_monthly);
          setYearlyPrices(_yearly);
          setShowSubscription(true);
        })
        .catch((error) => {});
    } catch (error) {
      console.error("Error code: 894535");
      alert("Error code: 894535");
    }
  };

  const setSubscriptionView = (yearly) => {
    setShowYearly(yearly);
  };

  const getPriceBadge = (id, type, price) => {
    return (
      <Paper
        style={{
          width: "100%",
          height: "100%",
          padding: "10px",
        }}
      >
        <Grid
          container
          style={{ width: "100%", height: "100%" }}
          direction="row"
          justify="center"
        >
          <Grid item container xs={12} justify="center" alignItems="center">
            <Grid item>
              <Typography style={{ fontWeight: "bold", fontSize: "20px" }}>
                {type}
              </Typography>
            </Grid>
          </Grid>
          <Grid
            container
            item
            xs={12}
            style={{
              backgroundColor: "#0093d6",
            }}
          >
            <Grid item container xs={12} justify="center" alignItems="center">
              <Grid item>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                  }}
                >
                  <Typography
                    color="primary"
                    style={{
                      fontSize: matchesSM || matchesXS ? "40px" : "60px",
                      color: "white",
                    }}
                  >
                    $
                    {price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Typography>
                  <Typography
                    style={{
                      marginTop: "-10px",
                      fontSize: "16px",
                      color: "white",
                      fontWeight: "lighter",
                    }}
                  >
                    Per {showYearly ? "Year" : "Month"}
                  </Typography>
                </div>
              </Grid>
            </Grid>
          </Grid>
          <Grid item container xs={12} style={{ marginTop: "15px" }}>
            <Grid container item xs={12} justify="center" alignItems="center">
              <Grid item>
                <Button
                  id={id}
                  style={{
                    width: "140px",
                    height: "40px",
                    borderRadius: "20px",
                  }}
                  color="secondary"
                  variant="contained"
                  disableElevation
                  classes={{ root: classes.btnStyle }}
                  onClick={() => buyNow(id)}
                >
                  Buy Now
                </Button>
              </Grid>
            </Grid>
            <Grid container item xs={12} justify="center" alignItems="center">
              <Grid item>
                <Button
                  id={id}
                  style={{
                    width: "140px",
                    height: "40px",
                    borderRadius: "20px",
                    display:
                      user && user.subscription_plan === ""
                        ? "inherit"
                        : "none",
                  }}
                  variant="contained"
                  disableElevation
                  classes={{ root: classes.btnStyle }}
                  onClick={() => launchTrial(id)}
                >
                  Free 30-day Trial
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Paper>
    );
  };

  const buyNow = (priceId) => {
    localStorage.removeItem("verificationEmailFlag");
    handleCheckOut(priceId);
  };

  const launchTrial = (priceId) => {
    localStorage.removeItem("verificationEmailFlag");
    dispatch(setAdminLoading(true));
    activateTrial(priceId)
      .then((response) => {
        dispatch(setAdminLoading(false));
        dispatch(setUser(response.data.user));
        if (shouldClose) {
          handleSubscriptionDialogClose(true);
        }
      })
      .catch((error) => {
        dispatch(setAdminLoading(false));
        basicAlert("Unable to Subscribe for Trial");
      });
  };

  const handleCheckOut = async (priceId) => {
    dispatch(setAdminLoading(true));
    // Get Stripe.js instance
    const stripe = await stripePromise;
    // Call your backend to create the Checkout Session
    axios
      .post(BASE_URL + "/create-checkout-session", {
        priceId: priceId,
        return_url: window.location.href,
      })
      .then((response) => {
        const sessionId = response.data.sessionId;
        // When the customer clicks on the button, redirect them to Checkout.
        stripe.redirectToCheckout({
          sessionId: sessionId,
        });
      })
      .catch((error) => {
        //console.log("error in checkout: ", error.message);
        dispatch(setAdminLoading(true));
      });
  };

  React.useEffect(() => {
    if (user) loadPrices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <Paper
      elevation={0}
      style={{
        width: "100%",
        //height: "100",
        //marginTop: "-100px",
        minWidth: "250px",
        backgroundColor: "rgba(164, 195, 54, 0)",
        border: "2px solid rgba(164, 195, 54, .5)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: matchesXS || matchesSM ? "100px" : "60px",
          borderBottom: "2px solid rgba(164, 195, 54, .5)",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Grid container style={{ width: "100%" }} alignItems="center">
          <Grid item md={showSubscription ? 3 : 12} xs={12}>
            <Typography
              style={{
                marginLeft: "10px",
                fontWeight: "bold",
                marginBottom: matchesXS || matchesSM ? "10px" : "inherit",
                fontSize: 20,
              }}
            >
              Choose a Plan
            </Typography>
          </Grid>
          <Grid
            item
            container
            md={6}
            xs={6}
            alignItems="center"
            justify={matchesSM || matchesXS ? "flex-start" : "center"}
            style={{ display: showSubscription ? "inherit" : "none" }}
          >
            <Grid item>
              <Button
                color="primary"
                variant="outlined"
                classes={{ root: classes.btnStyle }}
                style={{
                  marginLeft: matchesSM || matchesXS ? "10px" : "inherit",
                }}
                disableElevation
                startIcon={<PlayCircleFilledIcon />}
                onClick={() => setVideoDialogOpen(true)}
              >
                Basic vs Expanded
              </Button>
            </Grid>
          </Grid>
          <Grid
            item
            container
            md={3}
            xs={6}
            justify="flex-end"
            alignItems="center"
            spacing={1}
          >
            <Grid
              item
              style={{ display: showSubscription ? "inherit" : "none" }}
            >
              <ButtonGroup
                size="small"
                variant="contained"
                disableElevation
                style={{
                  border: "1px solid rgba(224, 224, 224, 1)",
                }}
              >
                <Button
                  color={showYearly ? "inherit" : "primary"}
                  style={{
                    backgroundColor: showYearly && "transparent",
                  }}
                  classes={{ root: classes.btnStyle }}
                  onClick={() => setSubscriptionView(false)}
                >
                  Pay Monthly
                </Button>
                <Button
                  color={showYearly ? "primary" : "inherit"}
                  style={{
                    backgroundColor: !showYearly && "transparent",
                  }}
                  classes={{ root: classes.btnStyle }}
                  onClick={() => setSubscriptionView(true)}
                >
                  Pay Yearly
                </Button>
              </ButtonGroup>
            </Grid>
          </Grid>
        </Grid>
      </div>
      <div
        style={{
          width: "100%",
          height: "340px",
          display: showSubscription ? "inherit" : "none",
        }}
      >
        <Grid container style={{ width: "100%", height: "100%" }}>
          <Grid item xs={6} style={{ padding: 10 }}>
            {getPriceBadge(
              showYearly ? yearlyPrices.basic.id : monthlyPrices.basic.id,
              "Basic",
              showYearly ? yearlyPrices.basic.price : monthlyPrices.basic.price
            )}
          </Grid>
          <Grid item xs={6} style={{ padding: 10 }}>
            {getPriceBadge(
              showYearly ? yearlyPrices.expanded.id : monthlyPrices.expanded.id,
              "Expanded",
              showYearly
                ? yearlyPrices.expanded.price
                : monthlyPrices.expanded.price
            )}
          </Grid>
        </Grid>
      </div>
      <div
        style={{
          width: "100%",
          height: "340px",
          display: showSubscription ? "none" : "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress color="primary" />
      </div>
      {alert}
      {videoDialogOpen && (
        <Dialog
          fullScreen={matchesSM}
          open={videoDialogOpen}
          onClose={handleVideoDialogClose}
          maxWidth={false}
        >
          <DialogTitle>
            Basic vs Expanded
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
              url="https://youtu.be/2g7mqaMziQ8"
            />
          </DialogContent>
        </Dialog>
      )}
    </Paper>
  );
}
