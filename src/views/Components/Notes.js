import React, { useState } from "react";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemText from "@material-ui/core/ListItemText";
import Typography from "@material-ui/core/Typography";
import Tooltip from "@material-ui/core/Tooltip";
import Divider from "@material-ui/core/Divider";
//import Typography from "@material-ui/core/Typography";
import { useTheme, makeStyles } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import Input from "@material-ui/core/Input";
import IconButton from "@material-ui/core/IconButton";
import Button from "@material-ui/core/Button";
import Backdrop from "@material-ui/core/Backdrop";
import MuiAlert from "@material-ui/lab/Alert";
import Snackbar from "@material-ui/core/Snackbar";
//// store
import { useSelector, useDispatch } from "react-redux";
import {
  updateActiveNoteId,
  updateNote,
  addNote,
  deleteNote,
  updateNoteStatus,
} from "store/actions";
import {
  addNoteOnServer,
  updateNoteOnServer,
  updateNoteIdOnServer,
  deleteNoteOnServer,
} from "store/actions/api";
///// icons
import NoteAddIcon from "@material-ui/icons/NoteAdd";
import DeleteIcon from "@material-ui/icons/Delete";
import SaveIcon from "@material-ui/icons/Save";
import CircularProgress from "@material-ui/core/CircularProgress";

//// style sheets
import styles from "assets/jss/proledger/views/notesStyle.js";
const useStyles = makeStyles(styles);

function Alert(props) {
  return <MuiAlert elevation={6} variant="filled" {...props} />;
}

