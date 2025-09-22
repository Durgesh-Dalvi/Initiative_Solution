import { Fragment, useState, useEffect } from "react";
import {
  Box,
  Badge,
  IconButton,
  ThemeProvider,
  Drawer,
  Typography,
  Tooltip,
  useMediaQuery,
  useTheme,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";
import { Table } from "react-bootstrap";
import { NotificationsNone } from "@mui/icons-material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CloseIcon from "@mui/icons-material/Close";
import moment from "moment";
import useSettings from "app/hooks/useSettings";
import notification from "../../hooks/notification/notification";
import alertDurations from "../../hooks/notification/alertDurations";
import "./Notification.css";

export default function NotificationBarMb() {
  const { settings } = useSettings();
  const theme = useTheme();
  const isMobile = useMediaQuery("(max-width:768px)"); 
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md")); 

  const [panelOpen, setPanelOpen] = useState(false);
  const [duration, setDuration] = useState("2. Today");
  const [page, setPage] = useState(1);
  const [apiNotifications, setApiNotifications] = useState([]);
  const [alertOptions, setAlertOptions] = useState([]);
  const itemsPerPage = 5;

  const { notification: fetchedNotifications, loading } = notification(
    "",
    duration,
    page
  );
  const { alert, loading: alertLoading } = alertDurations();

  useEffect(() => {
    if (!loading && fetchedNotifications?.listInitiativeAlertsEntity) {
      setApiNotifications(fetchedNotifications.listInitiativeAlertsEntity);
    }
  }, [fetchedNotifications, loading, duration, page]);

  useEffect(() => {
    if (!alertLoading && alert?.listAlterDurationEntity) {
      setAlertOptions(
        alert.listAlterDurationEntity.map((opt) => ({
          key: opt.id,
          text: opt.value,
        }))
      );
    }
  }, [alert, alertLoading]);

  const handleDurationChange = (event) => {
    setDuration(event.target.value);
    setPage(1);
  };

  const handleDrawerToggle = () => {
    setPanelOpen(!panelOpen);
    if (panelOpen) {
      setDuration("2. Today");
      setPage(1);
    }
  };

  const handlePreviousPage = () => {
    setPage((prevPage) => Math.max(prevPage - 1, 1));
  };

  const handleNextPage = () => {
    setPage((prevPage) => prevPage + 1);
  };

  const paginatedNotifications = Array.isArray(
    fetchedNotifications?.listInitiativeAlertsEntity
  )
    ? fetchedNotifications.listInitiativeAlertsEntity
    : [];

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return moment(dateString, "MMM DD YYYY hh:mmA").format(
      isMobile ? "DD/MM/YY" : "DD/MM/YYYY"
    );
  };

  // Dynamic drawer width based on screen size
  const getDrawerWidth = () => {
    if (isMobile) return "90vw";
    if (isTablet) return "80vw";
    return "60vw"; // Desktop fallback
  };

  return (
    <Fragment>
      <IconButton onClick={handleDrawerToggle}>
        <Badge color="secondary" badgeContent={apiNotifications?.length || 0}>
          <NotificationsNone sx={{ color: "text.primary" }} />
        </Badge>
      </IconButton>

      <ThemeProvider theme={settings.themes[settings.activeTheme]}>
        <Drawer
          anchor="right"
          open={panelOpen}
          onClose={handleDrawerToggle}
          PaperProps={{
            sx: {
              width: getDrawerWidth(),
              maxWidth: "100vw",
            },
          }}
        >
          <Box
            sx={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header Section */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#e7edf0",
                padding: isMobile ? "8px 12px" : "10px 16px",
                flexShrink: 0,
              }}
            >
              <Typography
                variant={isMobile ? "subtitle1" : "h6"}
                sx={{ fontWeight: "bold", margin: 0 }}
              >
                Alert
              </Typography>
              <IconButton
                onClick={handleDrawerToggle}
                size={isMobile ? "small" : "medium"}
              >
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </Box>

            {/* Content Section */}
            <Box
              sx={{
                padding: isMobile ? 2 : 3,
                flex: 1,
                display: "flex",
                flexDirection: "column",
                paddingBottom: isMobile ? 1 : 2, // Reduce bottom padding
              }}
            >
              {/* Title and Duration Section - All on same line */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 3,
                  flexWrap: "nowrap",
                  gap: 1,
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}
                >
                  <NotificationsNone
                    sx={{
                      color: "#fd7e14",
                      mr: 1,
                      fontSize: isMobile ? "1.2rem" : "1.5rem",
                    }}
                  />
                  <Typography
                    variant={isMobile ? "body1" : "h6"}
                    sx={{
                      fontWeight: "bold",
                      margin: 0,
                      fontSize: isMobile ? "0.875rem" : "1.25rem",
                    }}
                  >
                    Alerts
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flexShrink: 0,
                    minWidth: 0,
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      mr: 1,
                      fontSize: isMobile ? "0.75rem" : "1rem",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    Duration
                  </Typography>
                  <FormControl 
                    size="small"
                    sx={{ 
                      minWidth: isMobile ? 120 : 200,
                      width: isMobile ? 120 : 200,
                    }}
                  >
                    <Select
                      value={duration}
                      onChange={handleDurationChange}
                      displayEmpty
                      sx={{
                        fontSize: isMobile ? "0.75rem" : "0.875rem",
                        height: isMobile ? "32px" : "40px",
                        "& .MuiSelect-select": {
                          padding: isMobile ? "6px 8px" : "8px 12px",
                        },
                      }}
                      MenuProps={{
                        PaperProps: {
                          sx: {
                            maxHeight: 200,
                            "& .MuiMenuItem-root": {
                              fontSize: isMobile ? "0.75rem" : "0.875rem",
                              minHeight: "28px", // Reduced height between menu options
                              padding: "4px 12px", // Reduced padding for tighter spacing
                            },
                          },
                        },
                        anchorOrigin: {
                          vertical: "bottom",
                          horizontal: "left",
                        },
                        transformOrigin: {
                          vertical: "top",
                          horizontal: "left",
                        },
                      }}
                    >
                      <MenuItem value="" disabled>
                        Select Duration
                      </MenuItem>
                      {alertOptions.map((option) => (
                        <MenuItem key={option.key} value={option.key}>
                          {option.text}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {/* Table Section - Fixed width and no horizontal scroll */}
              <Box
                sx={{
                  flex: 1,
                  width: "100%",
                  overflow: "visible",
                  marginBottom: 0,
                  paddingBottom: 0,
                  display: "contents"
                }}
              >
                <div
                  style={{ width: "100%", marginBottom: 0, paddingBottom: 0 }}
                  className="table-container"
                >
                  <Table
                    striped
                    bordered
                    hover
                    size={isMobile ? "sm" : undefined}
                    style={{
                      width: "100%",
                      tableLayout: "fixed",
                      marginBottom: 0,
                      borderCollapse: "collapse",
                    }}
                  >
                    <thead>
                      <tr>
                        <th
                          style={{
                            fontSize: isMobile ? "0.6rem" : "0.875rem",
                            width: isMobile ? "35%" : "auto",
                            padding: isMobile ? "4px 2px" : "8px",
                          }}
                        >
                          Initiative Title
                        </th>
                        <th
                          style={{
                            fontSize: isMobile ? "0.6rem" : "0.875rem",
                            width: isMobile ? "20%" : "auto",
                            padding: isMobile ? "4px 2px" : "8px",
                          }}
                        >
                          Flag To
                        </th>
                        <th
                          style={{
                            fontSize: isMobile ? "0.6rem" : "0.875rem",
                            width: isMobile ? "22.5%" : "auto",
                            padding: isMobile ? "4px 2px" : "8px",
                          }}
                        >
                          Created Date
                        </th>
                        <th
                          style={{
                            fontSize: isMobile ? "0.6rem" : "0.875rem",
                            width: isMobile ? "22.5%" : "auto",
                            padding: isMobile ? "4px 2px" : "8px",
                          }}
                        >
                          Due Date
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedNotifications.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            style={{
                              textAlign: "center",
                              color: "#666",
                              fontSize: isMobile ? "0.8rem" : "1rem",
                              padding: isMobile ? "7px" : "20px",
                            }}
                          >
                            There are no items to show in this view.
                          </td>
                        </tr>
                      ) : (
                        paginatedNotifications.map((notification) => (
                          <tr
                            key={notification.uniqueID}
                            style={{
                              backgroundColor:
                                notification.dueDateState === "L"
                                  ? "#f0f0f0"
                                  : "transparent",
                            }}
                           
                          >
                            <td
                              style={{
                                fontSize: isMobile ? "0.7rem" : "0.875rem",
                                padding: isMobile ? "6px 4px" : "12px",
                                wordWrap: "break-word",
                                overflow: "hidden",
                              }}
                            >
                              
                                {isMobile && notification.title.length > 25
                                  ? `${notification.title.substring(0, 25)}...`
                                  : notification.title}
                            </td>
                            <td
                              style={{
                                fontSize: isMobile ? "0.7rem" : "0.875rem",
                                padding: isMobile ? "6px 4px" : "12px",
                                wordWrap: "break-word",
                                overflow: "hidden",
                              }}
                            >
                              {isMobile && notification.contextType?.length > 12
                                ? `${notification.contextType.substring(
                                    0,
                                    12
                                  )}...`
                                : notification.contextType}
                            </td>
                            <td
                              style={{
                                fontSize: isMobile ? "0.7rem" : "0.875rem",
                                padding: isMobile ? "6px 4px" : "12px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {formatDate(notification.dueDate)}
                            </td>
                            <td
                              style={{
                                fontSize: isMobile ? "0.7rem" : "0.875rem",
                                padding: isMobile ? "6px 4px" : "12px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {formatDate(notification.dueDate)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>
              </Box>

              {/* Pagination Section - Immediately after table */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  margin: 0,
                  padding: 0,
                  marginTop: 0,
                  paddingTop: 0,
                  flexShrink: 0,
                  minHeight: "auto",
                }}
              >
                <IconButton
                  onClick={handlePreviousPage}
                  disabled={page === 1}
                  size={isMobile ? "small" : "medium"}
                >
                  <ArrowBackIcon />
                </IconButton>
                <Typography
                  sx={{
                    margin: "0 10px",
                    fontSize: isMobile ? "0.875rem" : "1rem",
                  }}
                >
                  Page {page}
                </Typography>
                <IconButton
                  onClick={handleNextPage}
                  disabled={
                    fetchedNotifications?.listInitiativeAlertsEntity?.length <
                    itemsPerPage
                  }
                  size={isMobile ? "small" : "medium"}
                >
                  <ArrowForwardIcon />
                </IconButton>
              </Box>
            </Box>
          </Box>
        </Drawer>
      </ThemeProvider>
    </Fragment>
  );
}