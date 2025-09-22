import React, { useEffect, useState } from "react";
import { Box, Checkbox, Drawer, Grid, Tooltip, Typography } from "@mui/material";
import { IconButton, PrimaryButton, Dialog, DialogType, DialogFooter } from "@fluentui/react";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import axios from "axios";
import { Table } from "react-bootstrap";
import fetchFilters from "../../../hooks/SearchFilters/filters";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const LinkToProgramDrawer = ({ open, onClose, initiativesID, InitiativeTitle, setRefresh, canAdd, canEdit }) => { 
  const initialState = {
    natureofDemandID: "",
    businessGroupId: "",
    initiativeTitle: "",
    relationTypeId: "",
    InitiativeStatus: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [linkProgramData, setLinkProgramData] = useState([]);
  const [selectedProgramID, setSelectedProgramID] = useState(null);

  useEffect(() => {
    if (open) {
      setSelectedProgramID(null); // Clear selection when drawer opens
    }
  }, [open]);  

  const handleProgramModalOpen = () => {
    if (!selectedProgramID) {
      toast.error("Please select a Program.");
      return;
    }

    // If all validations pass, show confirmation modal
    setShowConfirmModal(true);
  };

  const fetchProgramLinkDetails = async () => {
    try {
      const url = `/api/InitiativeTracking/GetInitiativeProgramDetails`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }
  
      // const data = await response.json();
      const data = response.data;
      console.log("API Response Data:", data);
      setLinkProgramData(data.data);
      console.log("linkProgramData API Response Data:", linkProgramData);
    } catch (error) {
      console.error("Fetch error:", error.message); // This will show CORS or network issues
    }
  };

  useEffect(() => {
    fetchProgramLinkDetails();
  }, [initiativesID]);
  
  console.log("Updated InitiativeTitle:", InitiativeTitle);

  useEffect(() => {
    console.log("Updated linkProgramData:", linkProgramData);
  }, [linkProgramData]);  

  // Handle the save button click event for child initiatives
  const handleLinkProgramSave = async () => {
    try {
      const payload = {
        ideaIDList: String(initiativesID),
        programID: selectedProgramID, // or send as array, based on API requirement
        strDeletePrevious: 0,
      };     

      const url = `/api/InitiativeTracking/InsertProgramLinking`;
      const response = await AxiosInstance1.post(url, payload);

      if (response.status === 200) {
        toast.success("Program linked Successfully!"); 
        setRefresh((prev) => !prev);
        onClose();
      } else {
        toast.error("Failed to link program"); 
      }
    } catch (error) {
      toast.error("Error linking program"); 
    }
  };

  const renderChildInitiativeTable = () => {
    return (
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Program</th>
            <th>Select</th>
          </tr>
        </thead>
        <tbody>
        {linkProgramData && linkProgramData.length > 0 ? (
          linkProgramData.map((row, index) => (
            <tr key={row.programID}>
              <td>{row.programName}</td>
              <td>
                <Checkbox
                  checked={selectedProgramID === row.programID}
                  onChange={() => setSelectedProgramID(row.programID)}
                />
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={8} style={{ textAlign: "center" }}>
              There are no items to show in this view.
            </td>
          </tr>
        )}

        </tbody>
      </Table>
    )
  };

  return (
    <div>
      {/* Drawer */}
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        sx={{
          "& .MuiDrawer-paper": {
            width: "60vw", // Set the width of the drawer paper
            boxSizing: "border-box" // Ensure padding is included in width calculation
          }
        }}
      >
        <Box p={3} width="100%">
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">Link To Program</Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          {/* Divider */}
          {/* <Divider sx={{ margin: "16px 0" }} /> */}

          {/* Save Button */}
          <Box display="flex" justifyContent="flex-end" mt={2}>
            {canAdd && canEdit && (
              <PrimaryButton
                text="Save"
                onClick={handleProgramModalOpen}
              />
            )}
          </Box>

          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px", marginTop: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="small">Program</Typography>
              <Typography variant="small">Link to Initiative: <strong>{InitiativeTitle}</strong></Typography>
            </div>
          </Box>

          {/* Link To Program List View section start here */}
          <div className="mt-3">{renderChildInitiativeTable()}</div>
          {/* Link To Program List View section end here */}
        </Box>

        <Dialog
          hidden={!showConfirmModal}
          onDismiss={() => setShowConfirmModal(false)}
          dialogContentProps={{
            type: DialogType.normal,
            title: "Confirm Save",
            subText:
              `This action will link selected program to '${InitiativeTitle}'. Press OK to continue.`,
          }}
        >
          <DialogFooter>
            <PrimaryButton onClick={handleLinkProgramSave} text="Ok" />
            <PrimaryButton onClick={() => setShowConfirmModal(false)} text="Cancel" />
          </DialogFooter>
        </Dialog>
      </Drawer>
    </div>
  );
};

export default LinkToProgramDrawer;
