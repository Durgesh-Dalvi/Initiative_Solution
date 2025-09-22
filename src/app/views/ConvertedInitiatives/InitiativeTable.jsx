import React, { useState, useEffect } from "react";
import {
  Typography,
  IconButton,
  Tooltip,
  Drawer,
  Box,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
  Avatar
} from "@mui/material";
// Commented By Madhuri.K on 19-05-2025
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import FlagIcon from "@mui/icons-material/Flag";
// Commented By Madhuri.K on 19-05-2025
// import EditIcon from "@mui/icons-material/Edit";
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined';
// Commented By Madhuri.K on 19-05-2025
// import CommentIcon from "@mui/icons-material/Comment";
import ModeCommentOutlinedIcon from '@mui/icons-material/ModeCommentOutlined';
import FluentTable from "../../components/FluentTable";
import "./InitiativeTable.css"; // Assuming you have custom styles
import InitiativeHistoryDrawer from "../InitiativeManagement/InitiativeHistoryDrawer";
import CommentsSectionction from "../InitiativeManagement/CommentsSection";
// Commented By Madhuri.K on 19-05-2025
import { color } from "echarts";

const InitiativeTable = ({
  convertedIni,
  currentPage,
  setCurrentPage,
  commentDrawerOpen,
  setCommentDrawerOpen,
  historyDrawerOpen,
  setHistoryDrawerOpen,
  editMode,
  setEditMode,
  initiativeId,
  setInitiativeId,
  canEdit,
  initiativeImage,
}) => {
  const [data, setData] = useState([]);

  console.log("convertedIni122", convertedIni);
  const [name, setName] = useState("");
  useEffect(() => {
    if (convertedIni) {
      const mappedData = convertedIni?.listConvertedIni?.map((item) => ({
        id: item.ideaID,
        code: item.demandCode|| "N/A",
        title: item.title|| "N/A",
        //Added By Madhuri.K on 12-06-2025
        initiativeImage : item.initiativeImage,
        nature: item.natureofDemand|| "N/A",
        group: item.location || item.location|| "N/A", // Mapping businessGroup or organizationUnit
        convertedTo: item.convertedTo || "N/A", // Handle empty fields
        vendor: item.nameOfFirm || "N/A" // Handle vendor mapping
      }));
      setData(mappedData);
    }
  }, [convertedIni]);
  // Added By Madhuri.K on 10-03-2025
  const columnStyles = {
    root: {
      whiteSpace: "normal",
      wordWrap: "break-word",
      color: "black",
    }
  };
  const columns = [
    {
      key: "code",
      name: "Initiative Code",
      fieldName: "code",
      minWidth: 100,
      isResizable: false,
       onRender: (item) => (
        <div className="text-wrap" style={{ maxWidth: "80px" }}>
          {item.code}
        </div>
      ),
      styles: columnStyles,
    },
    {
      key: "title",
      name: "Initiative Title",
      fieldName: "title",
      minWidth: 180,
      isResizable: false,
      onRender: (item) => (
  <div className="text-wrap" style={{ display: "flex", alignItems: "center", gap: "8px", maxWidth: "180px" }}>
    <img
      src={item.initiativeImage}
      className="CardViewIniImg pendingStage"
      alt="initiative"
      style={{ width: "18px", height: "18px", borderRadius: "4px", objectFit: "cover" }}
    />
    <span>{item.title}</span>
        </div>
      ),


      styles: columnStyles,
    },
    {
      key: "nature",
      name: "Nature of Initiative",
      fieldName: "nature",
      minWidth: 220,
      isResizable: false,
      onRender: (item) => (
        // Commented By Madhuri.K on 19-05-2025
        // <div className="text-wrap" style={{ maxWidth: "220px" }}>
        <div className="text-wrap" style={{ maxWidth: "250px", padding: 0, margin: 0 }}>
          {item.nature}
        </div>
      ),
      styles: columnStyles,
    },
    {
      key: "group",
      name: "Organization Unit",
      fieldName: "group",
      minWidth: 150,
      isResizable: false,
      onRender: (item) => (
        <div className="text-wrap" style={{ maxWidth: "150px" }}>
          {item.group}
        </div>
      ),
      styles: columnStyles,
    },
    {
      key: "convertedTo",
      name: "Converted To",
      fieldName: "convertedTo",
      minWidth: 100,
      isResizable: false,
      onRender: (item) => (
        <div className="text-wrap" style={{ maxWidth: "100px" }}>
          {item.convertedTo}
        </div>
      ),
      styles: columnStyles,
    },
    {
      key: "vendor",
      name: "Vendor",
      fieldName: "vendor",
      minWidth: 100,
      isResizable: false,
      onRender: (item) => (
        <div className="text-wrap" style={{ maxWidth: "100px" }}>
          {item.vendor}
        </div>
      ),
    },
    {
      key: "action",
      name: "Action",
      minWidth: 100,
      isResizable: false,
      onRender: (item) => (
        <div style={{ display: "flex", gap: "5px" }}>
          <Tooltip title="Edit">
            <IconButton
              size="small"
              // Commented By Madhuri.K on 19-05-2025
              className="icon-button"
              onClick={() => {
                setEditMode(true);
                setInitiativeId(item.id);
                console.log("setInitiativeId", item);
              }}
            >
               {/* Commented By Madhuri.K on 19-05-2025 */}
              {/* <EditIcon fontSize="small" /> */}
              <CreateOutlinedIcon fontSize="small" style={{color: "#6f8ef1"}} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Comment">
            <IconButton
              size="small"
              // Commented By Madhuri.K on 19-05-2025
               className="icon-button"
              onClick={() => {
                setInitiativeId(item.id);
                setCommentDrawerOpen(true);
                setName(item.code);
              }}
            >
               {/* Commented By Madhuri.K on 19-05-2025 */}
              {/* <CommentIcon fontSize="small" /> */}
              <ModeCommentOutlinedIcon fontSize="small" style={{color: "#06ed2b"}} />
            </IconButton>
          </Tooltip>
          <Tooltip title="History">
            <IconButton
              size="small"
              // Commented By Madhuri.K on 19-05-2025
               className="icon-button"
              onClick={() => {
                console.log("id1", item);
                setInitiativeId(item.id);
                setHistoryDrawerOpen(true);
              }}
            >
               {/* Commented By Madhuri.K on 19-05-2025 */}
              {/* <AccessTimeIcon fontSize="small" /> */}
              <AccessTimeOutlinedIcon fontSize="small" style={{color: "#f09d23"}} />
            </IconButton>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <>
      {commentDrawerOpen && (
        <CommentsSectionction
          name={name}
          initiativeId={initiativeId}
          commentDrawerOpen={commentDrawerOpen}
          setCommentDrawerOpen={setCommentDrawerOpen}
        />
      )}
      {historyDrawerOpen && (
        <InitiativeHistoryDrawer
          isOpen={historyDrawerOpen}
          onClose={() => setHistoryDrawerOpen(false)}
          id1={initiativeId}
        />
      )}
      <FluentTable
        columns={columns}
        items={data}
        itemsPerPage={5}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </>
  );
};

export default InitiativeTable;
