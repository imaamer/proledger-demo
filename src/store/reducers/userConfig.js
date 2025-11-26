import { initialUserConfig } from "data/initialUserConfig";

const userConfig = (state = initialUserConfig, action) => {
  switch (action.type) {
    case "UPDATE_USER_CONFIG":
      return action.payload;
    default:
      return state;
  }
};

export default userConfig;
