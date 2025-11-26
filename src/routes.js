import Dashboard from "views/Pages/Dashboard/Dashboard.js";

// custom pages
import Records from "views/Pages/Records/Records.js";
import Reports from "views/Pages/Reports/Reports.js";
import Setup from "views/Pages/Setup/Setup.js";

import FileExplorer from "views/Pages/FileExplorer.js";
import Notes from "views/Components/Notes";
//import LoadingPage from "views/Pages/LoadingPage.js";

// @material-ui/icons
import ListOutlined from "@material-ui/icons/ListOutlined";
import FeaturedPlayListOutlined from "@material-ui/icons/FeaturedPlayListOutlined";
import TuneOutlined from "@material-ui/icons/TuneOutlined";

import InsertDriveFileIcon from "@material-ui/icons/InsertDriveFile";
import MoreHoriz from "@material-ui/icons/MoreHoriz";
import Person from "@material-ui/icons/Person";
import DashboardIcon from "@material-ui/icons/Dashboard";
import EventNoteIcon from "@material-ui/icons/EventNote";

var dashRoutes = [
  /* {
    path: "/loadingPage",
    name: "LoadingPage",
    rtlName: "لوحة القيادة",
    icon: DashboardIcon,
    component: LoadingPage,
    layout: "/admin",
  }, */
  {
    name: "Profile",
    rtlName: "لوحة القيادة",
    icon: Person,
    component: Setup,
    underline: true,
    layout: "/admin",
  },
  {
    path: "/dashboard",
    name: "Dashboard",
    rtlName: "لوحة القيادة",
    icon: DashboardIcon,
    component: Dashboard,
    layout: "/admin",
  },
  {
    path: "/records",
    name: "Records",
    rtlName: "لوحة القيادة",
    icon: ListOutlined,
    component: Records,
    layout: "/admin",
  },
  {
    path: "/reports",
    name: "Reports",
    rtlName: "لوحة القيادة",
    icon: FeaturedPlayListOutlined,
    component: Reports,
    layout: "/admin",
  },
  {
    path: "/setup",
    name: "Setup",
    rtlName: "لوحة القيادة",
    icon: TuneOutlined,
    component: Setup,
    //underline: true,
    layout: "/admin",
  },
  {
    name: "Tools",
    rtlName: "لوحة القيادة",
    icon: MoreHoriz,
    component: Setup,
    underline: true,
    layout: "/admin",
  },
  {
    path: "/file-explorer",
    name: "Files",
    rtlName: "لوحة القيادة",
    icon: InsertDriveFileIcon,
    component: FileExplorer,
    underline: true,
    layout: "/admin",
  },
  {
    path: "/notes",
    name: "Notes",
    rtlName: "لوحة القيادة",
    icon: EventNoteIcon,
    component: Notes,
    underline: true,
    layout: "/admin",
  },
];
export default dashRoutes;
