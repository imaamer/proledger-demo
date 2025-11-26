import { initialNotes } from "data/initialNotes";

const notesReducer = (state = initialNotes, action) => {
  let notes = { ...state };
  let notesData = notes.data;
  switch (action.type) {
    case "ADD_NOTES":
      notes.data = action.payload;
      return notes;
    case "ADD_NOTE":
      notesData.push(action.payload);
      notes.data = notesData;
      //notes.saved = false;
      return notes;
    case "DELETE_NOTE":
      let filteredNotes = notesData.filter((note) => {
        if (note.id !== action.payload) {
          return note;
        } else return null;
      });
      notes.data = filteredNotes;
      if (filteredNotes.length > 0) {
        notes.activeNoteId = filteredNotes[0].id;
      }
      //notes.saved = false;
      return notes;
    case "UPDATE_ACTIVE_NOTE_ID":
      return { ...state, activeNoteId: action.payload };
    case "UPDATE_NOTE":
      for (var i = 0; i < notesData.length; i++) {
        if (notesData[i].id === action.payload.id) {
          notesData[i] = action.payload;
        }
      }
      notes.data = notesData;
      notes.saved = false;
      return notes;
    case "UPDATE_NOTE_STATUS":
      return { ...state, saved: action.payload };
    default:
      return state;
  }
};

export default notesReducer;
