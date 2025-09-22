import React, { useState, useEffect } from "react";
import { IconButton, Tooltip, } from "@mui/material";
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
  wareHouseIni,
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
  canEdit
}) => {
  const [data, setData] = useState([]);
  const [name, setName] = useState("");

  useEffect(() => {
    if (wareHouseIni?.listWareHouseIni) {
      const mappedData = wareHouseIni.listWareHouseIni.map((item) => ({
        code: item.demandCode || "N/A", // Set default "N/A" if no code
        title: item.title || "N/A", // Set default "N/A" if no title
        initiativeImage: item.initiativeImage || "N/A", // Set default "N/A" if no image
        status: item.status || "N/A", // Set default "N/A" if no status
        nature: item.natureofDemand || "N/A", // Set default "N/A" if no nature
        stage: item.requestStage || "N/A", // Set default "N/A" if no stage
        vendor: item.vendor || "N/A", // Set default "N/A" if no vendor
        initiatiedOn: item.initiatiedOn
          ? new Date(item.initiatiedOn).toLocaleDateString("en-GB")
          : "N/A", // Format date or "N/A"
        Id: item.ideaID // Ensure you have a unique identifier for actions
      }));
      setData(mappedData);
    }
  }, [wareHouseIni]);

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
      minWidth: 80,
      styles: columnStyles,
      isResizable: false,
      onRender: (item) => (
        <div className="text-wrap">
          {item.code}
        </div>
      )
    },
    {
      key: "title",
      name: "Initiative Title",
      fieldName: "title",
      minWidth: 210,
      isResizable: false,
      // onRender: (item) => (
      //   <div className="text-wrap" style={{ maxWidth: "180px" }}>
      //     {item.title}
      //   </div>
      // )
      styles: columnStyles,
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
    },
    {
      key: "status",
      name: "Status",
      fieldName: "status",
      minWidth: 100,
      isResizable: false,
      onRender: (item) => (
        <div className="text-wrap" style={{ maxWidth: "60px" }}>
          {item.status}
        </div>
      )
    },
    {
      key: "nature",
      name: "Nature of Initiative",
      fieldName: "nature",
      minWidth: 250,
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
      key: "stage",
      name: "Stage Name",
      fieldName: "stage",
      minWidth: 100,
      isResizable: false,
      onRender: (item) => (
        <div className="text-wrap" style={{ maxWidth: "100px" }}>
          {item.stage}
        </div>
      ),
      styles: columnStyles,
    },
    // Commented By Madhuri.K on 10-03-2025 start here

    // {
    //   key: "vendor",
    //   name: "Vendor",
    //   fieldName: "vendor",
    //   minWidth: 70,
    //   isResizable: false,
    //   onRender: (item) => (
    //     <div className="text-wrap" style={{ maxWidth: "70px" }}>
    //       {item.vendor}
    //     </div>
    //   )
    // },
    {
      key: "initiatiedOn",
      name: "Initiated On",
      fieldName: "initiatiedOn",
      minWidth: 100,
      isResizable: false,
      // onRender: (item) => {
      //   const date = new Date(item?.initiatiedOn);
      //   return (
      //     <div className="text-wrap" style={{ maxWidth: "100px" }}>

      //       {date} {/* Format as dd/mm/yyyy */}
      //     </div>
      //   );
      // }
      onRender: (item) => {
        let date = "NA";

        if (item?.initiatiedOn) {
          const cleanedDate = item.initiatiedOn.trim();
          // const parsedDate = new Date(cleanedDate);

          const [day, month, year] = cleanedDate?.split('/');
const parsedDate = new Date(`${year}-${month}-${day}`); // yyyy-mm-dd

          if (!isNaN(parsedDate)) {
            date = parsedDate.toLocaleDateString("en-GB");
          }
        }

        return (
          <div className="text-wrap" style={{ maxWidth: "100px" }}>
            {date}
          </div>
        );
      }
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
                setInitiativeId(item.Id);
                console.log("setInitiativeId", item);
              }}
            >
              {/* Commented By Madhuri.K on 19-05-2025 */}
              {/* <EditIcon fontSize="small" /> */}
              <CreateOutlinedIcon fontSize="small" style={{ color: "#6f8ef1" }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Comment">
            <IconButton
              size="small"
              // Commented By Madhuri.K on 19-05-2025
              className="icon-button"
              onClick={() => {
                setInitiativeId(item.Id);
                setCommentDrawerOpen(true);
                setName(item.code);
              }}
            >
              {/* Commented By Madhuri.K on 19-05-2025 */}
              {/* <CommentIcon fontSize="small" /> */}
              <ModeCommentOutlinedIcon fontSize="small" style={{ color: "#06ed2b" }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="History">
            <IconButton
              size="small"
              // Commented By Madhuri.K on 19-05-2025
              className="icon-button"
              onClick={() => {
                setInitiativeId(item.Id);
                setHistoryDrawerOpen(true);
              }}
            >
              {/* Commented By Madhuri.K on 19-05-2025 */}
              {/* <AccessTimeIcon fontSize="small" /> */}
              <AccessTimeOutlinedIcon fontSize="small" style={{ color: "#f09d23" }} />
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
