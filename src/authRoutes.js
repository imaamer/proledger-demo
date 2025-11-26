// @material-ui/icons
import Face from "@material-ui/icons/Face";
import LoginPage from "views/Pages/LoginPage";
import RegisterPage from "views/Pages/RegisterPage";

var dashRoutes = [
  {
    path: "/login-page",
    name: "Login",
    icon: Face,
    component: LoginPage,
    layout: "/auth",
  },
  {
    path: "/register-page",
    name: "Register",
    icon: Face,
    component: RegisterPage,
    layout: "/auth",
  },
];
export default dashRoutes;
