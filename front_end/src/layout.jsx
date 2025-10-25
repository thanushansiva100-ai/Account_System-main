import { Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import "./Layout.css";

const Layout = () => {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="layout-main">
        <Topbar />

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
