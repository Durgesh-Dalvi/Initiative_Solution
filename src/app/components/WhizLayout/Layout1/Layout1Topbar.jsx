import { memo, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Box,
  styled,
  Avatar,
  Hidden,
  useTheme,
  MenuItem,
  IconButton,
  useMediaQuery,
  Typography,
  Menu,
  ListItemIcon,
  Tooltip,
} from "@mui/material";
import Person from "@mui/icons-material/Person";
import Settings from "@mui/icons-material/Settings";

import { useNavigate } from "react-router-dom";
import { NotificationProvider } from "app/contexts/NotificationContext";
import useAuth from "app/hooks/useAuth";
import useSettings from "app/hooks/useSettings";
import { Span } from "app/components/Typography";
import { WhizMenu, WhizSearchBox } from "app/components";
import { NotificationBar } from "app/components/NotificationBar";
import { themeShadows } from "app/components/WhizTheme/themeColors";
import { topBarHeight } from "app/utils/constant";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import MailOutline from "@mui/icons-material/MailOutline";
import StarOutline from "@mui/icons-material/StarOutline";
import PowerSettingsNew from "@mui/icons-material/PowerSettingsNew";
import Globe from "@mui/icons-material/Language"; // Import the globe icon
import { useTranslation } from "react-i18next";
import { keyframes } from "@emotion/react";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import LoginNotificationPopup from "app/views/LandingPage/LoginNotificationPopup";
import GetQuickApproval from "app/hooks/landingpage/GetQuickApproval";

// STYLED COMPONENTS
const StyledIconButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.text.primary,
}));

const TopbarRoot = styled("div")({
  top: 0,
  zIndex: 96,
  height: topBarHeight,
  boxShadow: themeShadows[8],
  transition: "all 0.3s ease",
});

const TopbarContainer = styled(Box)(({ theme }) => ({
  // padding: "8px",
  // paddingLeft: 18,
  // paddingRight: 20,
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  background: theme.palette.primary.main,
  [theme.breakpoints.down("sm")]: { paddingLeft: 16, paddingRight: 16 },
  [theme.breakpoints.down("xs")]: { paddingLeft: 14, paddingRight: 16 },
}));

const UserMenu = styled(Box)({
  padding: 4,
  display: "flex",
  borderRadius: 24,
  marginRight: "0.7em",
  cursor: "pointer",
  alignItems: "center",
  "& span": { marginRight: "8px" },
});

const StyledItem = styled(MenuItem)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  minWidth: 185,
  "& a": {
    width: "100%",
    display: "flex",
    alignItems: "center",
    textDecoration: "none",
  },
  "& span": { marginRight: "10px", color: theme.palette.text.primary },
}));

const IconBox = styled("div")(({ theme }) => ({
  display: "inherit",
  [theme.breakpoints.down("md")]: { display: "none !important" },
}));

const flicker = keyframes`
  0%, 100% {
    transform: scale(1);
    filter: drop-shadow(0 0 2px #ff7e00);
  }
  25% {
    transform: scale(1.1);
    filter: drop-shadow(0 0 6px #ffaa00);
  }
  50% {
    transform: scale(0.95);
    filter: drop-shadow(0 0 10px #ffaa00);
  }
  75% {
    transform: scale(1.05);
    filter: drop-shadow(0 0 6px #ff7e00);
  }
`;

