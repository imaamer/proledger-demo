const collaborators = (state = [], action) => {
  let colabs = [...state];
  switch (action.type) {
    case "LOAD_COLLABORATORS":
      return action.payload;
    case "ADD_COLLABORATOR":
      colabs.push(action.payload);
      return colabs;
    case "UPDATE_COLLABORATOR":
      let colabIndex = colabs.findIndex(
        (colab) => colab.id === action.payload.collab_id
      );
      let colab = colabs[colabIndex];
      colab.files = action.payload.files;
      colabs[colabIndex] = colab;
      return colabs;
    case "DELETE_COLLABORATOR":
      return state.filter((colab) => colab.id !== action.payload);
    default:
      return state;
  }
};
export default collaborators;
