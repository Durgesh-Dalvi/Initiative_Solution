import React, { useEffect, useState } from "react";
import {
  PrimaryButton,
  Stack,
  Label,
  getTheme,
  mergeStyles,
  Dialog,
  DialogType,
  DialogFooter,
} from "@fluentui/react";
import {
  Box,
  Table,
  TableHead,
  TableRow,
  TableCell,
  Card,
  CardContent,
  Grid,
  IconButton,
  Typography,
  TableBody,
  Avatar,
} from "@mui/material";

// import 'primereact/resources/themes/lara-light-blue/theme.css'; // You can pick any theme here
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

import axios from "axios";
// import CustomProgressBar from "app/utils/CustomProgressBar";
import { Menu, MenuItem } from "@mui/material";
import GetIniLinkingDetails from "../../../hooks/InitiativeLinking/GetIniLinkingDetails";
import { mergeStyleSets } from "@fluentui/react/lib/Styling";
import { Tooltip } from "@mui/material";
import { FaSync } from "react-icons/fa";
// import commentcolor from "../../../../assets/img/comment-color.svg";
import SearchIcon from "../../../../assets/img/serachlist-icn.svg";
import InitiativeIcon from "../../../../assets/img/initiative-management-icn-change.svg";
import SearchRedIcon from "assets/img/searchlist-red-icn.svg";
import SearchAdvanceForm from "./SearchAdvanceForm";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import PlaylistAddOutlinedIcon from "@mui/icons-material/PlaylistAddOutlined";
import DriveFileMoveOutlinedIcon from "@mui/icons-material/DriveFileMoveOutlined";
import LinkOffOutlinedIcon from "@mui/icons-material/LinkOffOutlined";
import DatasetLinkedOutlinedIcon from "@mui/icons-material/DatasetLinkedOutlined";
import LayersClearOutlinedIcon from "@mui/icons-material/LayersClearOutlined";
import MoreHorizOutlinedIcon from "@mui/icons-material/MoreHorizOutlined";
import GridOffOutlinedIcon from "@mui/icons-material/GridOffOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import ArrowRightOutlinedIcon from "@mui/icons-material/ArrowRightOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CircularProgress from "@mui/material/CircularProgress";
import { toast } from "react-toastify";
// import { Table } from "react-bootstrap";
import "app/style_custom.css";
import AddChildDrawer from "./AddChildDrawer";
import MoveInitiativeDrawer from "./MoveInitiativeDrawer";
import LinkToProgramDrawer from "./LinkToProgramDrawer";
import RemoveLinkingModal from "./RemoveLinkingModal";
import ProjectMappingDrawer from "./ProjectMappingDrawer";
import MilestoneMappingDrawer from "./MilestoneMappingDrawer";
import RemoveProgramLinkingModal from "./RemoveProgramLinkingModal";
import IniLinkingProgressBar from "app/utils/IniLinkingProgressBar";
// Added by Gauri for Role Access on 24 Apr 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "../../../TagNames/tag";
import ParentChildInitiativeDrawer from "./ParentChildInitiativeDrawer";
import AxiosInstance from "app/hooks/AxiosInstance/AxiosInstance";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";
import ViewProjectDetailsDrawer from "./ViewProjectDetailsDrawer";
import ViewMilestoneDetailsDrawer from "./ViewMilestoneDetailsDrawer";
// import { NodeService } from './service/NodeService';

// Added by Gauri to remove filter on page reload on 17 Apr 2025
if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
  sessionStorage.removeItem("formValues");
}

