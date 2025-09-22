import React, { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import AddTaskIcon from '@mui/icons-material/AddTask';
import LayersClearOutlinedIcon from '@mui/icons-material/LayersClearOutlined';
import LanOutlinedIcon from '@mui/icons-material/LanOutlined';
import FlagIcon from '@mui/icons-material/Flag';
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded';
import { mergeStyleSets } from "@fluentui/react/lib/Styling";
import Mark_Complete_Drawer from "./Mark_Complete_Drawer";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import Convert_Project_Drawer from "./Convert_Project_Drawer";
import { Nature } from "@mui/icons-material";
import Convert_Milestone_Drawer from "./Convert_Milestone_Drawer";
import { toast } from "react-toastify";

const Conversion_Tbl = ({ ChecklistItem, onConvertToProject, onConvertToMilestone, canEdit,canAdd, filters }) => {
  const classNames = mergeStyleSets({
    tableContainer: {
      width: "100%",
      overflowX: "hidden"
    },
    table: {
      minWidth: 650,
      width: "100%"
    },
    drawerHeader: {
      display: "flex",
      justifyContent: "space-between",
      padding: "10px 20px",
      borderBottom: "1px solid grey"
    },
    drawerContent: {
      padding: "20px"
    },
    inputRow: {
      display: "flex",
      justifyContent: "space-between",
      gap: "20px",
      marginTop: "20px"
    },
    saveButtonRow: {
      display: "flex",
      justifyContent: "flex-end",
      marginTop: "20px"
    },
    stripedRow: {
      backgroundColor: "#f9f9f9"
    },
  });

  const [data, setData] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ProdrawerOpen, setProdrawerOpen] = useState(false);
  const [MilestonedrawerOpen, setMilestonedrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [tableData, setTableData] = useState([]);
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(false);
  const [previousFilters, setPreviousFilters] = useState({});
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [selectedMilestoneRowData, setSelectedMilestoneRowData] = useState(null);
  const [selectedProjectRowData, setSelectedProjectRowData] = useState(null);
  const [activeMilestoneData, setActiveMilestoneData] = useState(null); // New state for active milestone data

  const handleDrawerOpen = (rowData) => {
    setSelectedRowData(rowData);
    setDrawerOpen(true);
  };
  
  const handleDrawerClose = () => {
    setDrawerOpen(false);
    setSelectedRowData(null);
  };

  // const handleProDrawerOpen = async (rowData) => {
  //   const isConnected = await checkDatabaseConnectivity();
  //   if (!isConnected) return;

  //   try {
  //     const response = await AxiosInstance1.get(`/api/InitiativeConversion/GetProjectDetails`, {
  //       params: { IntFlag: 1 }
  //     });

  //     if (response.data) {
  //       const mappedRowData = {
  //         ...rowData,
  //         initiativeID: rowData.ideaID_PK || rowData.initiativeID,
  //         projectDetailsFromAPI: response.data?.data
  //       };
  //       setSelectedProjectRowData(mappedRowData);
  //       setProdrawerOpen(true);
  //     } else {
  //       toast.error("Failed to fetch project details.");
  //     }
  //   } catch (error) {
  //     console.error("Error fetching project details:", error);
  //     toast.error("Error fetching project details. Please try again.");
  //   }
  // };
const handleProDrawerOpen = async (rowData) => {
  const isConnected = await checkDatabaseConnectivity();
  if (!isConnected) return;

  const initiativeID = rowData.ideaID_PK || rowData.initiativeID;

  try {
    const response = await AxiosInstance1.get(`/api/InitiativeConversion/GetConvertToProjectDetails`, {
      params: { intInitiativeID: initiativeID }
    });

    if (response.data?.data?.data) {
      const mappedRowData = {
        ...rowData,
        initiativeID: initiativeID,
        projectDetailsFromAPI: response.data.data.data // ✅ correct path to project data
      };
      setSelectedProjectRowData(mappedRowData);
      setProdrawerOpen(true);
    } else {
      toast.error("No project data found for this initiative.");
    }
  } catch (error) {
    console.error("Error fetching convert-to-project details:", error);
    toast.error("Failed to load project details. Please try again.");
  }
};

  const handleProDrawerClose = () => {
    setProdrawerOpen(false);
  };

  const checkDatabaseConnectivity = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId;
      
      if (!employeeId) {
        toast.error("User session expired. Please login again.");
        return false;
      }

      const response = await Promise.race([
        AxiosInstance1.get(`/api/InitiativeConversion/GetProjectDetails?userID=${employeeId}&IntFlag=1`, {
          timeout: 5000
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Database connectivity check timeout')), 5000)
        )
      ]);

      return true;
    } catch (error) {
      console.error("Database connectivity check failed:", error);
      
      if (error.response?.data?.message?.includes("Database")) {
        toast.error("Connection to WhizibleSEM Database is not set or WhizibleSEM Database is not updated.");
      } else if (error.message?.includes("timeout")) {
        toast.error("System is responding slowly. Please try again in a moment.");
      } 
      // else {
      //   toast.error("System connectivity issue. Please try again later.");
      // }
      
      return false;
    }
  };

  // Updated handleMilestoneDrawerOpen to fetch active milestone data
  
  const handleMilestoneDrawerOpen = async (rowData) => {
    const isConnected = await checkDatabaseConnectivity();
    if (!isConnected) return;

    const initiativeID = rowData.ideaID_PK || rowData.initiativeID;
    
    try {
      // First, get the milestone details
      const milestoneResponse = await AxiosInstance1.get(`/api/InitiativeConversion/GetMilestoneDetails`, {
        params: { intInitiativeID: initiativeID }
      });

      // // Then, get the active milestone data for this initiative

      if (milestoneResponse.data) {
        const mappedRowData = {
          ...rowData,
          initiativeID: initiativeID,
          milestoneDetailsFromAPI: milestoneResponse.data?.data
        };
        setSelectedMilestoneRowData(mappedRowData);
        setMilestonedrawerOpen(true);
      } else {
        toast.error("Failed to fetch milestone details.");
      }
    } catch (error) {
      console.error("Error fetching milestone details:", error);
      
      // If active milestone data API fails, still show the drawer but without pre-filled data
      if (error.config?.url?.includes("GetActiveMilestoneData")) {
        console.warn("Active milestone data not available, showing empty form");
        setActiveMilestoneData(null);
        
        // Still set the basic row data to show the drawer
        const mappedRowData = {
          ...rowData,
          initiativeID: initiativeID,
          milestoneDetailsFromAPI: null
        };
        setSelectedMilestoneRowData(mappedRowData);
        setMilestonedrawerOpen(true);
      } else {
        toast.error("Error fetching milestone details. Please try again.");
      }
    }
  };
 
  const handleMilestoneDrawerClose = () => {
    setMilestonedrawerOpen(false);
    setSelectedMilestoneRowData(null);
    setActiveMilestoneData(null); // Clear active milestone data
  };

  useEffect(() => {
    // Remove this if using API instead
  }, [ChecklistItem]);

  useEffect(() => {
    const filtersChanged = JSON.stringify(filters) !== JSON.stringify(previousFilters);
    
    if (filtersChanged && Object.keys(filters || {}).length > 0) {
      setPage(1);
      setPreviousFilters(filters);
      fetchData(1, filters);
    } else if (!filtersChanged) {
      fetchData(page, filters);
    }
  }, [filters]);

  useEffect(() => {
    fetchData(page, filters);
  }, [page, refresh]);

  useEffect(() => {
  const refreshListener = () => {
    setRefresh((prev) => !prev);
  };
  window.addEventListener("initiativeMarkedComplete", refreshListener);

  return () => {
    window.removeEventListener("initiativeMarkedComplete", refreshListener);
  };
}, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const fetchData = async (pageNumber, filters = {}) => {
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
    try {
      const params = {
        UserID: employeeId,
        PageNumber: pageNumber,
        PageSize: 5,
        initiativeImage: "",
        InitiativeTitle: filters.initiativeTitle || "",
        InitiativeCode: filters.initiativeCode || "",
        StartDate: filters.startDate || "",
        EndDate: filters.endDate || "",
        // NatureofInitiativeID: 0,
        NatureofInitiativeID: filters?.noi || 0,
        MarkasComplete: filters?.CovertAsCompleted  || "",
      };

      const response = await AxiosInstance1.get("/api/InitiativeConversion/GetInitiativeConversionDetails", { params });

      if (response.data?.data?.initiativeConversionEntity) {
        setTableData(response.data.data.initiativeConversionEntity);
      } else {
        setTableData([]);
      }

    } catch (error) {
      console.error("Error fetching initiative data:", error);
      setTableData([]);
    }
  };

  const handlePreviousPage = () => {
    setPage((prevPage) => Math.max(prevPage - 1, 1));
  };

  const handleNextPage = () => {
    setPage((prevPage) => prevPage + 1);
  };

  return (
    <>
      <Table className="{classNames.table} table-hover" aria-label="simple table" >
        <thead>
          <tr>
            <th className="col-0">Seed</th>
            <th className="col-2">Initiative Code </th>
            <th className="col-2">Initiative Title</th>
            <th className="col-1">Start Date</th>
            <th className="col-1">End Date</th>
            <th className="col-2">Convert to Project</th>
            <th className="col-2">Convert to Milestone</th>
            {/* <th className="col-2">Convert to Deliverable</th> */}
            <th className="col-1">Action</th>
          </tr>
        </thead>
        <tbody>
          {tableData.length === 0 ? (
            <tr>
              <td colSpan={9} style={{ textAlign: "center", color: "#666" }}>
                There are no items to show in this view.
              </td>
            </tr>
          ) : (
            tableData.map((item, idx) => (
              <tr key={idx}>
                <td style={{ verticalAlign: "middle" }}>{item.seedNumber || "0"}</td>
                <td style={{ verticalAlign: "middle" }}>{item.initiativeCode || "N/A"}</td>
                <td style={{ verticalAlign: "middle" }}>
                  <div className="text-wrap" style={{ display: "flex", alignItems: "center", gap: "8px", maxWidth: "180px" }}>
                    <img
                      src={item.initiativeImage}
                      className="CardViewIniImg pendingStage"
                      alt="initiative"
                      style={{ width: "18px", height: "18px", borderRadius: "4px", objectFit: "cover" }}
                    />
                    {/* <span>{item.initiativeTitle || "N/A"}</span> */}
                    <Tooltip title={item.initiativeTitle || "N/A"}>
                      <span>
                        {item.initiativeTitle
                          ? item.initiativeTitle.length > 19
                            ? `${item.initiativeTitle.substring(0, 19)}...`
                            : item.initiativeTitle
                          : "N/A"}
                      </span>
                    </Tooltip>

                  </div>
                  </td>
                <td style={{ verticalAlign: "middle" }}>{new Date(item.startDate).toLocaleDateString("en-GB") || "N/A"}</td>
                <td style={{ verticalAlign: "middle" }}>{new Date(item.endDate).toLocaleDateString("en-GB") || "N/A"}</td>
                <td style={{ verticalAlign: "middle", padding: "0px" }}>
                  <div style={{ display: "flex", gap: "1px", alignItems: "center" }}>
                    Convert to Project 
                    <Tooltip title="Convert to Project">
                      <IconButton className="con_Stage1" size="small" style={{ fontSize: "16px" }}>
                        <AccountTreeRoundedIcon style={{ fontSize: "16px" }} onClick={() => handleProDrawerOpen(item)} />
                      </IconButton>
                    </Tooltip>
                  </div>
                </td> 
                <td style={{ verticalAlign: "middle", padding: "0px" }}>
                  <div style={{ display: "flex", gap: "1px", alignItems: "center" }}>
                    Convert to Milestone 
                    <Tooltip title="Convert to Milestone">
                      <IconButton className="Pro_clearedStage1" >
                        <FlagIcon style={{ fontSize: "16px" }} onClick={() => handleMilestoneDrawerOpen(item)} />
                      </IconButton>
                    </Tooltip>
                  </div>
                </td> 
                {/* <td style={{ verticalAlign: "middle", padding: "0px" }}>
                  <div style={{ display: "flex", gap: "1px", alignItems: "center" }}>
                    Convert to Deliverable 
                    <Tooltip title="Convert to Deliverable">
                      <IconButton className="Del_clearedStage1" >
                        <LanOutlinedIcon style={{ fontSize: "16px" }} />
                      </IconButton>
                    </Tooltip>
                  </div>
                </td>  */}
                <td style={{ verticalAlign: "middle" }}>
                  <div style={{ display: "flex", gap: "1px", alignItems: "center" }}>
                    {item.markasComplete === "1" ? (
                      <Tooltip title="Mark as Complete">
                        <IconButton className="flag_clearedStage1" size="small">
                          <AddTaskIcon fontSize="small" onClick={() => handleDrawerOpen(item)} />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      <Tooltip >
                        <span>
                          <IconButton
                            className=""
                            size="small"
                            disabled
                            style={{ cursor: "no-drop", pointerEvents: "auto" }} // <- 🔑 apply here
                          >
                            <AddTaskIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    )}
                  </div>
                </td>

              </tr>
            ))
          )}
        </tbody>
      </Table>

      <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
        <IconButton onClick={handlePreviousPage} disabled={page === 1}>
          <ArrowBackIcon />
        </IconButton>
        <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>Page {page}</Typography>
        <IconButton
          onClick={handleNextPage}
          disabled={tableData.length < 5}
        >
          <ArrowForwardIcon />
        </IconButton>
      </Box>

      {drawerOpen && (
        <Mark_Complete_Drawer
          open={drawerOpen}
          onClose={handleDrawerClose}
          selectedRowData={selectedRowData}
          canEdit={canEdit}
          canAdd={canAdd} 
        />
      )}
      {ProdrawerOpen && (
        <Convert_Project_Drawer
          open={ProdrawerOpen}
          onClose={handleProDrawerClose}
          selectedRowData={selectedProjectRowData}
          canEdit={canEdit}
          canAdd={canAdd} 
          triggerRefresh={() => setRefresh(prev => !prev)} // 👈 Add this
        />
      )}
      {MilestonedrawerOpen && (
        <Convert_Milestone_Drawer
          open={MilestonedrawerOpen}
          onClose={handleMilestoneDrawerClose}
          selectedRowData={selectedMilestoneRowData}
          activeMilestoneData={activeMilestoneData} // Pass active milestone data
          canEdit={canEdit}
           canAdd={canAdd} 
           triggerRefresh={() => setRefresh(prev => !prev)} // 👈 Add this
        />
      )}
    </>
  );
};

export default Conversion_Tbl;