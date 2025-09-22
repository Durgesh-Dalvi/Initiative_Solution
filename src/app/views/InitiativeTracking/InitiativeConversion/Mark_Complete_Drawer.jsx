import React, { useState, useEffect } from 'react';
import { DialogFooter, Dropdown, Label, Pivot, PivotItem, PrimaryButton, Stack, Text, TextField } from '@fluentui/react';
import { Box, Drawer, IconButton, Typography, Button, Tooltip, Snackbar, Alert, Dialog } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";
import axios from 'axios';

const Mark_Complete_Drawer = ({ open, onClose, selectedRowData,canEdit, canAdd }) => {
  const initialState = {
    ChecklistItem: "",
    itemcode: "",
    notes: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [selectedKey, setSelectedKey] = useState("projGroupDetls");
  const [comments, setComments] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;

    setFormValues((prevValues) => ({
      ...prevValues,
      [fieldId]: value
    }));
  };

  const handleCommentsChange = (e) => {
    setComments(e.target.value);
  };

  const handleSave = () => {
  if (!comments.trim()) {
    toast.error("Comment should not be left blank.");
    return;
  }

  setOpenConfirmDialog(true); // 🟢 Show the confirmation dialog
};


// const sendUpdateActionItemEmail = async (emailData) => {
//   try {
//     // 🟢 Add validation
//     if (!emailData || !emailData.fromEmailID || !emailData.toEmailID) {
//       console.error("Email data is incomplete:", emailData);
//       toast.error("Email data is incomplete.");
//       return;
//     }

//     const emailUrl = `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/EmailService/SendMail`;
//     const params = {
//       fromAddress: emailData.fromEmailID,
//       toAddress: emailData.toEmailID,
//       ccAddress: emailData.ccEmailID || "", // Handle undefined ccEmailID
//       subject: emailData.subject?.replace(/\r\n/g, " ") || "No Subject",
//       body: emailData.body?.replace(/\r\n/g, "<br>") || "No Body",
//       isHtml: 1
//     };
    
//     console.log("Sending Email with params:", params);

//     const token = sessionStorage.getItem("access_token");
//     if (!token) {
//       toast.error("No authentication token found.");
//       return;
//     }

//     const response = await axios.post(emailUrl, params, {
//       headers: {
//         Authorization: `Bearer ${token}`,
//         'Content-Type': 'application/json'
//       }
//     });

//     console.log("Email response", response);

//     if (response.status >= 200 && response.status < 300) {
//       // 🟢 Improved response handling - check for success status
//       console.log("Email API response data:", response.data);
      
//       if (response.data?.result === "Success" || 
//           response.data?.result === "" || 
//           !response.data?.result || 
//           response.status === 200) {
//         toast.success("Email sent successfully!!");
//       } else {
//         console.error("Email API returned error:", response.data);
//         toast.error("Failed to send Email.");
//       }
//     } else {
//       toast.error(`Email failed with status: ${response.status}`);
//     }
//   } catch (error) {
//     console.error("Error sending email:", error);
    
//     // 🟢 More detailed error handling
//     if (error.response) {
//       console.error("Email API error response:", error.response.data);
//       toast.error(`Email failed: ${error.response.data?.message || error.message}`);
//     } else if (error.request) {
//       toast.error("Email service is not responding.");
//     } else {
//       toast.error("An error occurred while sending the email.");
//     }
//   }
// };
// const handleConfirmSubmit = async () => {
//   setIsLoading(true);

//   try {
//     const ideaID = selectedRowData?.ideaID_PK || selectedRowData?.initiativeID || "";
//     const comment = comments.trim();
//     const username = JSON.parse(sessionStorage.getItem("user"))?.userName || "";

//     if (!ideaID || !comment || !username) {
//       toast.error("Missing required data to mark as complete");
//       return;
//     }

//     const response = await AxiosInstance1.get("/api/InitiativeConversion/PostCompletedIni", {
//       params: {
//         IdeaID: ideaID,
//         Comment: comment,
//         UserName: username,
//         UserID: JSON.parse(sessionStorage.getItem("user"))?.employeeId || ""
//       }
//     });

//     if (response?.data) {
//       toast.success("Mark as completed Save successfully!");

//       // Refresh table in parent by triggering refresh state
//       if (typeof window !== "undefined") {
//         const event = new CustomEvent("initiativeMarkedComplete");
//         window.dispatchEvent(event);
//       }

//       setTimeout(() => {
//         setComments("");
//         setOpenConfirmDialog(false);
//         // onClose();
//       }, 1000);
//     }
//             console.log("resubmit putResponse", response?.data?.data[0]);
//         const emailData = response?.data?.data[0]; 
//         if (emailData?.result === "Success") {
//           await sendUpdateActionItemEmail(emailData); 
//         }
//         onClose();
//         // setComments("");
//   } catch (error) {
//     console.error("Error in PostCompletedIni:", error);
//     toast.error("Failed to mark as complete. Try again.");
//   } finally {
//     setIsLoading(false);
//   }
// };
// Fix 1: Correct the email sending flow in handleConfirmSubmit
const handleConfirmSubmit = async () => {
  setIsLoading(true);

  try {
    const ideaID = selectedRowData?.ideaID_PK || selectedRowData?.initiativeID || "";
    const comment = comments.trim();
    const username = JSON.parse(sessionStorage.getItem("user"))?.userName || "";

    if (!ideaID || !comment || !username) {
      toast.error("Missing required data to mark as complete");
      return;
    }

    const response = await AxiosInstance1.get("/api/InitiativeConversion/PostCompletedIni", {
      params: {
        IdeaID: ideaID,
        Comment: comment,
        UserName: username,
        UserID: JSON.parse(sessionStorage.getItem("user"))?.employeeId || ""
      }
    });

    if (response?.data) {
      toast.success("Initiative completed successfully!");

      // Refresh table in parent by triggering refresh state
      if (typeof window !== "undefined") {
        const event = new CustomEvent("initiativeMarkedComplete");
        window.dispatchEvent(event);
      }

      console.log("Response data:", response?.data?.data[0]);
      const emailData = response?.data?.data[0]; 
      
      // 🔧 Fix: Wait for email sending to complete before closing
      if (emailData?.result === "Success") {
        console.log("Attempting to send email with data:", emailData);
        await sendUpdateActionItemEmail(emailData); 
      } else {
        console.log("Email data result is not Success:", emailData?.result);
      }

      // 🔧 Fix: Add delay and close after email processing
      setTimeout(() => {
        setComments("");
        setOpenConfirmDialog(false);
        onClose();
      }, 2000); // Increased delay to see email status

    }
  } catch (error) {
    console.error("Error in PostCompletedIni:", error);
    toast.error("Failed to mark as complete. Try again.");
  } finally {
    setIsLoading(false);
  }
};
// Fix 2: Improved email sending function with better logging
const sendUpdateActionItemEmail = async (emailData) => {
    try {
      console.log("🔍 Email function called with data:", emailData);

      if (!emailData) {
        toast.error("No email data provided.");
        return;
      }

      if (!emailData.fromEmailID || !emailData.toEmailID) {
        toast.error("Email addresses are missing.");
        return;
      }

      const emailUrl = `/api/EmailService/SendMail`;
      const params = {
        fromAddress: emailData.fromEmailID,
        toAddress: emailData.toEmailID,
        ccAddress: emailData.ccEmailID || "",
        subject: emailData.subject?.replace(/\r\n/g, " ") || "No Subject",
        body: emailData.body?.replace(/\r\n/g, "<br>") || "No Body",
        isHtml: 1
      };

      const token = sessionStorage.getItem("access_token");
      if (!token) {
        toast.error("No authentication token found.");
        return;
      }

      // toast.info("Sending email...");

      const response = await AxiosInstance1.post(emailUrl, params, {
        headers: {
          // Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status >= 200 && response.status < 300) {
        const isSuccess = !response.data?.result ||
          response.data?.result === "Success" ||
          response.data?.result === "" ||
          response.status === 200;

        if (isSuccess) {
          toast.success("Email sent successfully!");
        } else {
          toast.error(`Email failed: ${response.data?.result || 'Unknown error'}`);
        }
      } else {
        toast.error(`Email failed with status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error sending email:", error);
      if (error.response) {
        toast.error(`Email failed: ${error.response.data?.message || error.response.statusText || 'Server error'}`);
      } else if (error.request) {
        toast.error("Email service is not responding.");
      } else {
        toast.error("An error occurred while sending the email.");
      }
    }
  };
  const fieldStyle = {
    width: "100%",
    minHeight: "36px"
  };

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px"
    }
  };

  const handlePivotChange = (item) => {
    setSelectedKey(item.props.itemKey);
  };

  const fieldWidth = { width: "280px" };

  // Reset comments when drawer opens with new data
  useEffect(() => {
    if (open && selectedRowData) {
      setComments("");
    }
  }, [open, selectedRowData]);

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: 800, padding: 2, position: "relative" }}>
          <Tooltip title="Close">
            <IconButton onClick={onClose} sx={{ position: "absolute", top: 20, right: 20 }}>
              <CloseIcon />
            </IconButton>
          </Tooltip>
          <Typography
            variant="h6"
            gutterBottom
            style={{ background: "#E7EDF0", width: "100%", padding: "8px", fontSize: 16 }}>
            Mark as Complete
          </Typography>

          <Pivot onLinkClick={handlePivotChange} selectedKey={selectedKey}>
            <PivotItem headerText="Details" itemKey="projGroupDetls">
              <Stack tokens={{ childrenGap: 10 }} horizontal horizontalAlign='end'>
                 {/* {canEdit && ( */}
                  {/* {((isEditMode && canEdit) || (!isEditMode && canAdd)) && ( */}
                   {canAdd && canEdit && (
                <PrimaryButton 
                  onClick={handleSave} 
                  disabled={isLoading}
                  text={isLoading ? "Saving..." : "Save"}
                />
                )}
              </Stack>
              
              <div className="col-sm-12 text-end form-group">
                <label className="form-label IM_label">
                  (<span style={{ color: "red" }}>*</span> Mandatory)
                </label>
              </div>

              <div className="">
                <div className="row">
                  <div className="col-sm-6 mb-1">
                    <div className="row">
                      <div className="col-sm-5 text-end">
                        <label className="Reso_txt_Blue">Nature of Initiative : </label>
                      </div>
                      <div className="col-sm-7 text-start">
                        <label className="Reso_txt_Blue">
                          {selectedRowData?.natureOfDemand || "N/A"}
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-6 mb-1">
                    <div className="row">
                      <div className="col-sm-5 text-end">
                        <label className="Reso_txt_Blue">Initiative Code : </label>
                      </div>
                      <div className="col-sm-7 text-start">
                        <label className="Reso_txt_Blue">
                          {selectedRowData?.initiativeCode || "N/A"}
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-6 mb-1">
                    <div className="row">
                      <div className="col-sm-5 text-end">
                        <label className="Reso_txt_Blue">Initiative Title : </label>
                      </div>
                      <div className="col-sm-7 text-start">
                        <label className="Reso_txt_Blue">
                          {selectedRowData?.initiativeTitle || "N/A"}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <hr />
              </div>
              
              <Box
                sx={{ display: "flex", alignItems: "start", justifyContent: "flex-start", gap: 2, marginBottom: "10px" }}
              >
                <Box sx={{ width: "50%" }}>
                  <TextField
                    type="text"
                    label={
                      <>
                        Comments <span style={{ color: "red" }}>*</span>
                      </>
                    }
                    multiline
                    rows={2}
                    value={comments}
                    onChange={handleCommentsChange}
                    styles={{ dropdown: fieldWidth }}
                    
                  />
                </Box>
              </Box>
            </PivotItem>
          </Pivot>
        </Box>
      </Drawer>
      {/* <Dialog
        dialogContentProps={{
          type: "normal",
          title: "Confirm Mark as Complete",
          subText: "This action will Mark Initiative as Complete. Press OK to complete and close an Initiative.",
        }}>
        <DialogFooter>
          <PrimaryButton
            text="Ok"
          />

          <PrimaryButton text="Cancel" />
        </DialogFooter>
      </Dialog> */}
    <Dialog open={openConfirmDialog} onClose={() => setOpenConfirmDialog(false)}>
  <Box sx={{ padding: 3 }}>
    <Typography variant="h6" gutterBottom>
      Confirm Mark as Complete
    </Typography>
    <Typography variant="body2" gutterBottom>
      This action will mark the Initiative as complete.
      <br/> Press OK to complete and close the Initiative.
    </Typography>

    <DialogFooter>
      <PrimaryButton
        text="OK"
        onClick={handleConfirmSubmit}
        disabled={isLoading}
      />
      <PrimaryButton
        text="Cancel"
        onClick={() => setOpenConfirmDialog(false)}
        disabled={isLoading}
      />
    </DialogFooter>
  </Box>
</Dialog>

    </>
  );
};

export default Mark_Complete_Drawer;