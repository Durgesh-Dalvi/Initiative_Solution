import React, { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import { mergeStyleSets } from "@fluentui/react/lib/Styling";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import axios from "axios";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import Audit_Drawer from "./Audit_Drawer";
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined';
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined';

const Man_Con_Tbl = ({ 
  ChecklistItem, 
  formInputs, 
  setFormInputs, 
  setOriginalData, 
  searchFilters, 
  page, 
  onPageChange 
}) => {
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
    // Add gray color style if not defined elsewhere
    grayArrow: {
      color: "#999 !important"
    }
  });

  const [data, setData] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [tableData, setTableData] = useState([]);
  const [refresh, setRefresh] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  // Add separate state for history pagination
  const [historyPage, setHistoryPage] = useState(1);

  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;

  // Update tableData when ChecklistItem changes
  useEffect(() => {
    if (ChecklistItem) {
      setTableData(ChecklistItem);
      setOriginalData(ChecklistItem);
    }
  }, [ChecklistItem, setOriginalData]);

  const handlePreviousPage = () => {
    const newPage = Math.max(page - 1, 1);
    onPageChange(newPage);
  };

  const handleNextPage = () => {
    const newPage = page + 1;
    onPageChange(newPage);
  };

  // Function to fetch history data with separate pagination
  const fetchHistoryData = async (record, pageNumber = 1) => {
    try {
      const response = await AxiosInstance1.get("api/InitTrakingManCPrio/GetManComPriorityHistory", {
        params: {
          InitiativeID: record.ideaID,
          PageNumber: pageNumber, // Use separate history page number
          PageSize: 10, 
        },
      });

      console.log("API Response:", response.data); // Debug
      
      // Based on your API response structure: response.data.data.data.manComPrioritHistory
      const historyArray = response.data?.data?.data?.manComPrioritHistory || [];
      
      console.log("History array:", historyArray); // Debug
      
      setHistoryData(historyArray);
      
    } catch (error) {
      console.error("Error fetching history:", error);
      setHistoryData([]); // Set empty array on error
    }
  };

  const handleDrawerOpen = async (record) => {
    setSelectedRecord(record);
    setHistoryPage(1); // Reset history page to 1 when opening drawer
    setDrawerOpen(true);
    await fetchHistoryData(record, 1); // Fetch first page of history
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    setHistoryPage(1); // Reset history page when closing
  };

  // Handle history pagination
  const handleHistoryPageChange = async (newPage) => {
    setHistoryPage(newPage);
    if (selectedRecord) {
      await fetchHistoryData(selectedRecord, newPage);
    }
  };

  // Enhanced input change handler with better 4-digit restriction
  const handleInputChange = (e, itemId, fieldType, item) => {
    let value = e.target.value;
    
    // Remove any non-numeric characters
    value = value.replace(/[^0-9]/g, '');
    
    // Restrict to 4 digits maximum
    if (value.length > 4) {
      value = value.slice(0, 4);
    }
    
    // Update the form inputs
    setFormInputs((prev) => ({
      ...prev,
      [itemId]: {
        ...(prev[itemId] || {}),
        [fieldType === 'Department Rating' ? 'departmentRating' : 'manComPriority']: value,
        [fieldType === 'Department Rating' ? 'manComPriority' : 'departmentRating']: 
          prev[itemId]?.[fieldType === 'Department Rating' ? 'manComPriority' : 'departmentRating'] ?? 
          item[fieldType === 'Department Rating' ? 'manComPriority' : 'departmentRating'],
      },
    }));
  };

  // Handle keyboard events to prevent non-numeric input
  const handleKeyDown = (e) => {
    // Allow: backspace, delete, tab, escape, enter
    if ([8, 9, 27, 13, 46].indexOf(e.keyCode) !== -1 ||
        // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
        (e.keyCode === 65 && e.ctrlKey === true) ||
        (e.keyCode === 67 && e.ctrlKey === true) ||
        (e.keyCode === 86 && e.ctrlKey === true) ||
        (e.keyCode === 88 && e.ctrlKey === true) ||
        // Allow: home, end, left, right
        (e.keyCode >= 35 && e.keyCode <= 39)) {
      return;
    }
    // Ensure that it is a number and stop the keypress
    if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
      e.preventDefault();
    }
  };

  // Handle paste events to ensure only numeric values
  const handlePaste = (e) => {
    e.preventDefault();
    const paste = (e.clipboardData || window.clipboardData).getData('text');
    const numericValue = paste.replace(/[^0-9]/g, '').slice(0, 4);
    e.target.value = numericValue;
    
    // Trigger change event manually
    const event = { target: { value: numericValue } };
    const itemId = e.target.getAttribute('data-item-id');
    const fieldType = e.target.getAttribute('data-field-type');
    const item = tableData.find(item => item.ideaID == itemId);
    if (item) {
      handleInputChange(event, parseInt(itemId), fieldType, item);
    }
  };

  return (
    <>
      <Table className="{classNames.table} table-hover" aria-label="simple table" >
        <thead>
          <tr>
            <th className="col-1">Initiative Code</th>
            <th className="col-2">Initiative Title</th>
            <th className="col-2">Organization Unit</th>
            <th className="col-2">Business Benefits</th>
            <th className="col-1">Size</th>
            <th className="col-1">Department Rating</th>
            <th className="col-1">Man-Com Priority</th>
            <th className="col-1 text-center">History</th>
          </tr>
        </thead>
        <tbody>
          {tableData.length === 0 ? (
            <tr>
              <td colSpan={8} style={{ textAlign: "center", color: "#666" }}>
                There are no items to show in this view.
              </td>
            </tr>
          ) : (
            tableData.map((item, idx) => (
              <tr key={idx}>
                <td>{item.initiativeCode || "N/A"}</td>
                <td>
                  <div className="text-wrap" style={{ display: "flex", alignItems: "center", gap: "8px", maxWidth: "180px" }}>
                    <img
                      src={item.initiativeImage}
                      className="CardViewIniImg pendingStage"
                      alt="initiative"
                      style={{ width: "18px", height: "18px", borderRadius: "4px", objectFit: "cover" }}
                    />
                    <span>{item.initiativeTitle}</span>
                  </div>
                </td>
                <td>{item.organizationUnit || "N/A"}</td>
                <td>{item.businessBenefits || "N/A"}</td>
                <td>
                  {/* <div className="statusDiv d-flex justify-content-start"> */}
                    {/* <span
                      className={`statusBox mx-2 ${item.size === "High"
                          ? "statusHigh"
                          : item.size === "Medium"
                            ? "statusMedium"
                            : item.size === "Low"
                              ? "statusLow"
                              : ""
                        }`}
                    >&nbsp;</span> */}
                    <a href="javascript:;">
                      <label className="crsrLink">{item.size || "N/A"}</label>
                    </a>
                  {/* </div> */}
                </td>
                <td>
                  <div className="statusDiv d-flex justify-content-start">
                    <input
                      className="form-control txt_input-sm text-center"
                      style={{ 
                        fontSize: "13px",
                        backgroundColor: item.deptFlag === 0 ? "#f5f5f5" : "white",
                        cursor: item.deptFlag === 0 ? "not-allowed" : "text"
                      }}
                      type="text"
                      disabled={item.deptFlag === 0}
                      maxLength={4}
                      data-item-id={item.ideaID}
                      data-field-type="Department Rating"
                      value={
                        formInputs[item.ideaID]?.departmentRating !== undefined
                          ? formInputs[item.ideaID].departmentRating
                          : item.departmentRating || "0"
                      }
                      onChange={(e) => {
                        if (item.deptFlag === 1) {
                          handleInputChange(e, item.ideaID, 'Department Rating', item);
                        }
                      }}
                      onKeyDown={handleKeyDown}
                      onPaste={handlePaste}
                    />
                    {/* Enhanced arrow display with proper gray styling */}
                    <IconButton
                      className={
                        item.deptUpdown === 0 ? "color_green-1" : 
                        item.deptUpdown === 1 ? "color_Red-1" : ""
                      }
                      style={
                        item.deptUpdown === -1 ? { color: "#999" } : {}
                      }
                      size="small"
                    >
                      {item.deptUpdown === 0 ? (
                        <ArrowUpwardOutlinedIcon style={{ fontSize: "16px" }} />
                      ) : item.deptUpdown === 1 ? (
                        <ArrowDownwardOutlinedIcon style={{ fontSize: "16px" }} />
                      ) : item.deptUpdown === -1 ? (
                        <ArrowUpwardOutlinedIcon style={{ fontSize: "16px", color: "#999" }} />
                      ) : null}
                    </IconButton>
                  </div>
                </td>
                <td>
                  <div className="statusDiv d-flex justify-content-start">
                    <input
                      className="form-control txt_input-sm text-center"
                      style={{ 
                        fontSize: "13px",
                        backgroundColor: item.manCPrioFlag === 0 ? "#f5f5f5" : "white",
                        cursor: item.manCPrioFlag === 0 ? "not-allowed" : "text"
                      }}
                      type="text"
                      disabled={item.manCPrioFlag === 0}
                      maxLength={4}
                      data-item-id={item.ideaID}
                      data-field-type="Man-Com Priority"
                      value={
                        formInputs[item.ideaID]?.manComPriority !== undefined
                          ? formInputs[item.ideaID].manComPriority
                          : item.manComPriority || "0"
                      }
                      onChange={(e) => {
                        if (item.manCPrioFlag === 1) {
                          handleInputChange(e, item.ideaID, 'Man-Com Priority', item);
                        }
                      }}
                      onKeyDown={handleKeyDown}
                      onPaste={handlePaste}
                    />
                    {/* Enhanced arrow display with proper gray styling */}
                    <IconButton
                      className={
                        item.prioUpdown === 0 ? "color_green-1" : 
                        item.prioUpdown === 1 ? "color_Red-1" : ""
                      }
                      style={
                        item.prioUpdown === -1 ? { color: "#999" } : {}
                      }
                      size="small"
                    >
                      {item.prioUpdown === 0 ? (
                        <ArrowUpwardOutlinedIcon style={{ fontSize: "16px" }} />
                      ) : item.prioUpdown === 1 ? (
                        <ArrowDownwardOutlinedIcon style={{ fontSize: "16px" }} />
                      ) : item.prioUpdown === -1 ? (
                        <ArrowUpwardOutlinedIcon style={{ fontSize: "16px", color: "#999" }} />
                      ) : null}
                    </IconButton>
                  </div>
                </td>
                <td className="text-center">
                  <Tooltip title="History">
                    <IconButton className="Res_clearedStage1" size="small">
                      <ScheduleOutlinedIcon fontSize="small" onClick={() => handleDrawerOpen(item)} />
                    </IconButton>
                  </Tooltip>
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
        <Audit_Drawer
          open={drawerOpen}
          onClose={handleDrawerClose}
          record={selectedRecord}
          history={historyData}
          historyPage={historyPage}
          onHistoryPageChange={handleHistoryPageChange}
        />
      )}   
    </>
  );
};

export default Man_Con_Tbl;
