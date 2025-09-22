import { Fragment, useState, useEffect } from "react";
import { styled } from "@mui/material/styles";
import Scrollbar from "react-perfect-scrollbar";
import WhizVerticalNavM from "app/components/WhizVerticalNav/WhizVerticalNavM";
import useSettings from "app/hooks/useSettings";
import useSidebar from "../hooks/useSidebar"; // Import the custom hook
import { Span } from "app/components/Typography";
import eDashboardIcon from "../../assets/img/e-dashboard.svg"; // Import the SVG icon
import { Search20Regular as SearchIcon } from "@fluentui/react-icons";
import Search from "../../assets/img/search-icn.svg";

// STYLED COMPONENTS
const StyledScrollBar = styled(Scrollbar)(() => ({
  paddingRight: "1rem",
  position: "relative"
}));

const StyledSpan = styled(Span)(({ mode }) => ({
  fontSize: 18,
  marginLeft: ".5rem",
  display: mode === "compact" ? "none" : "block"
}));

const SideNavMobile = styled("div")(({ theme }) => ({
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: -1,
  width: "100vw",
  background: "rgba(0, 0, 0, 0.54)",
  [theme.breakpoints.up("lg")]: { display: "none" }
}));

const SearchInput = styled("input")(({ mode }) => ({
  margin: "0 1rem",
  padding: "0.5rem",
  width: "calc(100% - 2rem)",
  border: "1px solid #ccc",
  borderRadius: "4px",
  fontSize: "14px",
  outline: "none",
  display: mode === "compact" ? "none" : "block",
  "&:focus": {
    borderColor: "#1976d2"
  }
}));

export default function SidenavM({ children, isHovered }) {
  const { settings, updateSettings } = useSettings();
  const [searchTerm, setSearchTerm] = useState("");
  const leftSidebar = settings.layout1Settings.leftSidebar;
  const { mode } = leftSidebar;

  const { SidebarData: navigations, loading, error } = useSidebar();
  const [filteredNavigations, setFilteredNavigations] = useState([]);

  useEffect(() => {
    if (navigations && Array.isArray(navigations)) {
      setFilteredNavigations(navigations);
    }
  }, [navigations]);

  const updateSidebarMode = (sidebarSettings) => {
    let activeLayoutSettingsName = settings.activeLayout + "Settings";
    let activeLayoutSettings = settings[activeLayoutSettingsName];

    updateSettings({
      ...settings,
      [activeLayoutSettingsName]: {
        ...activeLayoutSettings,
        leftSidebar: {
          ...activeLayoutSettings.leftSidebar,
          ...sidebarSettings
        }
      }
    });
  };

  const handleSearch = (event) => {
    const term = event?.target?.value?.toLowerCase() || "";
    setSearchTerm(term);
    // Search functionality will be handled in WhizVerticalNavM component
    // Pass the search term to filter static menu items
  };

  const handleMenuItemClick = () => {
    // Auto-close sidebar when menu item is clicked by setting mode to "close"
    updateSidebarMode({ mode: "close" });
  };

  // if (loading) {
  //   return <div style={{ padding: "1rem" }}>Loading...</div>;
  // }

  if (error) {
    return (
      <div
        style={{
          color: "red",
          padding: "10px",
          borderRadius: "4px"
        }}
      >
        Error: {error}
      </div>
    );
  }

  return (
    <Fragment>
      <SearchInput
        mode={mode}
        type="text"
        placeholder="Search..."
        value={searchTerm}
        onChange={handleSearch}
        className="sidenavHoverShow"
      />
      <StyledScrollBar options={{ suppressScrollX: true }}>
        <WhizVerticalNavM 
          items={filteredNavigations} 
          isHovered={isHovered} 
          mode={mode}
          onMenuItemClick={handleMenuItemClick}
          searchTerm={searchTerm}
        />
        {children}
      </StyledScrollBar>
      <SideNavMobile onClick={() => updateSidebarMode({ mode: "close" })} />
    </Fragment>
  );
}