import React from "react";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import MenuItem from "@material-ui/core/MenuItem";
import MenuList from "@material-ui/core/MenuList";
import { makeStyles } from "@material-ui/core/styles";
import Typography from "@material-ui/core/Typography";
import Divider from "@material-ui/core/Divider";

///// icons
import FiberManualRecordIcon from "@material-ui/icons/FiberManualRecord";

import styles from "assets/jss/proledger/components/notificationStyle.js";
const useStyles = makeStyles(styles);
export default function Notifications(props) {
  const {
    handleWorkspacesOpen,
    handleCloseNotification,
    pendingClients,
  } = props;
  const classes = useStyles();

  const handleClose = () => {
    handleWorkspacesOpen();
    handleCloseNotification();
  };

  return (
    <div>
      <Card
        variant="outlined"
        style={{
          margin: 0,
          backgroundColor: "transparent",
          width: "300px",
        }}
      >
        <CardContent style={{ padding: 0, backgroundColor: "transparent" }}>
          <MenuList>
            {pendingClients.map((client, index) => {
              return (
                <div key={index}>
                  <MenuItem
                    onClick={handleClose}
                    className={classes.menuDropdown}
                  >
                    <div
                      style={{
                        display: "flex",
                        //alignItems: "center",
                      }}
                    >
                      <FiberManualRecordIcon
                        style={{
                          color: "white",
                          fontSize: 10,
                          marginRight: 10,
                          marginTop: 6,
                        }}
                      />
                      <Typography
                        style={{
                          fontSize: 13,
                          fontWeight: "lighter",
                        }}
                      >
                        {client.client.email} wants to add you as a collaborator
                      </Typography>
                    </div>
                  </MenuItem>
                  {index < pendingClients.length - 1 && (
                    <Divider
                      light
                      style={{
                        marginBottom: "5px",
                        marginTop: "5px",
                        backgroundColor: "hsla(0,0%,100%,.3)",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </MenuList>
        </CardContent>
      </Card>
    </div>
  );
}