export default function Notes() {
  const classes = useStyles();

  const notes = useSelector((state) => state.notesReducer);

  const dispatch = useDispatch();

  const theme = useTheme();
  const matchesXS = useMediaQuery(theme.breakpoints.down("xs"));
  const matchesSM = useMediaQuery(theme.breakpoints.down("sm"));

  const DEFAULT_NOTE_CONTENT = "Type note here...";
  const DEFAULT_NOTE_HEADING = "My Note";

  const [noteLoading, setNoteLoading] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("success");

  const getFormatedDate = (_date) => {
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
    let _newDate = new Date(_date);
    let [month, date, year] = _newDate.toLocaleDateString("en-US").split("/");
    return (
      monthNames[month - 1] +
      " " +
      date +
      ", " +
      year +
      " - " +
      _newDate.getHours() +
      ":" +
      _newDate.getMinutes()
    );
  };

  const handleListItemClick = (event, noteId) => {
    updateNoteIdOnServer(noteId)
      .then((response) => {})
      .catch((error) => {});
    dispatch(updateActiveNoteId(noteId));
    if (notes.saved.toString() === "false") {
      saveNoteOnServer();
    }
  };

  const handleNoteFocus = (event) => {
    event.preventDefault();
    const { target } = event;
    //const extensionStarts = target.value.lastIndexOf(".");
    target.focus();
    if (target.value === DEFAULT_NOTE_CONTENT) {
      target.setSelectionRange(0, target.value.length);
    } else {
      target.setSelectionRange(target.value.length, target.value.length);
    }
  };

  const handlNoteContentChange = (event) => {
    let _notes = { ...notes };
    let activeNote = _notes.data.find(
      (note) => note.id === _notes.activeNoteId
    );
    activeNote.content = event.target.value;
    dispatch(updateNote(activeNote));
  };

  const getNoteHeading = (content) => {
    content = content.trim();
    let contentArray = content.split("\n");
    return contentArray[0];
  };

  const createNote = () => {
    setNoteLoading(true);
    let newNote = {
      id: new Date().getTime().toString(),
      content: DEFAULT_NOTE_CONTENT,
      dateCreated: new Date().getTime(),
      dateModified: new Date().getTime(),
    };

    addNoteOnServer(newNote)
      .then((response) => {
        newNote.id = response.data;
        dispatch(addNote(newNote));
        setNoteLoading(false);
      })
      .catch((error) => {
        setSnackbarOpen(true);
        setSnackbarType("error");
        setSnackbarMessage("New Note: " + error.message);
        setNoteSaving(false);
        setNoteLoading(false);
      });
  };

  const removeNote = () => {
    setNoteLoading(true);
    deleteNoteOnServer(notes.activeNoteId)
      .then((response) => {
        dispatch(deleteNote(notes.activeNoteId));
        setNoteLoading(false);
      })
      .catch((error) => {
        setSnackbarOpen(true);
        setSnackbarType("error");
        setSnackbarMessage("Delete Note: " + error.message);
        setNoteSaving(false);
        setNoteLoading(false);
      });
  };

  const saveNoteOnServer = () => {
    setNoteSaving(true);
    let _notes = { ...notes };
    let activeNote = _notes.data.find(
      (note) => note.id === _notes.activeNoteId
    );
    updateNoteOnServer(activeNote)
      .then((response) => {
        dispatch(updateNoteStatus(true));
        setNoteSaving(false);
      })
      .catch((error) => {
        setSnackbarOpen(true);
        setSnackbarType("error");
        setSnackbarMessage("Saving Message: " + error.message);
        setNoteSaving(false);
      });
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  React.useEffect(() => {
    var timerVar;
    if (notes.saved.toString() === "false") {
      timerVar = setInterval(() => {
        saveNoteOnServer();
        clearInterval(timerVar);
      }, 10000);
    } else {
    }
    return function cleanup() {
      clearInterval(timerVar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes.saved]);

  React.useEffect(() => {
    // Specify how to clean up after this effect:
    return function cleanup() {
      if (notes && notes.saved.toString() === "false") {
        saveNoteOnServer();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ width: "100%", height: "calc(100vh - 60px)" }}>
      {notes.data.length > 0 && (
        <div
          style={{
            width: "100%",
            height: "50px",
            borderBottom: "1px solid rgba(224, 224, 224, 1)",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Tooltip title="Create Note">
            <IconButton
              style={{ marginLeft: "10px" }}
              onClick={(event) => createNote()}
            >
              <NoteAddIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Note">
            <IconButton onClick={(event) => removeNote()}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
          {noteSaving ? (
            <CircularProgress
              size={24}
              color="primary"
              style={{ marginLeft: "8px" }}
              //classes={{ colorPrimary: classes.enterRecordLoader }}
            />
          ) : (
            <Tooltip title="Save">
              <span>
                <IconButton
                  disabled={
                    notes && notes.saved.toString() === "true" ? true : false
                  }
                  onClick={(event) => saveNoteOnServer()}
                >
                  <SaveIcon />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </div>
      )}
      <div
        style={{
          width: "100%",
          height: "100%",
          display: notes && notes.data.length > 0 ? "none" : "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "700px",
            //height: "140px",
            border: "2px solid #0093d6",
            borderStyle: "dashed",
            display: "flex",
            flexDirection: matchesSM ? "column" : "row",
            padding: "20px",
          }}
        >
          <div style={{ width: matchesSM ? "100%" : "inherit" }}>
            <Button
              variant="contained"
              color="primary"
              disableElevation
              fullWidth={matchesSM ? true : false}
              startIcon={<NoteAddIcon />}
              style={{
                marginRight: matchesSM ? "0px" : "30px",
                marginBottom: matchesSM ? "30px" : "0px",
                width: matchesSM ? "inherit" : "200px",
                height: "50px",
              }}
              onClick={(event) => createNote()}
            >
              Add Note
            </Button>
          </div>
          <Typography
            style={{
              fontSize: 18,
              marginTop: -5,
            }}
          >
            Use this space to add your notes whenever and how many you want.
            This will help you to save your thoughts while you are managing your
            bookkeeping file. Notes are automatically saved as you type.
          </Typography>
        </div>
      </div>
      <div
        style={{
          width: "100%",
          height: "calc(100% - 50px)",
          backgroundColor: "white",
          overflow: "hidden",
          overflowX: "hidden",
          display: notes.data.length > 0 ? "flex" : "none",
        }}
      >
        <div
          style={{
            width: "230px",
            height: "100%",
            display: "flex",
            overflow: "auto",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "white",
            verticalAlign: "top",
            borderRight: "1px solid rgba(224, 224, 224, 1)",
          }}
        >
          <div style={{ width: "100%" }}>
            <List component="nav" style={{ width: "100%" }}>
              {notes.data.map((note, key) => {
                return (
                  <React.Fragment key={key}>
                    <ListItem
                      selected={note.id === notes.activeNoteId}
                      dense
                      button
                      onClick={(event) => handleListItemClick(event, note.id)}
                    >
                      {/*  <ListItemText
                        primary={
                          note.content.trim() === "" ? "You Note" : note.content
                        }
                        secondary={getFormatedDate(note.dateCreated)}
                      /> */}
                      <ListItemText
                        primary={
                          <Typography
                            noWrap
                            style={{
                              fontSize: 16,
                            }}
                          >
                            {note.content.trim() === "" ||
                            note.content.trim() === DEFAULT_NOTE_CONTENT
                              ? DEFAULT_NOTE_HEADING
                              : getNoteHeading(note.content)}
                          </Typography>
                        }
                        secondary={
                          <Typography
                            noWrap
                            style={{
                              fontSize: 12,
                              opacity: 0.7,
                            }}
                          >
                            {getFormatedDate(note.dateCreated)}
                          </Typography>
                        }
                      ></ListItemText>
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                );
              })}
            </List>
          </div>
        </div>
        <div
          style={{
            height: "100%",
            width:
              matchesSM || matchesXS
                ? "calc(100vw - 0px)"
                : "calc(100vw - 310px)",
            //backgroundColor: "royalblue",
            overflow: "auto",
          }}
        >
          <Input
            id="input"
            multiline
            disableUnderline
            fullWidth
            autoFocus
            style={{
              height: "100%",
              alignItems: "start",
              padding: "10px",
            }}
            value={
              notes.data.find((note) => note.id === notes.activeNoteId)
                ? notes.data.find((note) => note.id === notes.activeNoteId)
                    .content
                : ""
            }
            onChange={handlNoteContentChange}
            onFocus={handleNoteFocus}
          />
        </div>
      </div>
      <Backdrop className={classes.backdrop} open={noteLoading}>
        <CircularProgress color="inherit" />
      </Backdrop>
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
    </div>
  );
}
