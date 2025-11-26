const adminAlert = (
  state = { show: false, message: "", title: "" },
  action
) => {
  switch (action.type) {
    case "SHOW_ADMIN_ALERT":
      return action.payload;
    default:
      return state;
  }
};
export default adminAlert;
