import React from "react";
import { Switch, Route, Redirect } from "react-router-dom";

// core components

import routes from "labRoutes.js";

export default function Lab(props) {
  React.useEffect(() => {
    document.body.style.overflow = "unset";
    // Specify how to clean up after this effect:
    return function cleanup() {};
  });

  const getRoutes = (routes) => {
    return routes.map((prop, key) => {
      if (prop.layout === "/lab") {
        return (
          <Route
            path={prop.layout + prop.path}
            component={prop.component}
            key={key}
          />
        );
      } else {
        return null;
      }
    });
  };

  return (
    <div>
      <div>
        <div>
          <Switch>
            {getRoutes(routes)}
            <Redirect from="/lab" to="/lab/dev" />
          </Switch>
        </div>
      </div>
    </div>
  );
}
