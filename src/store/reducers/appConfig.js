import { initialAppConfig } from "data/initialAppConfig";

const appConfig = (state = initialAppConfig, action) => {
  switch (action.type) {
    case "UPDATE_APP_CONFIG":
      return action.payload;
    default:
      return state;
  }
};

export default appConfig;