const Layout1Topbar = () => {
  const theme = useTheme();
  const { settings, updateSettings } = useSettings();
  const { logout, user } = useAuth();
  const isMdScreen = useMediaQuery(theme.breakpoints.down("md"));
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedPath, setSelectedPath] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const { i18n } = useTranslation(); // Initialize i18n for translation
  const storedImage = sessionStorage.getItem("UserProfilePic");
  const [hasNotificationData, setHasNotificationData] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [notificationData, setNotificationData] = useState(null);

  useEffect(() => {
    // Retrieve the selected path from sessionStorage
    const storedPath = sessionStorage.getItem("selectedPath");
    console.log("storedPath", location.pathname);
    if (location.pathname === "/" || location.pathname === "/landingPage") {
      setSelectedPath("My Dashboard");
    } else {
      setSelectedPath(storedPath || "");
    }
  }, [location.pathname]);

  // Function to process API response and check if popup should be shown
  const processNotificationData = (apiResponse) => {
    console.log("Processing API response:", apiResponse);

    if (!apiResponse || !apiResponse.InitativeNotificationEntity) {
      console.log("No InitativeNotificationEntity found");
      return null;
    }

    const initiatives = apiResponse.InitativeNotificationEntity;
    const quickApprovalCount =
      apiResponse.NoOfQuickApprovalIniNotificationEntity?.[0]
        ?.noOfQuickApprovalIni || 0;
    const delayedCount =
      apiResponse.NoOfDelayedIniNotificationEntity?.[0]?.noOfDelayedIni || 0;
    const upcomingCount =
      apiResponse.NoofUpcommingIniNotificationEntity?.[0]?.noOfUpcommingIni ||
      0;

    console.log("Counts:", { quickApprovalCount, delayedCount, upcomingCount });

    // Filter initiatives for quick approval (isQuickApproval: 1)
    const quickApprovalInitiatives = initiatives.filter(
      (item) => item.isQuickApproval === 1
    );

    // Filter initiatives for delayed/aging (isDelayed: 1)
    const delayedInitiatives = initiatives.filter(
      (item) => item.isDelayed === 1
    );

    // Filter initiatives for upcoming approval (isUpComming: 1)
    const upcomingInitiatives = initiatives.filter(
      (item) => item.isUpComming === 1
    );

    console.log("Filtered initiatives:", {
      quickApprovalInitiatives,
      delayedInitiatives,
      upcomingInitiatives,
    });

    // Check if there's any relevant data to show
    if (
      quickApprovalInitiatives.length === 0 &&
      delayedInitiatives.length === 0 &&
      upcomingInitiatives.length === 0
    ) {
      console.log("No relevant data to show");
      return null;
    }

    // Transform data to match popup component structure
    const processedData = {
      approvalReminder: quickApprovalInitiatives.map((item) => ({
        initiativeCode: item.demandCode,
        initiativeName: item.title,
        ideaID: item.ideaID,
        remark: item.remark,
      })),
      agingStatus: delayedInitiatives.map((item) => ({
        initiativeCode: item.demandCode,
        initiativeName: item.title,
        daysOverdue: `${item.isDelayedBy} days`,
        ideaID: item.ideaID,
      })),
      upcomingApproval: upcomingInitiatives.map((item) => ({
        initiativeCode: item.demandCode,
        initiativeName: item.title,
        ideaID: item.ideaID,
        upcomingDays: item.isUpCommingBy > 0 ? `${item.isUpCommingBy} days` : "Today",
      })),
      pendingCount: quickApprovalCount,
      agingCount: delayedCount,
      upcomingCount: upcomingCount,
    };

    console.log("Processed data:", processedData);
    return processedData;
  };

  // Function to fetch login notification data
  const fetchLoginNotificationData = async () => {
    try {
      console.log("Fetching login notification data...");
      const apiResponse = await GetQuickApproval();
      console.log("API Response:", apiResponse);

      const processedData = processNotificationData(apiResponse);
      console.log("Processed data:", processedData);

      if (processedData) {
        setHasNotificationData(true);
        setNotificationData(processedData);
        console.log("Notification data set successfully");
      } else {
        setHasNotificationData(false);
        setNotificationData(null);
        console.log("No notification data to set");
      }

      return processedData;
    } catch (error) {
      console.error("Failed to fetch login notification data:", error);
      setHasNotificationData(false);
      setNotificationData(null);
      return null;
    }
  };

  // Check for notifications on component mount
  useEffect(() => {
    fetchLoginNotificationData();
  }, [location.pathname]);

  // Handle ElectricBoltIcon click
  const handleQuickReminderClick = async () => {
    // if (hasNotificationData && notificationData) {
    //   console.log("Opening popup with existing data");
    //   setIsPopupOpen(true);
    // } else {
    //   console.log("No existing data, fetching fresh data...");
    // Fetch fresh data if not available
    const freshData = await fetchLoginNotificationData();
    if (freshData) {
      console.log("Fresh data fetched, opening popup");
      setIsPopupOpen(true);
    } else {
      console.log("No fresh data available");
      // Optionally show a message that no notifications are available
    }
    // }
  };

  // Handle popup close
  const handleClosePopup = () => {
    console.log("Closing popup");
    setIsPopupOpen(false);
  };

  const updateSidebarMode = (sidebarSettings) => {
    updateSettings({
      layout1Settings: { leftSidebar: { ...sidebarSettings } },
    });
  };

  const handleSidebarToggle = () => {
    let { layout1Settings } = settings;
    let mode;
    if (isMdScreen) {
      mode = layout1Settings.leftSidebar.mode === "close" ? "mobile" : "close";
    } else {
      mode = layout1Settings.leftSidebar.mode === "full" ? "close" : "full";
    }
    updateSidebarMode({ mode });
  };

  // Function to handle mailto
  const handleMailClick = () => {
    if (userdata?.emailId) {
      const mailtoLink = `mailto:${userdata.emailId}?subject=Subject%20Here&body=Body%20Content%20Here`;
      window.location.href = mailtoLink;
    }
  };

  const handleHome = () => {
    navigate("/");
  };

  // Handle language menu open
  const handleLanguageMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  // Handle language change
  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    setAnchorEl(null);
  };

  // //Added by Parth.G to force logout on browser close
  // useEffect(() => {
  //   const handleTabClose = (e) => {
  //     // 1. Prepare logout payload
  //     const payload = JSON.stringify({ userId: userdata?.userId || "" });

  //     const empID = userdata?.employeeId;
  //     // const url = `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/Login/LogoutAPI?EmployeeID=${empID}`;
  //     // 2. Send logout to backend
  //     navigator.sendBeacon(
  //       `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/Login/LogoutAPI?EmployeeID=${empID}`
  //     ); // 🔁 Replace with your API endpoint

  //     // 3. Clear sessionStorage for session cleanup
  //     sessionStorage.clear();

  //     // 4. Trigger browser’s default tab close confirmation dialog
  //   };

  //   window.addEventListener("beforeunload", handleTabClose);

  //   return () => {
  //     window.removeEventListener("beforeunload", handleTabClose);
  //   };
  // }, [userdata?.userId]);
  // //End of Added by Parth.G to force logout on browser close

  return (
    <>
      <TopbarRoot>
        {/* Login Notification Popup */}
        <LoginNotificationPopup
          isOpen={isPopupOpen}
          onClose={handleClosePopup}
          notificationData={notificationData}
        />
        <TopbarContainer>
          {/* Center URL display */}
          <Box width="68%" sx={{ paddingLeft: 2 }}>
            <Typography
              variant="body1"
              color="inherit"
              sx={{ fontWeight: "bold", fontSize: "1.25rem" }}
            >
              {selectedPath && (
                <Typography
                  variant="body2"
                  color="inherit"
                  sx={{ marginLeft: 1, fontSize: "1rem" }}
                >
                  {selectedPath}
                </Typography>
              )}
            </Typography>
          </Box>

          <Box display="flex" alignItems="center">
            {/* Quick Notification Button - Always show, but only animate if there's data */}
            {hasNotificationData && (
              <NotificationProvider>
                <Tooltip title="Quick Reminder">
                  <ElectricBoltIcon
                    onClick={handleQuickReminderClick}
                    sx={{
                      mr: "10px",
                      cursor: "pointer",
                      color: "#ff7e00f7",
                      animation: hasNotificationData
                        ? `${flicker} 1.5s infinite`
                        : "none",
                      transformOrigin: "center",
                      "&:hover": {
                        animation: hasNotificationData
                          ? `${flicker} 1s infinite`
                          : "none",
                        color: "#ff7e00f7",
                      },
                    }}
                  />
                </Tooltip>
              </NotificationProvider>
            )}
            <NotificationProvider>
              <Tooltip title="Home">
              <HomeOutlined onClick={handleHome} sx={{ mr: "8px", cursor: "pointer" }} />
              </Tooltip>
            </NotificationProvider>
            {/* Tooltip Added By Madhuri.K On 12-06-2025 */}
            {/* <NotificationProvider>
            <MailOutline onClick={handleMailClick} sx={{ mr: 2 }} />
          </NotificationProvider> */}
            {/* <NotificationProvider>
            <StarOutline sx={{ mr: 2 }} />
          </NotificationProvider> */}
            {/* Tooltip Added By Madhuri.K On 12-06-2025 */}
            {/* <NotificationProvider>
             <Tooltip title="Alert / Notifications">
               <NotificationBar sx={{ mr: 2, cursor: "pointer" }} />
             </Tooltip>
          </NotificationProvider> */}
            <NotificationProvider>
              <Tooltip title="Alert">
                <Box component="span">
                  <NotificationBar sx={{ mr: "10px", cursor: "pointer", color: "red" }} />
                </Box>
              </Tooltip>
            </NotificationProvider>

            {/* <StyledIconButton onClick={handleLanguageMenuClick} sx={{ mr: 2 }}>
            <Globe />
          </StyledIconButton> */}

            <WhizMenu
              menuButton={
                <UserMenu>
                  <Hidden xsDown>
                    <Span sx={{ whiteSpace: "nowrap" }}>
                      Hi,{" "}
                      <strong>
                        {userdata?.employeeName
                          ?.replace(/\./g, " ") // replace dots with spaces
                          .split(" ") // split by space
                          .map(
                            (word) =>
                              word.charAt(0).toUpperCase() +
                              word.slice(1).toLowerCase()
                          )
                          .join(" ")}
                      </strong>
                    </Span>
                  </Hidden>
                <Box display="flex" flexDirection="column" alignItems="center">
                    <Avatar
                      src={storedImage}
                      sx={{ cursor: "pointer", width: 25, height: 25 }}
                    />
                    {/* Commented By Madhuri.K On 24-06-2025 */}
                    {/* <Span sx={{ fontSize: 12, color: "grey" }}>
                    {userdata?.roleName}
                  </Span> */}
                    {/* Modifyed By Madhuri.K On 24-06-2025 */}
                    <Tooltip title={userdata?.roleName || ""}>
                      <span style={{ fontSize: "0.9em", margin: 0, color: "grey" }}>
                        {userdata?.roleName?.length > 15
                          ? `${userdata.roleName.substring(0, 15)}...`
                          : userdata?.roleName}
                      </span>
                    </Tooltip>
                  </Box>
                </UserMenu>
              }
            >
              <StyledItem>
                <Link to="/landingPage">
                  <HomeOutlined />
                  <Span>Home</Span>
                </Link>
              </StyledItem>

              <StyledItem>
                <Link to="/page-layouts/user-profile">
                  <Person />
                  <Span>Profile</Span>
                </Link>
              </StyledItem>

              <StyledItem onClick={logout}>
                <PowerSettingsNew />
                <Span>Logout</Span>
              </StyledItem>
            </WhizMenu>

            <Menu
              anchorEl={anchorEl}
              open={open}
              onClose={() => setAnchorEl(null)}
              PaperProps={{ sx: { maxHeight: 200, width: 150 } }}
            >
              <MenuItem onClick={() => handleLanguageChange("en")}>
                <ListItemIcon>
                  <span role="img" aria-label="English">
                    🇬🇧
                  </span>
                </ListItemIcon>
                <Typography variant="body2">English</Typography>
              </MenuItem>
              {/* <MenuItem onClick={() => handleLanguageChange("es")}>
              <ListItemIcon>
                <span role="img" aria-label="Spanish">
                  🇪🇸
                </span>
              </ListItemIcon>
              <Typography variant="body2">Español</Typography>
            </MenuItem> */}
              <MenuItem onClick={() => handleLanguageChange("mr")}>
                <ListItemIcon>
                  <span role="img" aria-label="Marathi">
                    🇲🇹
                  </span>
                </ListItemIcon>
                <Typography variant="body2">Marathi</Typography>
              </MenuItem>

              {/* Add more languages as needed */}
            </Menu>
          </Box>
        </TopbarContainer>
      </TopbarRoot>
    </>
  );
};

export default memo(Layout1Topbar);
