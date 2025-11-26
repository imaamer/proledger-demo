// @material-ui/icons
import Face from "@material-ui/icons/Face";
import Dev from "views/Pages/Dev";
import LoginPage from "views/Pages/LabPages/LoginPage";
import RegisterPage from "views/Pages/LabPages/RegisterPage";

var labRoutes = [
  {
    path: "/dev",
    name: "Lab",
    icon: Face,
    component: Dev,
    layout: "/lab",
  },
  {
    path: "/login",
    name: "Login",
    icon: Face,
    component: LoginPage,
    layout: "/lab",
  },
  {
    path: "/register",
    name: "Register",
    icon: Face,
    component: RegisterPage,
    layout: "/lab",
  },
];
export default labRoutes;