const InitiativeLinking = () => {
  const initialState = {
    intNatureOfDemandID: String(1),
    strStatusID: String(6),
    Command: "Default",
    // intNatureOfDemandID: null,
    // strStatusID: null,
  };

  const [formValues, setFormValues] = useState(initialState);
  const [isLoading, setIsLoading] = useState(false);
  const [childDrawerOpen, setChildDrawerOpen] = useState(false);
  const [moveToDrawerOpen, setMoveToDrawerOpen] = useState(false);
  const [removeModalOpen, setRemoveModalOpen] = useState(false);
  const [resetDataModal, setResetDataModal] = useState(false);
  const [removeProgramModalOpen, setRemoveProgramModalOpen] = useState(false);
  const [linkProgramDrawerOpen, setLinkProgramDrawerOpen] = useState(false);
  const [viewProjDetlsDrawerOpen, setViewProjDetlsDrawerOpen] = useState(false);
  const [viewMilestoneDrawerOpen, setViewMilestoneDrawerOpen] = useState(false);
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(false);
  const [milestoneDrawerOpen, setMilestoneDrawerOpen] = useState(false);
  const [treeDrawerOpen, setTreeDrawerOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [iniLinkingData, setIniLinkingData] = useState([]);
  const [refreshData, setRefreshData] = useState([]);
  const [initiativeStageData, setInitiativeStageData] = useState([]);
  const [expandedRows, setExpandedRows] = useState({});
  const [moreOptions, setMoreOptions] = useState(null);
  const [initiativeId, setInitiativeId] = useState(null);
  const [initiativeTitle, setInitiativeTitle] = useState(null);
  const [projMilestoneId, setProjMilestoneId] = useState(null);
  // const [milestoneId, setMilestoneId] = useState(null);
  const [uniqueId, setUniqueId] = useState(null);
  const [prefix, setPrefix] = useState(null);
  // const [apiData, setApiData] = useState([]);
  const [modifiedDate, setModifiedDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refresh, setRefresh] = useState(false);
  const [cstageName, setCStageName] = useState(0);
  const [dewdate, setDewdate] = useState(0);
  const [dueInDays, setDueInDays] = useState(0);
  // const IniLinkingDetails = GetIniLinkingDetails(searchFilters, pageNo);
  const [pageNo, setPageNo] = useState(1);
  // const [searchFilters, setSearchFilters] = useState({
  //   intNatureOfDemandID: String(1),
  //   strStatusID: String(6),
  //   Command: "Default",
  //   PageNumber: 1,
  // });
  const [searchFilters, setSearchFilters] = useState({
    // intNatureOfDemandID: String(1),
    // strStatusID: String(6),
    // Command: "Search"
  });
  const [natureOfInitiativeOptions, setNatureOfInitiativeOptions] = useState(
    []
  );
  const [initiativeStatusOptions, setInitiativeStatusOptions] = useState([]);
  const { iniLinking, loading, error } = GetIniLinkingDetails(
    searchFilters,
    pageNo,
    refresh
  );
  const [nodes, setNodes] = useState([]);

  useEffect(() => {
    sessionStorage.setItem("formValues", JSON.stringify(formValues));
  }, [formValues]);

  const [selectedLabels, setSelectedLabels] = useState({
    intNatureOfDemandName: "",
    strStatusName: "",
  });

  // Added by Gauri for Role Access on 24 Apr 2025
  const tagId = tagMappings["Initiative Linking"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const viewPermission =
    getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  console.log("Fetched IniLinkingDetails:", iniLinking);

  // Add this CSS to your stylesheet or in a <style> tag
  const customStyles = `
  .tree-row-color-0 {
    background-color: #ffffff !important;
  }
  .tree-row-color-1 {
    background-color: #f9f9f9 !important;
  }
  .tree-row-color-0 td {
    background-color: #ffffff !important;
  }
  .tree-row-color-1 td {
    background-color: #f9f9f9 !important;
  }
  
  /* Highlight parent row with light sky blue */
  .parent-highlight {
    background-color: #e6f6ff !important;
  }
  .parent-highlight td {
    background-color: #e6f6ff !important;
  }`;

  const refreshIniLinkingData = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeName = userdata?.employeeName;

    try {
      setIsLoading(true);
      const url = `/api/InitiativeTracking/GetInitiativeDataRefresh?UserName=${employeeName}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        setResetDataModal(false);
        return false;
      }

      // const data = await response.json();
      const data = response.data;
      console.log("API Response Data:", data);
      setRefreshData(data.data.result.ReulstRefersh[0]);
      toast.success(refreshData.message || "Data refreshed successfully!"); // Show success toast
      setResetDataModal(false);
      window.location.reload();
    } catch (error) {
      console.error("Fetch error:", error.message); // This will show CORS or network issues
      setResetDataModal(false);
      if (error.response?.data?.message?.includes("Database")) {
        console.error(
          "Database connection error:",
          error.response?.data?.message
        );
        toast.error(error.response?.data?.message);
      } else if (error.message?.includes("timeout")) {
        toast.error(error.message);
      } else {
        toast.error("Failed to load project details");
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const classNames = mergeStyleSets({
    tableContainer: {
      width: "100%",
      overflowX: "hidden",
    },
    table: {
      minWidth: 650,
      width: "100%",
    },
    drawerHeader: {
      display: "flex",
      justifyContent: "space-between",
      padding: "10px 20px",
      borderBottom: "1px solid grey",
    },
    drawerContent: {
      padding: "20px",
    },
    inputRow: {
      display: "flex",
      justifyContent: "space-between",
      gap: "20px",
      marginTop: "20px",
    },
    saveButtonRow: {
      display: "flex",
      justifyContent: "flex-end",
      marginTop: "20px",
    },
    stripedRow: {
      backgroundColor: "#f9f9f9",
      border: "1px solid rgb(5, 3, 3)",
    },
    // iconStyle: {
    //   color: "#8e8e8e",
    //   fontSize: "1.2rem !important",
    // }
    parentIconStyle: {
      // color: "#8e8e8e",
      color: "#5a77c9",
      fontSize: "1.5rem !important", // Larger size for parent
      width: "22px",
    },
    childIconStyle: {
      color: "#5a77c9",
      fontSize: "1.1rem !important", // Smaller size for child
      width: "18px",
    },
  });

  const getIconByPrefix = (prefix, isParent) => {
    const iconClass =
      isParent === "0" ? classNames.parentIconStyle : classNames.childIconStyle;

    switch (prefix) {
      case "INIT":
        // return <SettingsOutlinedIcon className={iconClass} />;
        return <img src={InitiativeIcon} alt="" className={iconClass} />;
      case "PROJ":
        return <ListAltOutlinedIcon className={iconClass} />;
      case "MILE":
        return <FlagOutlinedIcon className={iconClass} />;
      default:
        return null;
    }
  };

  // Updated convertToTreeNodes function with color assignment
  const convertToTreeNodes = (parentData) => {
    return parentData.map((parent, index) => {
      const colorIndex = index % 2; // Alternates between 0 and 1

      return {
        key: `parent-${parent.ideaId}-${index}`,
        data: {
          title: parent.title,
          ideaId: parent.ideaId,
          initiativeCode: parent.initiativeCode || "N/A",
          businessGroup: parent.businessGroup || "N/A",
          // startDate: parent.startDate ? formatDate(new Date(parent.startDate)) : "",
          startDate: parent.startDate
            ? new Date(parent.startDate).toLocaleDateString("en-GB")
            : "N/A",
          // endDate: parent.endDate ? formatDate(new Date(parent.endDate)) : "",
          endDate: parent.endDate
            ? new Date(parent.endDate).toLocaleDateString("en-GB")
            : "N/A",
          currentStage: getCurrentStageName(
            parent.initiativeApprovelStageEntity || []
          ),
          dueInDays: getDueInDays(parent.initiativeApprovelStageEntity || []),
          completedStages: parent.completedStage || 0,
          totalStages: parent.totalStages || 0,
          remainingStages: getRemainingStages(
            parent.initiativeApprovelStageEntity || []
          ),
          progressPercentage: calculateCompletion(
            parent.initiativeApprovelStageEntity || []
          ),
          mappedToProgram: parent.mappedToProgram,
          isParent: true,
          uniqueID: parent.uniqueID,
          initiativeImage: parent.initiativeImage,
          level: 0,
          fullItem: parent,
          colorIndex: colorIndex, // Add color index to parent
          rowClass: `tree-row-color-${colorIndex} ${
            parent.isParent ? "parent-highlight" : ""
          }`, // Add CSS class
        },
        // Convert children recursively with same color as parent
        children:
          parent.initiativeLinkingStageEntityChildren &&
          parent.initiativeLinkingStageEntityChildren.length > 0
            ? convertChildrenToTreeNodes(
                parent.initiativeLinkingStageEntityChildren,
                1,
                colorIndex
              )
            : [],
      };
    });
  };

  // Updated convertChildrenToTreeNodes function to inherit parent color
  const convertChildrenToTreeNodes = (children, level, parentColorIndex) => {
    return children.map((child, index) => ({
      key: `child-${child.ideaId}-${level}-${index}`,
      data: {
        title: child.title,
        ideaId: child.ideaId,
        initiativeCode: child.initiativeCode || "N/A",
        businessGroup: child.businessGroup || "N/A",
        startDate: child.startDate
          ? new Date(child.startDate).toLocaleDateString("en-GB")
          : "N/A",
        endDate: child.endDate
          ? new Date(child.endDate).toLocaleDateString("en-GB")
          : "N/A",
        currentStage: getCurrentStageName(
          child.initiativeApprovelStageEntity ||
            child.initiativeApprovelStageEntityChild ||
            []
        ),
        dueInDays: getDueInDays(
          child.initiativeApprovelStageEntity ||
            child.initiativeApprovelStageEntityChild ||
            []
        ),
        completedStages: child.completedStage || 0,
        totalStages: child.totalStages || 0,
        remainingStages: getRemainingStages(
          child.initiativeApprovelStageEntity ||
            child.initiativeApprovelStageEntityChild ||
            []
        ),
        progressPercentage: calculateCompletion(
          child.initiativeApprovelStageEntity ||
            child.initiativeApprovelStageEntityChild ||
            []
        ),
        mappedToProgram: child.mappedToProgram,
        isParent: false,
        uniqueID: child.uniqueID,
        initiativeImage: child.initiativeImage,
        level: level,
        fullItem: child,
        colorIndex: parentColorIndex, // Inherit parent's color index
        rowClass: `tree-row-color-${parentColorIndex}`, // Inherit parent's CSS class
      },
      // Recursively handle nested children with same color
      children:
        child.initiativeLinkingStageEntityChildren &&
        child.initiativeLinkingStageEntityChildren.length > 0
          ? convertChildrenToTreeNodes(
              child.initiativeLinkingStageEntityChildren,
              level + 1,
              parentColorIndex
            )
          : [],
    }));
  };

  const getPrefix = (childID = "") => childID?.replace(/[0-9]/g, "");

  const getPrefixID = (childID = "") => {
    const match = childID?.match(/^\D+(\d+)$/); // \D+ matches non-digit prefix, (\d+) captures digits
    return match ? match[1] : "";
  };

  // Custom template for the Title column with proper indentation
  const titleBodyTemplate = (node) => {
    const hasChildren = node?.children && node?.children?.length > 0;
    const indentLevel = node?.data?.level || 0;
    const indentPx = indentLevel * 20; // 20px per level

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "2px",
          minHeight: "65px",
          flex: 1,
          // paddingLeft: `${indentPx}px`,
          // paddingLeft: `10px`,
          // position: "relative"
        }}
      >
        {/* Show hierarchy indicator for child items */}
        {/* {indentLevel > 0 && (
          <ArrowRightOutlinedIcon 
            style={{ 
              fontSize: "16px", 
              opacity: 0.6,
              position: "absolute",
              left: `${(indentLevel - 1) * 20 + 5}px`
            }} 
          />
        )} */}

        {/* {getIconByPrefix(getPrefix(node.data.fullItem.childID))} */}
        {getIconByPrefix(
          getPrefix(node?.data?.fullItem?.childID),
          node?.data?.fullItem?.parentID
        )}

        {/* <Avatar
          alt="Initiative Image"
          src={node.data.initiativeImage}
          sx={{ width: 18, height: 18 }}
        /> */}

        <span
          style={{
            fontWeight: node?.data?.isParent ? "bold" : "normal",
            color: node?.data?.isParent ? "#1976d2" : "inherit",
            flex: 1,
          }}
        >
          {/* Length changed By Madhuri.K on 17-06-2025 */}
          {/* {node.data.title} */}
          <Tooltip title={node?.data?.title}>
            <span>
              {node?.data?.title?.length > 20
                ? `${node?.data?.title.slice(0, 20)}...`
                : node?.data?.title}
            </span>
          </Tooltip>
        </span>

        {/* Tree view icon only for parents with children */}
        {hasChildren && node?.data?.isParent && (
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              setTreeDrawerOpen(true);
              setInitiativeId(node?.data?.ideaId);
              setInitiativeTitle(node?.data?.title);
            }}
          >
            <AccountTreeOutlinedIcon
              style={{ color: "#757575", fontSize: "16px" }}
            />
          </IconButton>
        )}
      </div>
    );
  };

  // Custom template for Current Status column
  const statusBodyTemplate = (node) => {
    console.log("Node data in statusBodyTemplate:", node?.data);
    const prefix = getPrefix(node?.data?.fullItem?.childID || "");
    setDueInDays(node?.data?.dueInDays || 0);

    return (
      <div style={{ padding: "4px 0" }}>
        {prefix === "INIT" ? (
          <>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "2px",
              }}
            >
              <Typography
                variant="body2"
                fontSize="0.6rem"
                color="textSecondary"
              >
                Current Stage:{" "}
                <strong style={{ color: "grey" }}>
                  {/* {node.data.currentStage} */}
                  <Tooltip title={node?.data?.currentStage}>
                    <span style={{ fontSize: "10px" }}>
                      {node?.data?.currentStage?.length > 10
                        ? `${node?.data?.currentStage?.slice(0, 10)}...`
                        : node?.data?.currentStage}
                    </span>
                  </Tooltip>
                </strong>
              </Typography>
              <Typography
                variant="body2"
                fontSize="0.6rem"
                color="textSecondary"
              >
                Due In:{" "}
                <strong style={{ color: "grey" }}>
                  {node?.data?.dueInDays} Days
                  {/* {dueInDays} Days */}
                </strong>
              </Typography>
            </Box>

            <IniLinkingProgressBar
              stages={
                node?.data?.fullItem?.initiativeApprovelStageEntity ||
                node?.data?.fullItem?.initiativeApprovelStageEntityChild ||
                []
              }
              setDewdate={setDewdate}
              setCStageName={setCStageName}
              percentageOfComplete={node?.data?.progressPercentage}
              initiative={node?.data?.fullItem}
            />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "4px",
              }}
            >
              <div className="left-side" style={{ textAlign: "left" }}>
                <Typography
                  variant="body2"
                  fontSize="0.6rem"
                  color="textSecondary"
                >
                  <strong style={{ color: "grey" }}>
                    {node?.data?.completedStages}
                  </strong>{" "}
                  out of <strong>{node.data.totalStages}</strong> Stages
                  Completed
                </Typography>
              </div>
              <div className="right-side" style={{ textAlign: "right" }}>
                <Typography variant="body2" fontSize="0.6rem">
                  <strong style={{ color: "grey" }}>
                    {node?.data?.remainingStages} More Stage to Complete...
                  </strong>
                </Typography>
              </div>
            </Box>
          </>
        ) : (
          // For PROJ or MILE
          // <div>
          //   <span className="currentStatusDiv">{node?.data?.fullItem?.status}</span>
          // </div>
          <div>
            {/* Added by Shivam for status color added on 18 Jun 2025 */}
            <span
              className="currentStatusDiv"
              style={{
                backgroundColor:
                  node.data.fullItem.status === "Initiated"
                    ? "orange"
                    : node.data.fullItem.status === "Milestone closed"
                    ? "#03bb29"
                    : "yellow", // red-ish
              }}
            >
              {node.data.fullItem.status}
            </span>
          </div>
        )}
      </div>
    );
  };

  // Custom template for Actions column
  const actionBodyTemplate = (node) => {
    const row = node.data.fullItem;
    const prefix = getPrefix(node.data?.fullItem?.childID || "");
    const prefixID = getPrefixID(node.data?.fullItem?.childID || "");
    console.log(
      "actionBodyTemplate prefix:",
      prefix,
      "actionBodyTemplate row:",
      row
    );
    return (
      <>
        {prefix === "INIT" ? (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            {row.parentID === "0" && (
              <Tooltip title="Add Child">
                <IconButton
                  size="small"
                  style={{ padding: "0" }}
                  onClick={() => {
                    setChildDrawerOpen(true);
                    setInitiativeId(row?.ideaId);
                    setInitiativeTitle(row?.title);
                  }}
                >
                  <AddCircleOutlineOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title="Move To">
              <IconButton
                size="small"
                onClick={() => {
                  setMoveToDrawerOpen(true);
                  setInitiativeId(row?.ideaId);
                  setInitiativeTitle(row?.title);
                }}
              >
                <DriveFileMoveOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {canDelete && (
              <Tooltip title="Remove Linking">
                <IconButton
                  size="small"
                  onClick={() => {
                    setRemoveModalOpen(true);
                    setInitiativeId(row?.ideaId);
                    setInitiativeTitle(row?.title);
                    setUniqueId(row?.uniqueID);
                    setPrefix(prefix);
                  }}
                >
                  <LinkOffOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            {!row.mappedToProgram ? (
              <Tooltip title="Link to Program">
                <IconButton
                  size="small"
                  onClick={() => {
                    setLinkProgramDrawerOpen(true);
                    setInitiativeId(row?.ideaId);
                    setInitiativeTitle(row?.title);
                  }}
                >
                  <DatasetLinkedOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            ) : (
              <Tooltip title="Remove Program Linking">
                <IconButton
                  size="small"
                  onClick={() => {
                    setRemoveProgramModalOpen(true);
                    setInitiativeId(row?.ideaId);
                  }}
                >
                  <GridOffOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            {/* <IconButton size="small" onClick={handleMenuOpen}>
              <Tooltip title="More Details">
                <MoreHorizOutlinedIcon fontSize="small" />
              </Tooltip>
            </IconButton>
            <Menu
              anchorEl={moreOptions}
              open={Boolean(moreOptions)}
              onClose={handleMenuClose}
            >
              <MenuItem
                onClick={() => {
                  handleMenuClick("Project");
                  setProjectDrawerOpen(true);
                }}
              >
                <ListAltOutlinedIcon
                  style={{ fontSize: "14px", marginRight: "5px" }}
                />{" "}
                Project{" "}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  handleMenuClick("Milestone");
                  setMilestoneDrawerOpen(true);
                }}
              >
                <FlagOutlinedIcon
                  style={{ fontSize: "14px", marginRight: "5px" }}
                />{" "}
                Milestone{" "}
              </MenuItem>
            </Menu> */}
          </div>
        ) : (
          // For PROJ or MILE
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Tooltip
              title={
                prefix === "PROJ"
                  ? "View Project Details"
                  : "View Milestone Details"
              }
            >
              <IconButton
                size="small"
                onClick={() => {
                  prefix === "PROJ"
                    ? setViewProjDetlsDrawerOpen(true)
                    : setViewMilestoneDrawerOpen(true);
                  setInitiativeId(row?.ideaId);
                  setInitiativeTitle(row?.title);
                  setProjMilestoneId(prefixID);
                }}
              >
                <VisibilityOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            {canDelete && (
              <Tooltip
                title={
                  prefix === "PROJ"
                    ? "Remove Project Linking"
                    : "Remove Milestone Linking"
                }
              >
                <IconButton
                  size="small"
                  onClick={() => {
                    console.log("Remove Linking clicked for:", row);
                    setRemoveModalOpen(true);
                    setInitiativeId(row?.ideaId);
                    setInitiativeTitle(row?.title);
                    setUniqueId(row?.uniqueID);
                    setPrefix(prefix);
                  }}
                >
                  <LinkOffOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </div>
        )}
      </>
    );
  };

  // useEffect(() => {
  //   // fetch based on `pageNo` or `searchFilters`
  // }, [pageNo, searchFilters]);

  // useEffect(() => {
  //   if (iniLinking?.initiativeLinkingStageEntity) {
  //     setIniLinkingData(iniLinking.initiativeLinkingStageEntity);

  //     // Convert to tree nodes for PrimeReact TreeTable
  //     const treeNodes = convertToTreeNodes(iniLinking.initiativeLinkingStageEntity);
  //     setNodes(treeNodes);

  //     const allStages = iniLinking.initiativeLinkingStageEntity
  //       ?.flatMap(item => item.initiativeApprovelStageEntity ?? []);
  //     setInitiativeStageData(allStages);

  //     const pagination = iniLinking.paginationEntities?.[0];
  //     if (pagination) {
  //       setPage(pagination.currentPage);
  //       setTotalPages(pagination.totalPages);
  //     }
  //   }
  // }, [iniLinking]);

  useEffect(() => {
    setIsLoading(true);
    if (iniLinking?.initiativeLinkingStageEntity) {
      const parentInitiatives = iniLinking?.initiativeLinkingStageEntity;
      setIniLinkingData(parentInitiatives);

      // Convert only the current page's parent initiatives to tree nodes
      const treeNodes = convertToTreeNodes(parentInitiatives);
      setNodes(treeNodes);

      // Extract all stages from all levels for stage data
      const allStages = parentInitiatives?.flatMap((parent) => {
        const parentStages = parent?.initiativeApprovelStageEntity || [];
        const childStages = extractChildStages(
          parent?.initiativeLinkingStageEntityChildren || []
        );
        return [...parentStages, ...childStages];
      });
      setInitiativeStageData(allStages);

      const modifiedAt = iniLinking?.refreshDataModify?.[0];
      if (modifiedAt) {
        setModifiedDate(modifiedAt?.modifyDate);
      }
      const pagination = iniLinking?.paginationEntities?.[0];
      if (pagination) {
        setPage(pagination?.currentPage);
        setTotalPages(pagination?.totalPages);
      }
    }

    setIsLoading(false); // Still ensure it's stopped if no data
    console.log(iniLinking, "iniLinking in useEffect");
  }, [iniLinking]);
  console.log(iniLinkingData, "iniLinkingData in useEffect");
  console.log(modifiedDate, "modifiedDate");
  // Helper function to extract stages from all child levels
  const extractChildStages = (children) => {
    let allStages = [];
    children.forEach((child) => {
      const childStages =
        child?.initiativeApprovelStageEntity ||
        child?.initiativeApprovelStageEntityChild ||
        [];
      allStages = [...allStages, ...childStages];

      if (child.initiativeLinkingStageEntityChildren) {
        allStages = [
          ...allStages,
          ...extractChildStages(child?.initiativeLinkingStageEntityChildren),
        ];
      }
    });
    return allStages;
  };

  // Updated renderTreeTable function with row class assignment
  const renderTreeTable = () => {
    // Show loader while API is loading
    if (loading || isLoading) {
      return (
        <div className="text-center my-4">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }

    // Show empty message only when loading is complete and no data
    if (!loading && !isLoading) {
      return (
        <>
          {/* Add custom styles */}
          <style>{customStyles}</style>

          <div className="card">
            {/* <TreeTable
              value={nodes}
              tableStyle={{ minWidth: "100%" }}
              expandedKeys={expandedRows}
              onToggle={(e) => setExpandedRows(e.value)}
              className="p-treetable-sm"
              rowClassName={(node) => node.data.rowClass} // Apply row class
            > */}
            <TreeTable
              value={nodes}
              tableStyle={{ minWidth: "100%" }}
              expandedKeys={expandedRows}
              onToggle={(e) => setExpandedRows(e.value)}
              className="p-treetable-sm"
              rowClassName={(node) =>
                node?.data?.isParent
                  ? `${node?.data?.rowClass} parent-highlight`
                  : node.data.rowClass
              }
              emptyMessage={
                <div
                  style={{
                    textAlign: "center",
                    padding: "10px",
                    gridColumn: "1 / -1", // force full width
                  }}
                >
                  There are no items to show in this view.
                </div>
              }
            >
              <Column
                field="title"
                header="Initiative Title"
                expander
                style={{
                  display: "flex",
                  width: "85%", // Adjust this to desired %
                  minWidth: "100%", // Reduce minWidth from "100%" to a specific pixel value
                  maxWidth: "100%",
                  justifyContent: "center",
                  // borderBottom: "none",
                }}
                body={titleBodyTemplate}
              />
              <Column
                field="initiativeCode"
                header="Initiative Code"
                style={{ width: "10%", minWidth: "100px", textAlign: "center" }}
              />
              <Column
                field="businessGroup"
                header="Business Group"
                style={{ width: "10%", minWidth: "120px" }}
              />
              <Column
                field="startDate"
                header="Start Date"
                style={{ width: "8%", minWidth: "80px" }}
              />
              <Column
                field="endDate"
                header="End Date"
                style={{ width: "8%", minWidth: "80px" }}
              />
              <Column
                header="Current Status"
                style={{ width: "27%", minWidth: "200px", textAlign: "center" }}
                body={statusBodyTemplate}
              />
              <Column
                header="Action"
                style={{ width: "15%", minWidth: "120px", textAlign: "center" }}
                body={actionBodyTemplate}
              />
            </TreeTable>
          </div>
        </>
      );
    }
  };

  useEffect(() => {
    if (initiativeStageData?.length > 0) {
      console.log("Fetched initiativeStageData:", initiativeStageData);
    }
  }, [initiativeStageData]);

  // const handleInputChange = (e, option) => {
  //   const fieldId = e.target.id || e.target.name;
  //   const value = option?.key || e.target.value;

  //   const updatedFormValues = {
  //     ...formValues,
  //     [fieldId]: value,
  //   };

  //   setFormValues(updatedFormValues);

  //   if (fieldId === "intNatureOfDemandID" || fieldId === "strStatusID") {
  //     setSearchFilters(prev => ({
  //       ...prev,
  //       [fieldId]: value,
  //     }));

  //     setSelectedLabels(prev => ({
  //       ...prev,
  //       ...(fieldId === "intNatureOfDemandID" && { intNatureOfDemandName: option?.text }),
  //       ...(fieldId === "strStatusID" && { strStatusName: option?.text }),
  //     }));
  //   }
  // };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      // Fetch Nature of Initiative options
      const NOI_Url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=noi&EmpID=${employeeId}`;
      const natureResponse = await AxiosInstance1.get(NOI_Url);

      // if (!natureResponse.ok) {
      if (natureResponse.status !== 200) {
        throw new Error("Failed to fetch Nature of Initiative options");
      }

      const natureData = natureResponse.data;
      setNatureOfInitiativeOptions(
        natureData?.data?.listInitiativeDetailDropDownEntity?.map((item) => ({
          key: item?.id,
          text: item?.name,
        }))
      );

      // Fetch Initiative Status options
      const url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=initiativestatus&EmpID=${employeeId}`;
      const iniStatusResponse = await AxiosInstance1.get(url);

      // if (!iniStatusResponse.ok) {
      if (iniStatusResponse?.status !== 200) {
        throw new Error("Failed to fetch Nature of Initiative options");
      }

      const iniStatusData = iniStatusResponse.data;
      console.log("iniStatusData", iniStatusData);
      setInitiativeStatusOptions(
        iniStatusData?.data?.listInitiativeDetailDropDownEntity?.map(
          (item) => ({
            key: item?.id,
            text: item?.name,
          })
        )
      );

      // Now set the labels based on current form values
      const savedFormValues = JSON.parse(sessionStorage.getItem("formValues"));
      const currentFormValues = savedFormValues || initialState;

      const labels = {
        intNatureOfDemandName:
          natureOfInitiativeOptions?.find(
            (opt) => opt.key === currentFormValues.intNatureOfDemandID
          )?.text || "",
        strStatusName:
          initiativeStatusOptions?.find(
            (opt) => opt.key === currentFormValues.strStatusID
          )?.text || "",
      };

      setSelectedLabels(labels);
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  useEffect(() => {
    if (
      natureOfInitiativeOptions?.length > 0 &&
      initiativeStatusOptions?.length > 0 &&
      formValues?.intNatureOfDemandID &&
      formValues?.strStatusID
    ) {
      const natureLabel = natureOfInitiativeOptions?.find(
        (opt) =>
          opt.key.toString() === formValues?.intNatureOfDemandID?.toString()
      );
      const statusLabel = initiativeStatusOptions.find(
        (opt) => opt.key.toString() === formValues?.strStatusID?.toString()
      );

      setSelectedLabels({
        intNatureOfDemandName: natureLabel?.text || "",
        strStatusName: statusLabel?.text || "",
      });
    }
  }, [natureOfInitiativeOptions, initiativeStatusOptions, formValues]);

  useEffect(() => {
    // Retrieve saved form values from sessionStorage
    const savedFormValues = JSON.parse(sessionStorage.getItem("formValues"));

    if (savedFormValues) {
      // Ensure Command is present if not already
      savedFormValues.Command = savedFormValues.Command || "Default";
      setFormValues(savedFormValues);
      // Also set search filters if they exist in saved values
      setSearchFilters(savedFormValues);
      console.log("Restored form values:", savedFormValues);
    }

    fetchDropdownOptions();
  }, []);

  // const getCurrentStageName = (stages) => {
  //   const current = stages.find((s) => s.isCurrentStage === 1);
  //   return current?.requestStage || "N/A";
  // };

  const getCurrentStageName = (stages) => {
    if (!Array.isArray(stages) || stages?.length === 0) return "N/A";

    const current = stages?.find((s) => s.isCurrentStage === 1);
    return current?.requestStage || stages[0].requestStage || "N/A";
  };

  const getDueInDays = (stages) => {
    const current = stages?.find((s) => s.isCurrentStage === 1);
    // return current?.dueinDays ?? "N/A";
    return current?.dueinDays ?? 0;
  };

  const getRemainingStages = (stages) => {
    return stages?.filter((s) => s?.isStageApproved === 0)?.length;
  };

  const calculateCompletion = (stages) => {
    const total = stages?.length;
    const completed = stages?.filter((s) => s?.isStageApproved === 1)?.length;
    return Math.round((completed / total) * 100);
  };

  // Function to format date as dd/mm/yy
  const formatDate = (date) => {
    const day = date?.getDate()?.toString()?.padStart(2, "0");
    const month = (date?.getMonth() + 1)?.toString()?.padStart(2, "0");
    const year = date?.getFullYear()?.toString()?.slice(-2);
    return `${day}/${month}/${year}`;
  };

  const legends = [
    { color: "#03bb29", label: "Cleared" }, // Green
    { color: "#F5C330", label: "Current" }, // Yellow
    { color: "#f55c30", label: "Delay" }, // Orange
    { color: "#a4262c", label: "Skip" }, // Brown
    { color: "#B3B3B3", label: "Not started" }, // Grey
  ];

  const handlePreviousPage = () => {
    setPageNo((prev) => Math.max(prev - 1, 1)); // Decrease pageNo but not below 1
  };

  const handleNextPage = () => {
    setPageNo((prev) => Math.min(prev + 1, totalPages)); // Increase pageNo but not above totalPages
  };

  // useEffect(() => {
  //   setPageNo(page);
  // }, [page]);

  const handleShowForm = () => {
    setShowForm(!showForm);
  };
  const handleCloseForm = () => {
    setShowForm(false);

    // Sync from sessionStorage or internal state
    const savedFormValues =
      JSON.parse(sessionStorage.getItem("formValues")) || {};
    setFormValues(savedFormValues);

    // Also update labels
    const natureLabel = natureOfInitiativeOptions.find(
      (opt) =>
        opt.key.toString() === savedFormValues.intNatureOfDemandID?.toString()
    );
    const statusLabel = initiativeStatusOptions.find(
      (opt) => opt.key.toString() === savedFormValues.strStatusID?.toString()
    );

    setSelectedLabels({
      intNatureOfDemandName: natureLabel?.text || "",
      strStatusName: statusLabel?.text || "",
    });
  };

  const handleMenuOpen = (event) => {
    setMoreOptions(event.currentTarget); // Set the anchor element for the menu
  };

  const handleMenuClose = () => {
    setMoreOptions(null); // Close the menu
  };

  const handleMenuClick = (menuOption) => {
    console.log(`Selected: ${menuOption}`); // Handle menu option click
    handleMenuClose(); // Close the menu after selection
  };

  const toggleRow = (id) => {
    setExpandedRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const isFilterApplied = () => {
    const savedFormValues = JSON.parse(sessionStorage.getItem("formValues"));
    if (!savedFormValues) return false;

    // Check if any non-empty value (excluding default natureOfDemandID and statusID)
    // return Object.entries(savedFormValues).some(
    //   ([key, value]) =>
    //     value !== null &&
    //     value !== "" &&
    //     !["intNatureOfDemandID", "strStatusID"].includes(key)
    // );

    // If there is *any* key in the object with a non-null, non-empty value → filter is applied
    return Object.values(savedFormValues).some(
      (val) => val !== null && val !== ""
    );
  };

  const resetLayout = () => {
    window.location.reload();
  };

  // Define styles for the box
  const boxStyle = mergeStyles({
    border: `1px solid ${getTheme().palette.neutralLight}`,
    padding: "10px",
    borderRadius: "5px",
    marginBottom: "10px",
  });

  const fieldStyle = { width: "300px" };

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "300px",
      maxWidth: "400px",
    },
  };

  return (
    <>
      {/* Added by Gauri for Role Access on 24 Apr 2025 */}
      {!hasAnyPermission ? (
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <div className="initiative-status-management container mt-3">
            <div className="row align-items-center justify-content-end">
              <div className="col-auto d-flex align-items-center">
                {/* <div className="me-3" onClick={handleShowForm}>
                <Tooltip title={isFilterApplied() ? "Applied Filter" : "Search"}>
                  // <img src={isFilterApplied() ? SearchRedIcon : SearchIcon} alt="" />
                </Tooltip>
              </div> */}
              </div>
            </div>

            <div className="IM_tabs bglightblue d-flex justify-content-between align-items-center gap-2 mb-1">
              {/* Added by Shivam for Modified date added on 18 Jun 2025 */}
              <div>
                <span
                  style={{
                    color:
                      modifiedDate &&
                      new Date(modifiedDate).toDateString() ===
                        new Date().toDateString()
                        ? "green"
                        : "red",
                  }}
                >
                  Last modified at:{" "}
                  {modifiedDate
                    ? new Date(modifiedDate)
                        .toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        })
                        .replace(",", "")
                    : ""}
                </span>
              </div>
              <div className="rightSection d-flex align-items-center gap-2">
                {/* Added by Gauri Top icons above list view on 09 May 2025 */}
                <ul className="list-unstyled d-flex gap-2 mb-0">
                  <li>
                    {/* <SettingsOutlinedIcon style={{ fontSize: "14px" }} />{" "} */}
                    <img
                      src={InitiativeIcon}
                      alt=""
                      style={{ width: "18px" }}
                    />
                    Initiatives{" "}
                  </li>
                  <li>
                    <ListAltOutlinedIcon
                      style={{ fontSize: "14px", color: "#5a77c9" }}
                    />{" "}
                    Project{" "}
                  </li>
                  <li>
                    <FlagOutlinedIcon
                      style={{ fontSize: "14px", color: "#5a77c9" }}
                    />{" "}
                    Milestone{" "}
                  </li>
                </ul>
                {/* <li>
                    <ViewModuleOutlinedIcon style={{ fontSize: "14px" }} /> Module{" "}
                  </li>
                  <li>
                    <LanOutlinedIcon style={{ fontSize: "14px" }} /> Deliverable
                  </li> */}

                {/* {formValues.strStatusID === "2" && ( */}
                {/* <span style={{ cursor: formValues.strStatusID === "2" ? "pointer" : "no-drop"}}>
                  <PrimaryButton onClick={() => setResetDataModal(true)} 
                    style={{ pointerEvents: formValues.strStatusID === "2" ? "auto" : "none" }}
                    // disabled={formValues.strStatusID === "2" ? false : true}
                    >
                    <FaSync />
                    <span className="ps-1"> Refresh Data </span>
                  </PrimaryButton>
                </span> */}
                {/* )} */}

                <PrimaryButton onClick={() => setResetDataModal(true)}>
                  <FaSync />
                  <span className="ps-1"> Refresh Data </span>
                </PrimaryButton>

                {/* <Tooltip title= "Refresh data">
                  <button
                    onClick={() => {
                      resetLayout();
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "15px",
                      color: "#0078d4",
                      // marginRight: "10px",
                    }}
                  >
                    <FaSync />
                  </button>
                </Tooltip> */}

                <div onClick={handleShowForm}>
                  <Tooltip
                    title={isFilterApplied() ? "Applied Filter" : "Search"}
                  >
                    <img
                      src={isFilterApplied() ? SearchRedIcon : SearchIcon}
                      alt="Search Icon"
                      style={{
                        cursor: "pointer",
                      }}
                    />
                  </Tooltip>
                </div>
              </div>
            </div>

            {showForm && (
              // <SearchAdvanceForm
              //   onClose={handleCloseForm}
              //   searchFilters={searchFilters}
              //   onSearch={(searchType, formValues) => {
              //     console.log("Search triggered", searchType, formValues);
              //     // handleSearch(searchType); // Call the search handler
              //     setSearchFilters(searchType); // Save the search filters if needed
              //     setPageNo(1);
              //   }}
              // />
              <SearchAdvanceForm
                formValues={formValues}
                onClose={handleCloseForm}
                searchFilters={searchFilters}
                onSearch={(updatedFilters, selectedLabelData) => {
                  setFormValues(updatedFilters);
                  setSearchFilters({
                    ...updatedFilters,
                    // Command: "Search",
                    // PageNumber: 1,
                  });
                  setSelectedLabels(selectedLabelData);
                  setPageNo(1);
                }}
                // natureOfInitiativeOptions={natureOfInitiativeOptions}
                // initiativeStatusOptions={initiativeStatusOptions}
              />
            )}

            {/* Default Filters Section start here */}
            <div className={boxStyle}>
              {/* Added by Gauri Note section on 21 May 2025 */}
              <div className="note-txt d-flex align-items-end">
                <span className="note-title me-1">
                  <Tooltip title="Note">
                    <FontAwesomeIcon
                      icon={faLightbulb}
                      style={{
                        color: "#ffd024",
                        borderRadius: "50%",
                        // padding: "5px",
                        fontSize: "20px",
                      }}
                    />
                  </Tooltip>
                </span>
                <div>
                  <strong>Note :</strong> Default filters are applicable to
                  Parent Initiatives only.
                  {/* all Initiatives */}
                </div>
              </div>
              <Stack tokens={{ childrenGap: 15 }} className="defaultFilSec">
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item
                    styles={{
                      root: {
                        display: "flex",
                        // alignItems: "flex-end",
                        alignItems: "center",
                      },
                    }}
                  >
                    <div>
                      <Typography variant="subtitle3" className="defaulfLabel">
                        Default Filters -{" "}
                      </Typography>
                    </div>
                  </Stack.Item>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Stack
                      horizontal
                      verticalAlign="center"
                      tokens={{ childrenGap: 8 }}
                    >
                      {/* <Label htmlFor="intNatureOfDemandID" styles={{ root: { color: "#0078D4" } }}> */}
                      <Label
                        htmlFor="intNatureOfDemandID"
                        styles={{ root: { fontWeight: 600 } }}
                      >
                        Nature of Initiative:
                      </Label>
                      <Label styles={{ root: { color: "#333" } }}>
                        {selectedLabels.intNatureOfDemandName}
                      </Label>
                    </Stack>
                    {/* <Label htmlFor="intNatureOfDemandID">Nature of Initiative: </Label>
                    <Label>{selectedLabels.intNatureOfDemandName}</Label> */}
                    {/* <Dropdown
                      id="intNatureOfDemandID"
                      placeholder="Select Nature of Initiative"
                      options={natureOfInitiativeOptions}
                      onChange={handleInputChange}
                      selectedKey={formValues.intNatureOfDemandID}
                      styles={{ dropdown: fieldStyle }}
                    /> */}
                  </Stack.Item>

                  <Stack.Item grow styles={stackItemStyle}>
                    <Stack
                      horizontal
                      verticalAlign="center"
                      tokens={{ childrenGap: 8 }}
                    >
                      {/* <Label htmlFor="intNatureOfDemandID" styles={{ root: { color: "#0078D4" } }}> */}
                      <Label
                        htmlFor="intNatureOfDemandID"
                        styles={{ root: { fontWeight: 600 } }}
                      >
                        Initiative Status:
                      </Label>
                      <Label styles={{ root: { color: "#333" } }}>
                        {selectedLabels.strStatusName}
                      </Label>
                    </Stack>

                    {/* <Label htmlFor="strStatusID">Initiative Status: </Label>
                    <Label>{selectedLabels.strStatusName}</Label> */}
                    {/* <Dropdown
                      id="strStatusID"
                      placeholder="Select Initiative Status"
                      options={initiativeStatusOptions}
                      onChange={handleInputChange}
                      selectedKey={formValues.strStatusID}
                      styles={{ dropdown: fieldStyle }}
                    /> */}
                  </Stack.Item>
                </Stack>
              </Stack>
            </div>
            {/* Default Filters Section end here */}

            {/* Legends section start here */}
            <div>
              <div className="stage-content d-flex justify-content-end mb-1">
                <div className="stage-title">
                  {/* Commented and Added section UI by Gauri start here on 04 Feb 2025 */}
                  <Box sx={{ fontWeight: "bold", marginRight: "15px" }}>
                    Legends:
                  </Box>
                  {/* Commented and Added section UI by Gauri end here on 04 Feb 2025 */}
                  {/* Reduced font size */}
                </div>
                {legends.map((legend, index) => (
                  <div key={index} className="d-flex gap-1 ms-2">
                    {/* Color Box */}
                    <div
                      style={{
                        width: "15px", // Reduced width
                        height: "15px", // Reduced height
                        backgroundColor: legend.color,
                        borderRadius: "2px", // Smaller border radius
                      }}
                    ></div>
                    <Typography variant="body2" style={{ fontSize: "12px" }}>
                      {legend.label}
                    </Typography>{" "}
                    {/* Smaller font size */}
                  </div>
                ))}
              </div>
            </div>
            {/* Legends section end here */}

            {/* <div className="card">
              <TreeTable value={nodes} tableStyle={{ minWidth: '50rem' }}>
                  <Column field="name" header="Name" expander></Column>
                  <Column field="size" header="Size"></Column>
                  <Column field="type" header="Type"></Column>
              </TreeTable>
            </div> */}

            {/* // Usage in your JSX - replace the existing table section with: */}

            {/* Main list view section start here */}
            {isLoading ? (
              <div className="text-center my-4">
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : (
              <>{renderTreeTable()}</>
            )}
            {/* Main list view section end here */}

            {/* {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
              <CircularProgress size={40} color="primary" />
            </div>
          ) : nodes.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", backgroundColor: "#f5f5f5", borderRadius: "8px" }}>
              <Typography variant="h6" color="textSecondary">
                There are no items to show in this view.
              </Typography>
            </div>
          ) : (
            renderTreeTable()
          )} */}

            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                marginTop: "20px",
              }}
            >
              <IconButton onClick={handlePreviousPage} disabled={pageNo <= 1}>
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                Page {pageNo}
              </Typography>
              <IconButton
                onClick={handleNextPage}
                disabled={pageNo >= totalPages}
              >
                <ArrowForwardIcon />
              </IconButton>
            </Box>
          </div>

          {initiativeId && (
            <AddChildDrawer
              isChildDrawerOpen={childDrawerOpen}
              onClose={() => setChildDrawerOpen(false)}
              initiativesID={initiativeId}
              InitiativeTitle={initiativeTitle}
              setRefresh={setRefresh}
              canAdd={canAdd}
              canEdit={canEdit}
            />
          )}

          {initiativeId && (
            <MoveInitiativeDrawer
              isMoveDrawerOpen={moveToDrawerOpen}
              onClose={() => setMoveToDrawerOpen(false)}
              initiativesID={initiativeId}
              InitiativeTitle={initiativeTitle}
              setRefresh={setRefresh}
              canAdd={canAdd}
              canEdit={canEdit}
            />
          )}

          <RemoveLinkingModal
            open={removeModalOpen}
            onClose={() => setRemoveModalOpen(false)}
            initiativesID={initiativeId}
            uniqueId={uniqueId}
            setRefresh={setRefresh}
            prefix={prefix}
          />

          <RemoveProgramLinkingModal
            open={removeProgramModalOpen}
            onClose={() => setRemoveProgramModalOpen(false)}
            initiativesID={initiativeId}
            setRefresh={setRefresh}
          />

          <LinkToProgramDrawer
            open={linkProgramDrawerOpen}
            onClose={() => setLinkProgramDrawerOpen(false)}
            initiativesID={initiativeId}
            InitiativeTitle={initiativeTitle}
            setRefresh={setRefresh}
            canAdd={canAdd}
            canEdit={canEdit}
          />

          <ProjectMappingDrawer
            open={projectDrawerOpen}
            onClose={() => setProjectDrawerOpen(false)}
          />

          <MilestoneMappingDrawer
            open={milestoneDrawerOpen}
            onClose={() => setMilestoneDrawerOpen(false)}
          />

          {projMilestoneId && viewProjDetlsDrawerOpen && (
            <ViewProjectDetailsDrawer
              open={viewProjDetlsDrawerOpen}
              onClose={() => setViewProjDetlsDrawerOpen(false)}
              initiativesID={initiativeId}
              InitiativeTitle={initiativeTitle}
              projMilestoneId={projMilestoneId}
              setRefresh={setRefresh}
            />
          )}

          {projMilestoneId && viewMilestoneDrawerOpen && (
            <ViewMilestoneDetailsDrawer
              open={viewMilestoneDrawerOpen}
              onClose={() => setViewMilestoneDrawerOpen(false)}
              initiativesID={initiativeId}
              InitiativeTitle={initiativeTitle}
              projMilestoneId={projMilestoneId}
              setRefresh={setRefresh}
            />
          )}

          <ParentChildInitiativeDrawer
            open={treeDrawerOpen}
            onClose={() => setTreeDrawerOpen(false)}
            initiativesID={initiativeId}
            InitiativeTitle={initiativeTitle}
            iniLinkingData={iniLinkingData}
          />

          <Dialog
            hidden={!resetDataModal}
            onDismiss={() => setResetDataModal(false)}
            dialogContentProps={{
              type: DialogType.normal,
              title: "Confirm Refresh",
              subText: `Refresh data will update Whizible data from Whizible Initiatives. This will take some time. Press OK to continue.`,
            }}
          >
            <DialogFooter>
              <PrimaryButton onClick={refreshIniLinkingData} text="Ok" />
              <PrimaryButton
                onClick={() => setResetDataModal(false)}
                text="Cancel"
              />
            </DialogFooter>
          </Dialog>
        </>
      )}
    </>
  );
};

export default InitiativeLinking;
