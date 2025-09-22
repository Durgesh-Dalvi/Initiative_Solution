import React, { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import {
  Box,
  Tooltip,
  IconButton,
  Typography,
  Stack,
  Drawer,
  Tabs,
  Tab,
} from "@mui/material";
import { toast } from "react-toastify";
import CloseIcon from "@mui/icons-material/Close";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
import { Text, TextField, PrimaryButton } from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import ProjectNode_History from "app/hooks/CRUD/ProjectNode_History";

const ProjectHealthSheetDrawer = ({
  isOpen,
  onClose,
  selectedRow,
  onSave,
  onRefresh, // Add refresh callback
  loading = false,
}) => {
  const [showNote, setShowNote] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [formData, setFormData] = useState({
    cost: "",
    costComments: "",
    risk: "",
    riskComments: "",
    effort: "",
    effortComments: "",
    schedule: "",
    scheduleComments: "",
    scope: "",
    scopeComments: "",
    generalRemarks: "",
    escalations: "",
    approverComments: "",
  });
  const [projectDetails, setProjectDetails] = useState({
    projectName: "",
    status: "",
    fromDate: "",
    toDate: ""
  });
  const [approverID, setApproverID] = useState(null);

  const handleDisplayNote = () => {
    setShowNote(!showNote);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleDrawerClose = () => {
    setActiveTab(0); // Reset to first tab
    onClose();
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    if (onSave) {
      onSave(formData);
    }
  };

  const handleApprove = async () => {
    if (!selectedRow?.cressid) {
      toast.error("No project health sheet selected");
      return;
    }
    if (!formData.approverComments || String(formData.approverComments).trim() === "") {
      toast.error("Rationale should not be left blank");
      return;
    }
    if (!approverID) {
      toast.error("Approver ID is missing. Please refresh the page and try again.");
      return;
    }

    setIsApproving(true);
    try {
      console.log("Approving with ApproverID:", approverID);
      const requestBody = {
        CressID: selectedRow.cressid,
        ApproverID: approverID,
        Cost: formData.cost,
        CostComments: formData.costComments,
        Risk: formData.risk,
        RiskComments: formData.riskComments,
        Effort: formData.effort,
        EffortComments: formData.effortComments,
        Schedule: formData.schedule,
        ScheduleComments: formData.scheduleComments,
        Scope: formData.scope,
        ScopeComments: formData.scopeComments,
        GeneralRemarks: formData.generalRemarks,
        Escalations: formData.escalations,
        ApproverComments: formData.approverComments
      };

      const response = await AxiosInstance1.put('/api/Program/ApproveProjectHealth', requestBody);
      
      if (response.status === 200) {
        toast.success("Project Health Sheet approved successfully");
        
        // Debug: Log the response to see what data is available
        console.log("Approve response:", response);
        console.log("Approve response data:", response.data);
        console.log("Approve response data.data:", response.data?.data);
        
        // Extract email payload from new or old response shape
        const emailDetails = response.data?.emailDetails || response.data?.data?.[0] || null;
        if (emailDetails) {
          console.log("Email data found, sending email...", emailDetails);
          await sendProjectHealthEmail(emailDetails, "Approved");
        } else {
          console.log("No email data found in response");
          toast.warning("Approval successful but no email data received");
        }
        
        // Close drawer after both messages are shown
        onClose();
        if (onRefresh) {
          onRefresh(); // Refresh parent component data and reset pagination
        }
      } else {
        toast.error("Failed to approve project health sheet");
      }
    } catch (error) {
      console.error("Error approving project health sheet:", error);
      toast.error("Error approving project health sheet");
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRow?.cressid) {
      toast.error("No project health sheet selected");
      return;
    }
    if (!formData.approverComments || String(formData.approverComments).trim() === "") {
      toast.error("Rationale should not be left blank");
      return;
    }
    if (!approverID) {
      toast.error("Approver ID is missing. Please refresh the page and try again.");
      return;
    }

    setIsRejecting(true);
    try {
      console.log("Rejecting with ApproverID:", approverID);
      const requestBody = {
        CressID: selectedRow.cressid,
        ApproverID: approverID,
        Cost: formData.cost,
        CostComments: formData.costComments,
        Risk: formData.risk,
        RiskComments: formData.riskComments,
        Effort: formData.effort,
        EffortComments: formData.effortComments,
        Schedule: formData.schedule,
        ScheduleComments: formData.scheduleComments,
        Scope: formData.scope,
        ScopeComments: formData.scopeComments,
        GeneralRemarks: formData.generalRemarks,
        Escalations: formData.escalations,
        ApproverComments: formData.approverComments
      };

      const response = await AxiosInstance1.put('/api/Program/RejectProjectHealth', requestBody);
      
      if (response.status === 200) {
        toast.success("Project Health Sheet rejected successfully");
        
        // Debug: Log the response to see what data is available
        console.log("Reject response:", response);
        console.log("Reject response data:", response.data);
        console.log("Reject response data.data:", response.data?.data);
        
        // Extract email payload from new or old response shape
        const emailDetails = response.data?.emailDetails || response.data?.data?.[0] || null;
        if (emailDetails) {
          console.log("Email data found, sending email...", emailDetails);
          await sendProjectHealthEmail(emailDetails, "Rejected");
        } else {
          console.log("No email data found in response");
          toast.warning("Rejection successful but no email data received");
        }
        
        // Close drawer after both messages are shown
        onClose();
        if (onRefresh) {
          onRefresh(); // Refresh parent component data and reset pagination
        }
      } else {
        toast.error("Failed to reject project health sheet");
      }
    } catch (error) {
      console.error("Error rejecting project health sheet:", error);
      toast.error("Error rejecting project health sheet");
    } finally {
      setIsRejecting(false);
    }
  };

  const sendProjectHealthEmail = async (emailData, action) => {
    try {
      console.log(`Email data received for ${action}:`, emailData);
      
      const emailUrl = `/api/EmailService/SendMail`;
      const params = {
        fromAddress: (emailData.fromEmailID || "").trim(),
        toAddress: (emailData.toEmailID || "").trim(),
        ccAddress: (emailData.ccEmailID || "").trim(),
        subject: (emailData.subject || `Project Health Sheet ${action}`).trim(),
        body: emailData.body || `Project Health Sheet has been ${action.toLowerCase()}`,
        isHtml: 1
      };

      // Basic validation to avoid server 500 due to missing fields
      if (!params.fromAddress) {
        console.warn("Email skipped: fromAddress is empty");
        toast.warning("Email not sent: From address is missing");
        return;
      }
      if (!params.toAddress) {
        console.warn("Email skipped: toAddress is empty");
        toast.warning("Email not sent: To address is missing");
        return;
      }
      if (!params.subject) {
        console.warn("Email skipped: subject is empty");
        toast.warning("Email not sent: Subject is missing");
        return;
      }

      console.log(`Sending ${action} Email with params:`, params);

      const response = await AxiosInstance1.post(emailUrl, params);

      console.log("Email response", response);
      console.log("Email response data:", response.data);
      console.log("Email response status:", response.status);
  
      if (response.status >= 200 && response.status < 300) {
        // Check multiple possible success conditions
        if (!response.data || 
            response.data?.result === "Success" || 
            response.data?.success === true ||
            (typeof response.data?.message === "string" && response.data.message.toLowerCase().includes("success"))) {
          toast.success(`Email sent successfully`);
        } else {
          console.log("Email response indicates failure:", response.data);
          toast.error(`Failed to send Email. Response: ${JSON.stringify(response.data)}`);
        }
      } else {
        toast.error(`Email failed with status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error sending email:", error);
      console.error("Error details:", error.response?.data);
      const serverMsg = error.response?.data?.message || error.response?.data?.title || error.response?.data?.error || "Server error";
      toast.error(`Email error: ${serverMsg}`);
    }
  };

  // Load data when drawer opens
  useEffect(() => {
    if (isOpen && selectedRow?.cressid) {
      loadProjectHealthDetail();
    }
  }, [isOpen, selectedRow]);

  // Helper function to format date to DD/MM/YYYY
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    try {
      // Handle different date formats
      let date;
      if (typeof dateString === 'string') {
        // If it's already in DD/MM/YYYY format, return as is
        if (dateString.includes('/') && dateString.split('/').length === 3) {
          return dateString;
        }
        // Parse ISO date or other formats
        date = new Date(dateString);
      } else {
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime())) return dateString; // Return original if invalid
      
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString; // Return original if error
    }
  };

  const loadProjectHealthDetail = async () => {
    if (!selectedRow?.cressid) return;
    
    try {
      const response = await AxiosInstance1.get('/api/Program/GetProjectHealthDetail', {
        params: {
          CressID: selectedRow.cressid
        }
      });

      // Handle the new API response structure with cressList
      const cressList = response.data?.data?.cressList || [];
      const data = cressList[0] || {}; // Get the first item from the array
      
      setFormData({
        cost: data.cost?.toString() || "",
        costComments: data.costComments || "",
        risk: data.risk?.toString() || "",
        riskComments: data.riskComments || "",
        effort: data.effort?.toString() || "",
        effortComments: data.effortComments || "",
        schedule: data.schedule?.toString() || "",
        scheduleComments: data.scheduleComments || "",
        scope: data.scope?.toString() || "",
        scopeComments: data.scopeComments || "",
        generalRemarks: data.generalRemarks || "",
        escalations: data.escalations || "",
        // Do not prefill Rationale (approverComments) on edit
        approverComments: "",
      });

      // Set project details with formatted dates
      setProjectDetails({
        projectName: selectedRow?.projectName || "Metro",
        status: data.status || "Completed",
        fromDate: formatDate(data.fromDate) || "14/02/2022",
        toDate: formatDate(data.toDate) || "20/02/2022"
      });

      // Set ApproverID from sessionStorage employeeId
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;
      const approverID = userID;
      setApproverID(approverID);

      // Debug logging to check ApproverID
      console.log("Selected Row ApproverID:", selectedRow?.approverID);
      console.log("Selected Row EmployeeID:", selectedRow?.employeeID);
      console.log("API Response ApproverID:", data.approverID);
      console.log("Current User EmployeeID:", userID);
      console.log("Final ApproverID being set:", approverID);
    } catch (error) {
      console.error("Error loading project health detail:", error);
      toast.error("Failed to load project health details");
    }
  };

  // Helper function to truncate text for responsive display
  const getTruncatedText = (text, maxLength = 130) => {
    if (!text) return "";
    return text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;
  };

  // Helper function to render text with tooltip for long content
  const renderTextWithTooltip = (text, maxLines = 2) => {
    if (!text) return "";
    const lines = text.split("\n");
    const shouldShowTooltip = lines.length > maxLines || text.length > 5;
    const displayText = shouldShowTooltip
      ? lines.slice(0, maxLines).join("\n") +
        (lines.length > maxLines ? "..." : "")
      : text;

    if (shouldShowTooltip) {
      return (
        <Tooltip title={text} arrow placement="top" sx={{ maxWidth: 400 }}>
          <Typography
            variant="body2"
            sx={{
              cursor: "pointer",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              display: "-webkit-box",
              WebkitLineClamp: maxLines,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {displayText}
          </Typography>
        </Tooltip>
      );
    }

    return (
      <Typography
        variant="body2"
        sx={{
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {displayText}
      </Typography>
    );
  };

  const renderProjectHealthSheetTab = () => (
    <Box>
      {/* CRESS Legend */}
      <Stack direction="row" sx={{ padding: "0 1rem" }}>
        <Tooltip title="Note">
          <FontAwesomeIcon
            icon={faLightbulb}
            style={{
              color: "#ffd024",
              fontSize: "16px",
              cursor: "pointer",
              marginRight: "8px",
              marginTop: "2px"
            }}
            onClick={handleDisplayNote}
          />
        </Tooltip>
        {showNote && (
          <Stack sx={{ flex: 1, marginBottom: "5px" }}>
            <Typography
              variant="body2"
              sx={{ 
                fontSize: "11px",
                color: "rgb(40, 76, 180)",
                marginBottom: "2px"
              }}
            >
              C - Cost - Percentage Cost Variance of the project as on reporting date
            </Typography>
            <Typography
              variant="body2"
              sx={{ 
                fontSize: "11px",
                color: "rgb(40, 76, 180)",
                marginBottom: "2px"
              }}
            >
              R - Risk - Number of Risks occurred during the reporting frequency
            </Typography>
            <Typography
              variant="body2"
              sx={{ 
                fontSize: "11px",
                color: "rgb(40, 76, 180)",
                marginBottom: "2px"
              }}
            >
              E - Effort - Percentage Effort Variance of the project as on reporting date
            </Typography>
            <Typography
              variant="body2"
              sx={{ 
                fontSize: "11px",
                color: "rgb(40, 76, 180)",
                marginBottom: "2px"
              }}
            >
              S - Schedule - Percentage Schedule Variance of the project as on reporting date
            </Typography>
            <Typography
              variant="body2"
              sx={{ 
                fontSize: "11px",
                color: "rgb(40, 76, 180)"
              }}
            >
              S - Scope - Percentage Scope changes in the project during the reporting frequency
            </Typography>
          </Stack>
        )}
      </Stack>

      {/* Project Details */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          margin: "0.3rem",
          background: "#E7EDF0",
          padding: "0.3rem 0.4rem",
          flexWrap: "wrap",
        }}
      >
        <div className="project-info">
          <Typography
            // variant="subtitle2"
            sx={{ fontSize: "12px" }}
          >
            Project: {projectDetails.projectName}
          </Typography>
        </div>
        <div className="project-info">
          <Typography
            // variant="subtitle2"
            sx={{ fontSize: "12px" }}
          >
            Status: {projectDetails.status}
          </Typography>
        </div>
        <div className="project-info">
          <Typography
            // variant="subtitle2"
            sx={{ fontSize: "12px" }}
          >
            From Date: {projectDetails.fromDate}
          </Typography>
        </div>
        <div className="project-info">
          <Typography
            // variant="subtitle2"
            sx={{ fontSize: "12px" }}
          >
            To Date: {projectDetails.toDate}
          </Typography>
        </div>
      </Stack>

      {/* Action Buttons */}
      <Box
  sx={{
    padding: "1em",
    display: "flex",
    gap: 2,
    justifyContent: "flex-end",
  }}
>
<PrimaryButton
  onClick={handleApprove}
  styles={{
    root: {
      backgroundColor: "#28a745 !important",
      borderColor: "#28a745 !important",
      "&:hover": {
        backgroundColor: "#218838 !important",
        borderColor: "#1e7e34 !important",
      },
      "&:active": {
        backgroundColor: "#1e7e34 !important",
        borderColor: "#1c7430 !important",
      }
    },
    label: {
      color: "white !important",
      fontWeight: "600"
    }
  }}
>
  Approve
</PrimaryButton>

<PrimaryButton
  onClick={handleReject}
  styles={{
    root: {
      backgroundColor: "#dc3545 !important",
      borderColor: "#dc3545 !important",
      "&:hover": {
        backgroundColor: "#c82333 !important",
        borderColor: "#bd2130 !important",
      },
      "&:active": {
        backgroundColor: "#bd2130 !important",
        borderColor: "#b21f2d !important",
      }
    },
    label: {
      color: "white !important",
      fontWeight: "600"
    }
  }}
>
  Reject
</PrimaryButton>

          </Box>


      <Typography
        variant="body2"
        sx={{ margin: "0 1rem", fontSize: "0.75rem", color: "#666", display: "flex", justifyContent: "flex-end" }}
      >
        ( <span style={{ color: "red" }}>*</span> Mandatory)
      </Typography>

      {/* CRESS Table */}
      <div
        style={{
          margin: "0 1em 1em",
          border: "1px solid #cbcbcb",
          borderRadius: "1em",
          overflow: "hidden",
        }}
      >
        <Table striped borderless hover style={{ marginBottom: 0 }}>
          <thead style={{ borderBottom: "1px solid #cbcbcb" }}>
            <tr>
              <th
                style={{
                  width: "15%",
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  textAlign: "left",
                }}
              >
                CRESS
              </th>
              <th
                style={{
                  width: "20%",
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  textAlign: "left",
                }}
              >
                Value
              </th>
              <th
                style={{
                  width: "65%",
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  textAlign: "left",
                }}
              >
                Description
              </th>
            </tr>
          </thead>
          <tbody>
            {/* Cost Row */}
            <tr>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <Typography 
                  variant="body2" 
                  sx={{ 
                    // color: "rgb(40, 76, 180)",
                    fontSize: "12px"
                  }}
                >
                  C - Cost
                </Typography>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  textAlign: "left",
                  height: "50px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TextField
                    value={formData.cost || ""}
                    onChange={(event, newValue) => handleInputChange("cost", newValue)}
                    placeholder="0.00"
                    readOnly={true}
                    styles={{ 
                      root: { width: "80px" },
                      field: { 
                        fontSize: "12px",
                        height: "28px",
                        padding: "4px 8px",
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                  <span className="unit" style={{ fontSize: "12px" }}>
                    (%) <span style={{ color: "red" }}>*</span>
                  </span>
                </div>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <div className="cress-value-comment">
                  <TextField
                    value={formData.costComments}
                    onChange={(event, newValue) =>  handleInputChange("costComments", newValue)}
                    placeholder="Enter Cost Comments"
                    multiline
                    rows={3}
                    readOnly={true}
                    styles={{ 
                      root: { width: "100%" },
                      field: { 
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                </div>
              </td>
            </tr>

            {/* Risk Row */}
            <tr>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <Typography 
                  variant="body2" 
                  sx={{ 
                    // color: "rgb(40, 76, 180)",
                    fontSize: "12px"
                  }}
                >
                  R - Risk
                </Typography>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  textAlign: "left",
                  height: "50px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TextField
                    value={formData.risk || ""}
                    onChange={(event, newValue) => handleInputChange("risk", newValue)}
                    placeholder="0"
                    readOnly={true}
                    styles={{ 
                      root: { width: "80px" },
                      field: { 
                        fontSize: "12px",
                        height: "28px",
                        padding: "4px 8px",
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                  <span className="unit" style={{ fontSize: "12px" }}>
                    (Nos) <span style={{ color: "red" }}>*</span>
                  </span>
                </div>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <div className="cress-value-comment">
                  <TextField
                    value={formData.riskComments}
                    onChange={(event, newValue) => handleInputChange("riskComments", newValue)}
                    placeholder="Enter Risk Comments"
                    multiline
                    rows={3}
                    readOnly={true}
                    styles={{ 
                      root: { width: "100%" },
                      field: { 
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                </div>
              </td>
            </tr>

            {/* Effort Row */}
            <tr>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <Typography 
                  variant="body2" 
                  sx={{ 
                    // color: "rgb(40, 76, 180)",
                    fontSize: "12px"
                  }}
                >
                  E - Effort
                </Typography>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  textAlign: "left",
                  height: "50px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TextField
                    value={formData.effort || ""}
                    onChange={(event, newValue) => handleInputChange("effort", newValue)}
                    placeholder="0"
                    readOnly={true}
                    styles={{ 
                      root: { width: "80px" },
                      field: { 
                        fontSize: "12px",
                        height: "28px",
                        padding: "4px 8px",
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                  <span className="unit" style={{ fontSize: "12px" }}>
                    (%) <span style={{ color: "red" }}>*</span>
                  </span>
                </div>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <div className="cress-value-comment">
                  <TextField
                    value={formData.effortComments}
                    onChange={(event, newValue) => handleInputChange("effortComments", newValue)}
                    placeholder="Enter Effort Comments"
                    multiline
                    rows={3}
                    readOnly={true}
                    styles={{ 
                      root: { width: "100%" },
                      field: { 
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                </div>
              </td>
            </tr>

            {/* Schedule Row */}
            <tr>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <Typography 
                  variant="body2" 
                  sx={{ 
                    // color: "rgb(40, 76, 180)",
                    fontSize: "12px"
                  }}
                >
                  S - Schedule
                </Typography>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  textAlign: "left",
                  height: "50px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TextField
                    value={formData.schedule || ""}
                    onChange={(event, newValue) => handleInputChange("schedule", newValue)}
                    placeholder="0"
                    readOnly={true}
                    styles={{ 
                      root: { width: "80px" },
                      field: { 
                        fontSize: "12px",
                        height: "28px",
                        padding: "4px 8px",
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                  <span className="unit" style={{ fontSize: "12px" }}>
                    (%) <span style={{ color: "red" }}>*</span>
                  </span>
                </div>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <div className="cress-value-comment">
                  <TextField
                    value={formData.scheduleComments}
                    onChange={(event, newValue) => handleInputChange("scheduleComments", newValue)}
                    placeholder="Enter Schedule Comments"
                    multiline
                    rows={3}
                    readOnly={true}
                    styles={{ 
                      root: { width: "100%" },
                      field: { 
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                </div>
              </td>
            </tr>

            {/* Scope Row */}
            <tr>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <Typography 
                  variant="body2" 
                  sx={{ 
                    // color: "rgb(40, 76, 180)",
                    fontSize: "12px"
                  }}
                >
                  S - Scope
                </Typography>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  textAlign: "left",
                  height: "50px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <TextField
                    value={formData.scope || ""}
                    onChange={(event, newValue) => handleInputChange("scope", newValue)}
                    placeholder="0"
                    readOnly={true}
                    styles={{ 
                      root: { width: "80px" },
                      field: { 
                        fontSize: "12px",
                        height: "28px",
                        padding: "4px 8px",
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                  <span className="unit" style={{ fontSize: "12px" }}>
                    (Nos) <span style={{ color: "red" }}>*</span>
                  </span>
                </div>
              </td>
              <td
                style={{
                  verticalAlign: "middle",
                  padding: "12px 8px",
                  height: "50px",
                }}
              >
                <div className="cress-value-comment">
                  <TextField
                    value={formData.scopeComments}
                    onChange={(event, newValue) => handleInputChange("scopeComments", newValue)}
                    placeholder="Enter Scope Comments"
                    multiline
                    rows={3}
                    readOnly={true}
                    styles={{ 
                      root: { width: "100%" },
                      field: { 
                        backgroundColor: "#f5f5f5"
                      }
                    }}
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </Table>
      </div>

      {/* General Remarks and Escalations */}
      <Stack
        sx={{
          margin: "0 0.5rem",
          background: "#E7EDF0",
          padding: "0.3rem 0.4rem",
        }}
      >
        <Typography
          variant="subtitle2"
         
        >
          General Remarks and Escalations
        </Typography>
      </Stack>

      <Stack
        spacing={2}
        direction={{ xs: "column", sm: "row" }}
        sx={{ padding: "0 1em", margin: "1em 0" }}
      >
        <Stack sx={{ flexGrow: 1 }}>
          <Typography
            variant="body2"
        
          >
            Add General Remarks
          </Typography>
          <TextField
            value={formData.generalRemarks}
            onChange={(event, newValue) => handleInputChange("generalRemarks", newValue)}
            placeholder="Enter General Remarks"
            multiline
            rows={3}
            readOnly={true}
            styles={{ 
              root: { width: "100%" },
              field: { 
                backgroundColor: "#f5f5f5"
              }
            }}
          />
        </Stack>
        <Stack sx={{ flexGrow: 1 }}>
          <Typography
            variant="body2"
           
          >
            Add Escalations
          </Typography>
          <TextField
            value={formData.escalations}
            onChange={(event, newValue) => handleInputChange("escalations", newValue)}
            placeholder="Enter Escalations"
            multiline
            rows={3}
            readOnly={true}
            styles={{ 
              root: { width: "100%" },
              field: { 
                backgroundColor: "#f5f5f5"
              }
            }}
          />
        </Stack>
      </Stack>

      {/* Approvers Comment */}
      <Stack
        sx={{
          margin: "0 0.5rem",
          background: "#E7EDF0",
          padding: "0.3rem 0.4rem",
        }}
      >
        <Typography
          variant="subtitle2"
         
        >
          Approvers Comment
        </Typography>
      </Stack>

      <Box sx={{ padding: "0 1em", margin: "1rem 0" }}>
        <Typography
          variant="body2"
          
        >
          Rationale <span style={{ color: "red" }}>*</span>
        </Typography>
        <TextField
          value={formData.approverComments}
          onChange={(event, newValue) => handleInputChange("approverComments", newValue)}
          placeholder="Enter Rationale"
          multiline
          rows={3}
          styles={{ root: { width: "100%" } }}
          maxLength={500}
          onInput={ (e) => {
            if (e.target.value.length > 500) {
              e.target.value = e.target.value.slice(0, 500);
            }
          }}
          
        />
      </Box>

    </Box>
  );

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleDrawerClose}
      PaperProps={{
        sx: {
          width: { xs: "95vw", sm: "80vw", md: "65vw", lg: "65vw", xl: "65vw" },
          maxWidth: "65vw",
        },
      }}
    >
      <Box>
        <Stack
          sx={{
            width: "100%",
            padding: 1,
            position: "relative",
          }}
        >
          <IconButton
            onClick={handleDrawerClose}
            sx={{ position: "absolute", right: 12, zIndex: 1 }}
          >
            <Tooltip title="Close">
              <CloseIcon />
            </Tooltip>
          </IconButton>
          <Typography
            variant="h6"
            sx={{
              background: "#E7EDF0",
              width: "100%",
              paddingLeft: { xs: "0.5rem", sm: "0.8rem" },
              paddingRight: { xs: "2.5rem", sm: "3rem" },
              paddingY: "0.5rem",
              fontSize: { xs: "0.9rem", sm: "1rem", md: "1.25rem" },
              wordBreak: "break-word",
              lineHeight: { xs: 1.2, sm: 1.3, md: 1.4 },
            }}
          >
            Project Health Sheet
          </Typography>
        </Stack>

        {/* Tabs */}
        <Box>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label="Project Health Sheet" sx={{ textTransform: 'none' }}/>
            <Tab label="History" sx={{ textTransform: 'none' }}/>
          </Tabs>
        </Box>

        {/* Tab Content */}
        <Box sx={{ padding: 2 }}>
          {activeTab === 0 && renderProjectHealthSheetTab()}
          {activeTab === 1 && (
            <ProjectNode_History
              auditType="ProjectHealth"
              refId={selectedRow?.cressid}
              projectId={selectedRow?.projectID}
            />
          )}
        </Box>
      </Box>
    </Drawer>
  );
};

export default ProjectHealthSheetDrawer;
