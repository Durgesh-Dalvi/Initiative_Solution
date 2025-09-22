import { memo, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Box,
  styled,
  IconButton,
  useMediaQuery,
  Menu,
  useTheme,
  MenuItem,
  Typography,
  Avatar,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import useSettings from "app/hooks/useSettings";
import { NotificationProvider } from "app/contexts/NotificationContext";
import { NotificationBar } from "app/components/NotificationBar";
import { themeShadows } from "app/components/WhizTheme/themeColors";
import { topBarHeight } from "app/utils/constant";
import { WhizMenu, WhizSearchBox } from "app/components";
import { Span } from "app/components/Typography";
import Person from "@mui/icons-material/Person";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import PowerSettingsNew from "@mui/icons-material/PowerSettingsNew";
import useAuth from "app/hooks/useAuth";
import WhizMenuMb from "./WhizMenuMb";
import NotificationBarMb from "app/components/NotificationBar/NotificationBarMb";

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.text.primary,
  padding: "0",
}));

const TopbarRoot = styled("div")({
  top: 0,
  zIndex: 96,
  height: topBarHeight,
  boxShadow: themeShadows[8],
  transition: "all 0.3s ease",
});

const UserMenu = styled(Box)({
  padding: 4,
  display: "flex",
  borderRadius: 24,
  cursor: "pointer",
  alignItems: "center",
  "& span": { margin: "0 8px" },
});

const StyledItem = styled(MenuItem)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  minWidth: 185,
  padding: "4px 12px",
  minHeight: "28px",
  "& a": {
    width: "100%",
    display: "flex",
    alignItems: "center",
    textDecoration: "none",
    gap: "3px",
  },
  "& span": { fontSize: "medium", color: theme.palette.text.primary },
  "&.MuiMenuItem-root": {
    paddingTop: "5px",
    paddingBottom: "5px",
  },
}));

const TopbarContainer = styled(Box)(({ theme }) => ({
  padding: "8px",
  paddingLeft: 18,
  paddingRight: 20,
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  background: theme.palette.primary.main,
  [theme.breakpoints.down("sm")]: { paddingLeft: 16, paddingRight: 16 },
  [theme.breakpoints.down("xs")]: { paddingLeft: 14, paddingRight: 16 },
}));

const Layout1Topbar = () => {
  const theme = useTheme();
  const { settings, updateSettings } = useSettings();
  const isMdScreen = useMediaQuery(theme.breakpoints.down("md"));
  const location = useLocation();
  const storedImage = sessionStorage.getItem("UserProfilePic");
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const [selectedPath, setSelectedPath] = useState("");
  const { logout, user } = useAuth();

  useEffect(() => {
    // Retrieve the selected path from sessionStorage
    const storedPath = sessionStorage.getItem("selectedPath");

    console.log("storedPath", location.pathname);
    if (location.pathname === "/" || location.pathname === "/landingPage") {
      setSelectedPath("My Dashboard");
    } else if (location.pathname === "/InitiativeManagement") {
      setSelectedPath("Initiative Management");
    } else {
      setSelectedPath(storedPath || "");
    }
  }, [location.pathname]);

  const updateSidebarMode = (sidebarSettings) => {
    updateSettings({
      layout1Settings: { leftSidebar: { ...sidebarSettings } },
    });
  };

  const handleSidebarToggle = () => {
    let { layout1Settings } = settings;
    let mode = isMdScreen
      ? layout1Settings.leftSidebar.mode === "close"
        ? "mobile"
        : "close"
      : layout1Settings.leftSidebar.mode === "full"
      ? "close"
      : "full";
    updateSidebarMode({ mode });
  };

  return (
    <TopbarRoot>
      <TopbarContainer>
        <Box width="70%" display="flex" alignItems="center">
          <StyledIconButton onClick={handleSidebarToggle}>
            <MenuIcon /> {/* Menu icon added */}
          </StyledIconButton>
          <Typography
            variant="body1"
            color="inherit"
            sx={{ fontWeight: "bold", fontSize: "1.25rem" }}
          >
            {selectedPath && (
              <Typography
                variant="body2"
                color="inherit"
                sx={{ marginLeft: 1, fontWeight: "bold", fontSize: "0.7rem" }}
              >
                {selectedPath}
              </Typography>
            )}
          </Typography>
        </Box>

        <Box display="flex" alignItems="center">
          <NotificationProvider>
            <NotificationBarMb sx={{ mr: 2 }} />
          </NotificationProvider>
          <WhizMenuMb
            horizontalPosition="right"
            verticalPosition="bottom"
            width="160px"
            sx={{ backgroundColor: "green" }}
            menuButton={
              <UserMenu>
                <Box display="flex" flexDirection="column" alignItems="center">
                  <Avatar
                    src={storedImage}
                    sx={{ cursor: "pointer", width: 30, height: 30 }}
                  />
                </Box>
              </UserMenu>
            }
          >
            {/* <Span
              sx={{
                fontSize: 12,
                display: "block",
                textAlign: "center",
                paddingTop: "5px",
              }}
            >
              <strong>{userdata?.employeeName}1</strong>
            </Span>
            <Span
              sx={{
                fontSize: 10,
                textAlign: "center",
                display: "block",
                color: "grey",
              }}
            >
              ({userdata?.roleName})
            </Span> */}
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
          </WhizMenuMb>
        </Box>
      </TopbarContainer>
    </TopbarRoot>
  );
};

export default memo(Layout1Topbar);
