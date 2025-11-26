const importRecordReducer = (state = [], action) => {
  switch (action.type) {
    case "LOAD_TEMP_RECORDS":
      return action.payload;
    case "ADD_TEMP_RECORDS":
      let records = [...state];
      for (var i = 0; i < action.payload.length; i++) {
        records.push(action.payload[i]);
      }
      return records;
    case "DELETE_TEMP_RECORDS":
      return state.filter((record) => {
        let included = false;
        for (let i = 0; i < action.payload.length; i++) {
          if (action.payload[i].id === record.id) {
            included = true;
          }
        }
        if (included) {
          return null;
        } else {
          return record;
        }
      });
    case "UPDATE_TEMP_RECORDS":
      return state.map((record) => {
        let updatedRecord = record;
        for (let i = 0; i < action.payload.length; i++) {
          if (action.payload[i].id === record.id) {
            updatedRecord = action.payload[i];
            break;
          }
        }
        return updatedRecord;
      });
    default:
      return state;
  }
};
export default importRecordReducer;
