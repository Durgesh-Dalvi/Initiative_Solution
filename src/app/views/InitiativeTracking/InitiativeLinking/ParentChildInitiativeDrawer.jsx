import React, { useEffect, useState } from "react";
import { Box, Checkbox, Drawer, Grid, Tooltip, Typography } from "@mui/material";
import { IconButton, getTheme, mergeStyles } from "@fluentui/react";
import { mergeStyleSets } from "@fluentui/react/lib/Styling";
import CloseIcon from "@mui/icons-material/Close";
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import InitiativeIcon from "../../../../assets/img/initiative-management-icn-change.svg";
import { toast } from "react-toastify";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const ParentChildInitiativeDrawer = ({ open, onClose, initiativesID, InitiativeTitle, iniLinkingData }) => { 
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [linkProgramData, setLinkProgramData] = useState([]);
  const [selectedProgramID, setSelectedProgramID] = useState(null);

  const classNames = mergeStyleSets({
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

  const selectedInitiative = iniLinkingData?.find(
    (item) => item.ideaId === initiativesID
  );

  console.log("Selected Initiative:", selectedInitiative);

  const getIconByPrefix = (prefix, isParent) => {
    const iconClass = isParent === "0" ? classNames.parentIconStyle : classNames.childIconStyle;

    switch (prefix) {
      case 'INIT':
        // return <SettingsOutlinedIcon className={iconClass} />;
        return <img src={InitiativeIcon} alt="" className={iconClass} />;
      case 'PROJ':
        return <ListAltOutlinedIcon className={iconClass} />;
      case 'MILE':
        return <FlagOutlinedIcon className={iconClass} />;
      default:
        return null;
    }
  };

  const getPrefix = (childID = '') => childID.replace(/[0-9]/g, '');
  
  const childTreeData = selectedInitiative?.initiativeLinkingStageEntityChildren || [];
  console.log("childTreeData", childTreeData);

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

  const InitiativeTitleTree = ({ data, level = 0 }) => {
    if (!data) return null;
  
    const isArray = Array.isArray(data);
    const nodes = isArray ? data : [data];
  
    return (
      <div>
        {nodes.map((item) => (
          <div className="tree-node" key={item.ideaId} style={{ marginLeft: level + 25 }}>
            {/* <div>• {item.title}</div> */}
            <div className="m-1">
              <div className="tree-branch-container">
                <div className="tree-branch" />
                <div className="tree-line" />
              </div>
              <div className="childIniTxt d-flex">
                <div className="pe-1">{getIconByPrefix(getPrefix(item.childID), item.parentID)}</div>
                <div>{item.title}</div>
              </div>
            </div>
            {item.initiativeLinkingStageEntityChildren?.length > 0 && (
              <InitiativeTitleTree
              data={item.initiativeLinkingStageEntityChildren}
              level={level + 1}
              />
            )}
          </div>
        ))}
      </div>
    );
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
              <Typography variant="h6">Parent Child Initiatives</Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          <Box sx={{ padding: "10px" }} className="initiative-tree-wrapper">
            <Typography variant="subtitle2">
              Child Initiatives of: <strong>{InitiativeTitle}</strong>
            </Typography>
            {/* <InitiativeTitleTree data={iniLinkingData} /> */}
            <InitiativeTitleTree data={childTreeData} />
          </Box>
        </Box>
      </Drawer>
    </div>
  );
};

export default ParentChildInitiativeDrawer;
