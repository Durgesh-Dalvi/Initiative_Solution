import React, { useState } from "react";
import "../InitiativeCard.css";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Tooltip,
} from "@mui/material";
import axios from "axios";
import { toast } from "react-toastify";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CloseIcon from "@mui/icons-material/Close";
import InitiativeHistoryDrawerMb from "./InitiativeHistoryDrawerMb";
import { PrimaryButton, TextField } from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const InitiativeCard1 = ({
  initiative, // Single initiative object
  startEditing,
  SetinitiativesID,
  setRefresh,
  refresh,
  stopEditing,
  canEdit,
  handleDisabledClick,
  setImage,
  image,
  currentFilter,
  allData,
  setCurrentPage,
  setAllData, // New prop to set all data
  borderColor = "#6c757d", // New prop for border color
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [isPushModalOpen, setIsPushModalOpen] = useState(false);
  const [comments, setComments] = useState("");
  const [push, setPush] = useState("");
  const [loading, setLoading] = useState(false);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;

  if (!initiative) {
    return (
      <Card
        className="initiative-card"
        sx={{
          borderLeft: `4px solid ${borderColor}`,
          backgroundColor: "#ffffff",
        }}
      >
        <CardContent className="card-content">
          <Typography variant="h6" component="div">
            No data available
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const {
    title,
    ideaIdPk,
    createdOn,
    initiativeCode,
    demandCode = initiativeCode,
    initiativeImage,
    employeeImage,
    employeeName = "Unknown",
    processName = "",
    percentageOfComplete = 0,
    completedStage = 0,
    noOfStageRemain = 0,
    totalNoOfStage = completedStage + noOfStageRemain,
    stageName = "",
    isRejected = 0,
  } = initiative;
console.log(ideaIdPk, "pkidea")
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleViewEdit = () => {
    SetinitiativesID(ideaIdPk);
    startEditing();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleClose();
  };

  const handleInitiativeHistory = () => {
    setHistoryDrawerOpen(true);
    handleClose();
  };

  const openModal = (action) => {
    setModalTitle(action);
    setIsModalOpen(true);
    handleClose();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setComments("");
  };

  const calculateDaysSince = (dateString) => {
    const currentDate = new Date();
    const givenDate = new Date(dateString);
    const timeDifference = currentDate.getTime() - givenDate.getTime();
    return Math.floor(timeDifference / (1000 * 3600 * 24));
  };

    const handleSubmitAction = async () => {
      

      setLoading(true);
      
  
      let action = modalTitle.trim();
      //Added by parth.G for ios 
      // alert(action, "action");
      //Added by parth.G for ios
      if (action === "Push Back") {        
        action = "Reject";
      }
  
      if (action === "Submit") {
        // action = "Reject";
        // handleSave();
      }
  
      if (action === "Approve") {
        // action = "Reject";
        // handleSave();
      }
  
      // const editedInitiative = initiativesData?.find(
      //   (init) => init.ideaIdPk === initiativesID
      // );
      // const initiativeTitle = editedInitiative ? editedInitiative.title : " ";
  
      const accessToken = sessionStorage.getItem("access_token");
  
      try {
        // Check for comments
        if (!comments || comments.trim() === "") {
          toast.error("Comment should not be left blank", {
  style: { zIndex: 100 }
});
          setLoading(false);
          return;
        }
        
        // Validation already done, proceed directly to action
        // const response = await AxiosInstance1.put(
        //   `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/InitiativeWorflowActions/WorkflowActions?IdeaID=${ideaIdPk}&Action=${action}&UserID=${userID}&Comments=${comments}`,
        //   {},
        //   {
        //     headers: {
        //       Authorization: `Bearer ${accessToken}`,
        //     },
        //   }
        // );
        const response = await AxiosInstance1.put(`/api/InitiativeWorflowActions/WorkflowActions?IdeaID=${ideaIdPk}&Action=${action}&UserID=${userID}&Comments=${comments}`);
        // var res= await response.json
        console.log(response, "response!!!");
        // alert("response", res.data);
        let successMessage = "";
        var actiontype = action.trim();
        
        switch (actiontype) {
          case "Submit":
            
            successMessage = "Initiative Submitted Successfully";
            break;
          case "Approve":
            
            successMessage = "Initiative Approved Successfully";
            break;
          case "Reject":            
            successMessage = "Initiative Pushback Successfully";
            break;
          default:
            successMessage = "Action completed successfully!";
        }
        
        closeModal();
        toast.success(successMessage);
        
        setRefresh(!refresh);        
        setAllData([]);
        setCurrentPage(1);
        // if (setRefresh) setRefresh(!refresh);

        // Handle email if needed
        const emailData =
          response?.data?.data?.listWorkflowActionResponseEntity[0];
        console.log("emailData listWorkflowActionResponseEntity", emailData);
        if (emailData?.message === "Success") {
          await sendSubmitActionEmail(emailData);
        }
  
        
        // handleGoBack();
      } catch (error) {
        const errorMessage =
          error.response?.data?.message ||
          "An error occurred while submitting the action.";
        toast.error(errorMessage);
        console.error("Error while submitting the action:", error);
      } finally {
        setLoading(false);
      }
    };
  
    const sendSubmitActionEmail = async (emailData) => {
      try {
        // const emailUrl = `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/EmailService/SendMail`;
        const emailUrl = `/api/EmailService/SendMail`;
        const params = {
          fromAddress: emailData.fromAddress,
          toAddress: emailData.toAddress,
          ccAddress: emailData.ccEmailAddress,
          subject: emailData.subject.replace(/\r\n/g, " "),
          body: emailData.body.replace(/\r\n/g, "<br>"),
          isHtml: 1,
        };
        console.log("Sending Email with params:", params);
  
        const token = sessionStorage.getItem("access_token");
        const response = await AxiosInstance1.post(emailUrl,  params, );
  
        console.log("Email response", response);
  
        if (response.status >= 200 && response.status < 300) {
          if (!response.data || response.data?.result === "Success") {
            toast.success("Email sent successfully!!");
          } else {
            toast.error("Failed to send Email.");
          }
        } else {
          toast.error(`Email failed with status: ${response.status}`);
        }
      } catch (error) {
        console.error("Error sending email:", error);
        toast.error("An error occurred while sending the email.");
      }
    };

    
  return (
    <>
      <Card
        // className="initiative-card"
        sx={{
          backgroundColor: "#ffffff",
          borderTop: `1px solid ${borderColor}`,
          borderRight: `1px solid ${borderColor}`,
          borderBottom: `1px solid ${borderColor}`,
          borderLeft: `4px solid ${borderColor}`,
        }}
      >
        <CardContent className="card-content" style={{ padding: "0.4em 1em" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <img
              src={initiative?.initiativeImage}
              className="CardViewIniImg pendingStage"
              alt="Initiative"
            />
            <Typography variant="h6" sx={{ fontSize: "1rem", flexGrow: 1 }}>
              <Tooltip title={title?.split(" ").length > 30 ? title : ""} arrow>
                <span
                  style={{
                    color: isRejected === 1 ? "lightcoral" : "inherit",
                  }}
                >
                  {title?.length > 30
                    ? `${title?.slice(0, 30)}...`
                    : title || "No Title"}
                </span>
              </Tooltip>
            </Typography>

            <Tooltip title="More Details" arrow>
              <IconButton
                aria-label="more"
                aria-controls="menu-card"
                aria-haspopup="true"
                onClick={handleClick}
                size="small"
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Menu
              id="menu-card"
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
            >
              <MenuItem onClick={handleViewEdit} sx={{ minHeight: "2em" }}>
                View
              </MenuItem>
              <MenuItem
                onClick={handleInitiativeHistory}
                sx={{ minHeight: "2em" }}
              >
                Initiative History
              </MenuItem>
              {currentFilter === "T" && (<>
                <MenuItem onClick={(e) => openModal(e.target.innerText)} sx={{ minHeight: "2em" }}>
                Approve
              </MenuItem>
              <MenuItem onClick={(e) => openModal(e.target.innerText)} sx={{ minHeight: "2em" }}>
                Push Back
              </MenuItem></>)}
              {currentFilter === "D" && (
              <>
                <MenuItem onClick={(e) => openModal(e.target.innerText)} sx={{ minHeight: "2em" }}>
                Submit
              </MenuItem>
              </>)}
            </Menu>
          </Box>

          <Typography
            variant="body2"
            color="#3f51b5"
            style={{ fontSize: "0.8rem" }}
          >
            Initiative Code: {demandCode}
          </Typography>
          <Tooltip title={processName?.length > 30 ? processName : ""} arrow>
            <Typography
              variant="body2"
              color="textSecondary"
              style={{
                fontSize: "0.8rem",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              Nature of Initiative:{" "}
              {processName?.length > 30
                ? `${processName.slice(0, 30)}...`
                : processName}
            </Typography>
          </Tooltip>

          <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
            <Avatar src={employeeImage} sx={{ width: 24, height: 24 }} />
            <Typography
              variant="body2"
              color="textSecondary"
              style={{ marginLeft: "8px" }}
            >
              Created By: {employeeName}
            </Typography>
          </Box>

          <Box>
            <Typography
              variant="body2"
              color="textSecondary"
              style={{ fontSize: "0.8rem" }}
            >
              Current Stage: <strong>{stageName}</strong>
            </Typography>
            <Box
              sx={{
                width: "100%",
                height: 8,
                backgroundColor: "#e0e0e0",
                borderRadius: 4,
                mt: 1,
                mb: 1,
              }}
            >
              <Box
                sx={{
                  width: `${percentageOfComplete}%`,
                  height: "100%",
                  backgroundColor: borderColor, // Use the border color for progress bar
                  borderRadius: 4,
                }}
              />
            </Box>
            <Typography
              variant="body2"
              color="textSecondary"
              style={{ fontSize: "0.8rem" }}
            >
              {completedStage} Stages Completed • {noOfStageRemain} More to
              Complete
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Approval Modal */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: 8,
              padding: 20,
              width: "80%",
              maxWidth: 500,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
                backgroundColor: "#e7edf0",
                pl: 1
              }}
            >
              <Typography variant="h6">{modalTitle}</Typography>
              <IconButton onClick={closeModal}>
                <CloseIcon />
              </IconButton>
            </Box>
            <TextField
              label={`Comments for ${modalTitle}`}
              multiline
              rows={4}
              // fullWidth
              style={{ color: "#000" }}
              value={comments}
              onChange={(ev, newValue) => setComments(newValue)}
              variant="outlined"
            />
            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
              {/* <PrimaryButton
                onClick={() => {
                  setLoading(true);
                  setTimeout(() => {
                    setLoading(false);
                    closeModal();
                  }, 2000);
                }}
                size="small"
                disabled={loading}
                style={{
                  backgroundColor: borderColor,
                  borderColor: borderColor,
                  maxWidth: "1em"
                }}
              >
                {loading ? "Submitting..." : "Approve"}
              </PrimaryButton> */}
              <PrimaryButton onClick={handleSubmitAction} disabled={loading}>
                {loading ? "Submitting..." : modalTitle}
              </PrimaryButton>
            </Box>
          </div>
        </div>
      )}

      {historyDrawerOpen && (
        <InitiativeHistoryDrawerMb
          isOpen={historyDrawerOpen}
          onClose={() => setHistoryDrawerOpen(false)}
          id1={ideaIdPk}
        />
      )}
    </>
  );
};

export default InitiativeCard1;
