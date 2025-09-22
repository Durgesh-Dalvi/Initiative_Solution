import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Drawer,
  IconButton,
  Tooltip,
  ThemeProvider,
  useMediaQuery,
  useTheme,
  Card,
  CardContent,
  Chip,
  Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { MenuItem, Select, FormControl } from "@mui/material";
import GetInitiativeHistory from "app/hooks/Editpage/GetInitiativeHistory";
import useSettings from "app/hooks/useSettings";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const InitiativeHistoryDrawerMb = ({ isOpen, onClose, id1 }) => {
  const [initiativeHistory, setInitiativeHistory] = useState(null);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [selectedAction, setSelectedAction] = useState("SYS_REJECT");
  const [displayedHistory, setDisplayedHistory] = useState([]);
  const [selectedField, setSelectedField] = useState("");
  const [selectedBy, setSelectedBy] = useState("");
  const [itemsToShow, setItemsToShow] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedComments, setExpandedComments] = useState({});
  const [expandedFromStage, setExpandedFromStage] = useState({});
  const [expandedToStage, setExpandedToStage] = useState({});
  const [dropdownOptions, setDropdownOptions] = useState({
    priorityOptions: [],
    statusOptions: [],
    employeeOptions: [],
  });

  const actionOptions = [
    { value: "SYS_APPROVE", label: "Approved" },
    { value: "SYS_REJECT", label: "Rejected" },
    { value: "SYS_SUBMIT", label: "Submitted" },
  ];

  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const { settings } = useSettings();
  const theme = useTheme();
  const isMobile = useMediaQuery("(max-width:768px)");
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

  const toggleComment = (index) => {
    setExpandedComments((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

    const toggleFromStage = (index) => {
    setExpandedFromStage((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };
    const toggleToStage = (index) => {
    setExpandedToStage((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        const history = await GetInitiativeHistory(
          id1,
          currentPage,
          selectedAction
        );
        setInitiativeHistory(history);
        setFilteredHistory(history.data.listInitiativeHistoryListEntity);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [id1, currentPage, selectedAction]);


  const fetchDropdownData = async (fieldName, setOptionsCallback) => {
    try {
      // const response = await fetch(
      //   `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/InitiativeDetail/GetDropDownDetails?&userID=${employeeId}&FieldName=${fieldName}`,
      //   {
      //     method: "GET",
      //     headers: {
      //       Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
      //     },
      //   }
      // );
      var url=`/api/InitiativeDetail/GetDropDownDetails?&userID=${employeeId}&FieldName=${fieldName}`
      const response = await AxiosInstance1.get(url);
      
      if (!response.status==200) {
        throw new Error(`Failed to fetch options for ${fieldName}`);
      }

      const data = await response.data;
      const options = data.data.listInitiativeDetailDropDownEntity.map(
        (item) => ({
          key: item.id,
          text: item.name,
        })
      );
      setOptionsCallback(options);
    } catch (error) {
      console.error(`Error fetching options for ${fieldName}:`, error);
    }
  };

  useEffect(() => {
    fetchDropdownData("priorityid", (options) =>
      setDropdownOptions((prev) => ({
        ...prev,
        priorityOptions: options,
      }))
    );
    fetchDropdownData("actionstatus", (options) =>
      setDropdownOptions((prev) => ({
        ...prev,
        statusOptions: options,
      }))
    );
    fetchDropdownData("customfieldnumeric1", (options) =>
      setDropdownOptions((prev) => ({
        ...prev,
        employeeOptions: options,
      }))
    );
  }, []);

useEffect(() => {
  // Always update the state, regardless of whether there's data or not
  const allHistory = initiativeHistory?.data?.listInitiativeHistoryListEntity || [];
  setFilteredHistory(allHistory);
  setDisplayedHistory(allHistory.slice(0, itemsToShow));
}, [initiativeHistory, itemsToShow, selectedAction]);

// Improved onActionChange function
const onActionChange = (event) => {
  setSelectedAction(event.target.value);
  setCurrentPage(1);
  setItemsToShow(5);
  // Reset expanded states when changing action
  setExpandedComments({});
  setExpandedFromStage({});
  setExpandedToStage({});
};
  console.log("filteredHistory length:", filteredHistory.length);
  console.log("itemsToShow:", itemsToShow);
  const handleMoreItems = () => {
    setItemsToShow((prev) => prev + 5);
  };

  const handleLessItems = () => {
    setItemsToShow((prev) => Math.max(prev - 5, 5)); // Minimum 5 items
  };

  const handleFieldChange = (event) => {
    setSelectedField(event.target.value);
  };

  const handleByChange = (event) => {
    setSelectedBy(event.target.value);
  };

  // Mobile drawer width
  const getDrawerWidth = () => {
    return "95vw";
  };

  // Format date helper
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  };

  // Get action color
  const getActionColor = (actionType) => {
    switch (actionType?.toLowerCase()) {
      case "approved":
      case "sys_approve":
        return "success";
      case "rejected":
      case "sys_reject":
        return "error";
      case "submitted":
      case "sys_submit":
        return "primary";
      default:
        return "default";
    }
  };

  // Mobile card-based view
  const renderContent = () => {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {displayedHistory?.length > 0 ? (
          displayedHistory.map((item, index) => (
            <Card
              key={index}
              variant="outlined"
              sx={{
                borderRadius: 1,
                boxShadow: 1,             
              }}
            >
              <CardContent sx={{ padding: "8px 12px !important" }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "end",
                    // alignItems: "flex-start",
                    mb: 1,
                  }}
                >
                  <Chip
                    label={item.actionType}
                    color={getActionColor(item.actionType)}
                    size="small"
                    sx={{ height: 20, fontSize: "0.65rem" }}
                  />
                </Box>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <Box>
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      sx={{ fontSize: "0.7rem" }}
                    >
                      From Stage
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "0.8rem",
                        fontWeight: 500,
                        overflow: "hidden",
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: expandedFromStage[index] ? "none" : 2,
                        whiteSpace: expandedFromStage[index]
                          ? "normal"
                          : "initial",
                      }}
                    >
                      {item.fromStage || "N/A"}
                    </Typography>
                    {item.fromStage?.length > 100 && (
                      <Button
                        onClick={() => toggleFromStage(index)}
                        size="small"
                        sx={{
                          textTransform: "none",
                          fontSize: "0.7rem",
                          padding: 0,
                        }}
                      >
                        {expandedFromStage[index] ? "Show Less" : "Show More"}
                      </Button>
                    )}
                  </Box>
                  <Box>
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      sx={{ fontSize: "0.7rem" }}
                    >
                      To Stage
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "0.8rem",
                        fontWeight: 500,
                        overflow: "hidden",
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: expandedToStage[index] ? "none" : 2,
                        whiteSpace: expandedToStage[index]
                          ? "normal"
                          : "initial",
                      }}
                    >
                      {item.toStage || "N/A"}
                    </Typography>
                    {item.toStage?.length > 100 && (
                      <Button
                        onClick={() => toggleToStage(index)}
                        size="small"
                        sx={{
                          textTransform: "none",
                          fontSize: "0.7rem",
                          padding: 0,
                        }}
                      >
                        {expandedToStage[index] ? "Show Less" : "Show More"}
                      </Button>
                    )}
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <Box>
                    {" "}
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      sx={{ fontSize: "0.7rem" }}
                    >
                      Approver
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ fontSize: "0.8rem", fontWeight: 500 }}
                    >
                      {item.userName || "N/A"}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      sx={{ fontSize: "0.7rem" }}
                    >
                      Event Time
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ fontSize: "0.8rem", fontWeight: 500 }}
                    >
                      {formatDate(item.eventTime)}
                    </Typography>
                  </Box>{" "}
                </Box>
                {item.comments && (
                  <Box>
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      sx={{ fontSize: "0.7rem" }}
                    >
                      Comments
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "0.8rem",
                        fontWeight: 500,
                        overflow: "hidden",
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: expandedComments[index] ? "none" : 2,
                        whiteSpace: expandedComments[index]
                          ? "normal"
                          : "initial",
                      }}
                    >
                      {item.comments || "N/A"}
                    </Typography>
                    {item.comments?.length > 100 && (
                      <Button
                        onClick={() => toggleComment(index)}
                        size="small"
                        sx={{
                          textTransform: "none",
                          fontSize: "0.7rem",
                          padding: 0,
                        }}
                      >
                        {expandedComments[index] ? "Show Less" : "Show More"}
                      </Button>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card variant="outlined">
            <CardContent sx={{ textAlign: "center", p: "0.8rem" }}>
              <Typography
                variant="body2"
                color="textPrimary"
                // sx={{ fontStyle: "italic" }}
              >
                There are no items to show in this view.
              </Typography>
            </CardContent>
          </Card>
        )}
      </Box>
    );
  };

  return (
    <ThemeProvider theme={settings.themes[settings.activeTheme]}>
      <Drawer
        anchor="right"
        open={isOpen}
        onClose={onClose}
        PaperProps={{
          sx: {
            width: getDrawerWidth(),
            maxWidth: "100vw",
          },
        }}
      >
        <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
          {/* Header Section */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#e7edf0",
              p: 1,
              flexShrink: 0,
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: "bold", m: 0 }}>
              Initiative History
            </Typography>
            <IconButton onClick={onClose} size="small">
              <Tooltip title="Close">
                <CloseIcon />
              </Tooltip>
            </IconButton>
          </Box>

          {/* Content Section */}
          <Box
            sx={{
              p: 1.5,
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minHeight: 0, // Important for flex overflow
            }}
          >
            {/* Action Taken Section - Reduced gap */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: 1, // Reduced gap
                gap: 0.5, // Reduced gap between elements
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  fontSize: "0.8rem",
                  whiteSpace: "nowrap",
                  fontWeight: "500",
                  minWidth: "fit-content",
                }}
              >
                Action Taken
              </Typography>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <Select
                  value={selectedAction}
                  onChange={onActionChange}
                  displayEmpty
                  sx={{
                    fontSize: "0.75rem",
                    height: "28px", // Reduced height
                  }}
                >
                  {actionOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value} sx={{ minHeight: '2em' }}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Content Section - Scrollable */}
            <Box
              sx={{
                flex: 1,
                overflow: "auto",
                mb: 1, // Small margin before pagination
              }}
            >
              {renderContent()}
            </Box>

            {/* More/Less Button Section */}
            {filteredHistory?.length > 0 && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  //   flexShrink: 1,
                  py: 1,
                  gap: 1,
                }}
              >
                {itemsToShow < filteredHistory.length && (
                  <Button
                    onClick={handleMoreItems}
                    variant="outlined"
                    size="small"
                    sx={{
                      fontSize: "0.7rem",
                      px: 2,
                    }}
                  >
                    More
                  </Button>
                )}
                {itemsToShow > 5 && (
                  <Button
                    onClick={handleLessItems}
                    variant="outlined"
                    size="small"
                    sx={{
                      fontSize: "0.7rem",
                      px: 2,
                    }}
                  >
                    Less
                  </Button>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Drawer>
    </ThemeProvider>
  );
};

export default InitiativeHistoryDrawerMb;
