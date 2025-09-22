import { Fragment, useState, useEffect } from "react";
import { styled } from "@mui/material/styles";
import Scrollbar from "react-perfect-scrollbar";
import { WhizVerticalNav } from "app/components";
import useSettings from "app/hooks/useSettings";
import useSidebar from "../hooks/useSidebar"; // Import the custom hook
import { Span } from "app/components/Typography";
import eDashboardIcon from "../../assets/img/e-dashboard.svg"; // Import the SVG icon
import { Search20Regular as SearchIcon } from "@fluentui/react-icons";
import Search from "../../assets/img/search-icn.svg";
// Icon, Tooltip, toast Added By Madhuri.K on 15-Jun-2025
import { FaSync} from "react-icons/fa";
import { Tooltip } from "@mui/material";
import { toast } from "react-toastify";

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

export default function Sidenav({ children, isHovered }) {
  const { settings, updateSettings } = useSettings();
  const [searchTerm, setSearchTerm] = useState("");
    // Added by Madhuri.K on 15-Jun-2025 for refresh functionality
  const [refreshToggle, setRefreshToggle] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const leftSidebar = settings.layout1Settings.leftSidebar;
  const { mode } = leftSidebar;
  
const { SidebarData: navigations, loading, error } = useSidebar(refreshToggle);
  const [filteredNavigations, setFilteredNavigations] = useState([]);
// Modify by Madhuri.K on 15-Jun-2025 for refresh functionality
  useEffect(() => {
    if (navigations) {
      setFilteredNavigations(navigations);
      // If we were refreshing, show success toast
      if (isRefreshing) {
        toast.success("Navigation tree refreshed successfully.");
        setIsRefreshing(false);
      }
    }
  }, [navigations, isRefreshing]);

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
// Added by Madhuri.K on 16-Jun-2025 for refresh functionality
  const handleRefresh = () => {
    setIsRefreshing(true);
    setRefreshToggle(prev => !prev);
  };

  const handleSearch = (event) => {
    const term = event?.target?.value?.toLowerCase();
    setSearchTerm(term);

    if (term === "") {
      setFilteredNavigations(navigations);
    } else {
      const filterItems = (items) => {
        return items
          .map((item) => {
            if (item.tagName.toLowerCase().includes(term)) {
              // If the parent matches, return it with all its children
              return item;
            }

            if (item.children && item.children.length > 0) {
              const filteredChildren = filterItems(item.children);

              if (filteredChildren.length > 0) {
                // If any children match, return the parent with the filtered children
                return { ...item, children: filteredChildren };
              }
            }

            // If no match, return null
            return null;
          })
          .filter((item) => item !== null);
      };

      const filtered = filterItems(navigations);
      setFilteredNavigations(filtered);
    }
  };

  if (loading)
    return (
      <div
        style={{
          padding: "10px",
          borderRadius: "4px"
        }}
      >
        Loading...
      </div>
    );

  if (error)
    return (
  <div
    style={{
      padding: "10px",
      borderRadius: "4px"
    }}
  >
    Error: {error}
      </div>
    );

  return (
    <Fragment>
{(mode !== "compact" || isHovered) && (
  <StyledSpan
    className="sidenavHoverShow"
    style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      padding: "8px",
    }}
  >
    <input
      type="text"
      placeholder="Search..."
      value={searchTerm}
      onChange={handleSearch}
      style={{
        flex: 1,
        padding: "6px 8px",
        fontSize: "14px",
      }}
    />
    <Tooltip title="Refresh data" arrow>
      <button
        onClick={handleRefresh}
        disabled={loading || isRefreshing}
        style={{
          background: "none",
          border: "none",
          cursor: loading || isRefreshing ? "not-allowed" : "pointer",
          fontSize: "16px",
          color: loading || isRefreshing ? "#ccc" : "#0078d4",
          animation: isRefreshing ? "spin 1s linear infinite" : "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <FaSync />
      </button>
    </Tooltip>
  </StyledSpan>
)}
      <StyledScrollBar options={{ suppressScrollX: true }}>
        <WhizVerticalNav items={filteredNavigations} isHovered={isHovered} mode={mode} />
        {children}
      </StyledScrollBar>
      
      <SideNavMobile onClick={() => updateSidebarMode({ mode: "close" })} />
    </Fragment>
  );
}