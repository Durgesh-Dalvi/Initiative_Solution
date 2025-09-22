import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ProSidebar, Menu, MenuItem } from "react-pro-sidebar";
import "react-pro-sidebar/dist/css/styles.css";
import EDashboardIcon from "../../../assets/img/e-dashboard.svg";
import InitiativeDashboardIcon from "../../../assets/img/initiative-management-icn.svg";
import ReportsIcon from "../../../assets/img/reports.svg";
import HomeIcon from "@mui/icons-material/Home";
import HelpIcon from "@mui/icons-material/Help";
import "./SidebarCompo.css";

const WhizVerticalNavM = ({ isHovered, mode, onMenuItemClick, searchTerm }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(mode !== "full");
  const [theme, setTheme] = useState({
    background: "rgba(241, 241, 241, 255)",
    color: "black"
  });

  // Static menu items - keeping original menu structure
  const staticMenuItems = [
    {
      id: "home",
      name: "Home",
      path: "/",
      icon: <HomeIcon />
    },
    {
      id: "e-dashboard",
      name: "E-Dashboard",
      path: "/e-dashboard",
      icon: <img src={EDashboardIcon} alt="E-Dashboard" className="sidebar-icon" />
    },
    {
      id: "initiative-management",
      name: "Initiative Management",
      path: "/InitiativeManagement",
      icon: <img src={InitiativeDashboardIcon} alt="Initiative Management" className="sidebar-icon" />
    },
    {
      id: "reports",
      name: "Report",
      path: "/reports",
      icon: <img src={ReportsIcon} alt="Reports" className="sidebar-icon" />
    },
    {
      id: "help",
      name: "Help",
      path: "/help",
      icon: <HelpIcon />
    }
  ];

  // Filter static menu items based on search term
  const getFilteredMenuItems = () => {
    if (!searchTerm || searchTerm.trim() === "") {
      return staticMenuItems;
    }
    
    return staticMenuItems.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  useEffect(() => {
    if (isHovered || mode === "full") {
      setIsCollapsed(false);
    } else {
      setIsCollapsed(true);
    }
  }, [isHovered, mode]);

  // Handles navigation to specified routes
  const handleNavigation = (path) => {
    navigate(path);
    
    // Call the parent callback to close sidebar
    if (onMenuItemClick) {
      onMenuItemClick();
    }
    
    // Additional timeout to ensure settings are updated
    setTimeout(() => {
      if (onMenuItemClick) {
        onMenuItemClick();
      }
    }, 100);
  };

  // Check if current path matches menu item path
  const isActiveMenuItem = (path) => {
    return location.pathname === path;
  };

  const filteredMenuItems = getFilteredMenuItems();

  return (
    <ProSidebar
      collapsed={isCollapsed}
      style={{ 
        backgroundColor: theme.background, 
        color: theme.color,
        height: '100%'
      }}
    >
      <Menu>
        {/* Render filtered static menu items */}
        {filteredMenuItems.map((menuItem) => {
          const isActive = isActiveMenuItem(menuItem.path);
          return (
            <MenuItem
              key={menuItem.id}
              icon={menuItem.icon}
              onClick={() => handleNavigation(menuItem.path)}
              style={{
                backgroundColor: isActive ? 'lightgray' : 'transparent'
              }}
            >
              {menuItem.name}
            </MenuItem>
          );
        })}
        
        {/* Show "No results found" message when search yields no results */}
        {filteredMenuItems.length === 0 && searchTerm && (
          <div style={{ 
            padding: '1rem', 
            textAlign: 'center', 
            color: '#666',
            fontSize: '14px'
          }}>
            No menu items found
          </div>
        )}
      </Menu>
    </ProSidebar>
  );
};

export default WhizVerticalNavM;