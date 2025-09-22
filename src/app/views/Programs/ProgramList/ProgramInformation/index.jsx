import React, { useEffect, useState } from "react";
import { Pivot, PivotItem } from "@fluentui/react";
import "bootstrap/dist/css/bootstrap.min.css";
import "../../../../style_custom.css";
import ProgramInfoTab from "./ProgramInfoTab";
import InitiativesTab from "./InitiativesTab";
import AssociatedProjectTab from "./AssociatedProjectTab";
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Chip
} from "@mui/material";

const ProgramInformation = ({
  initiativesID,
  editMode,
  setEditMode,
  addMode,
  setAddMode,
  searchFilters,
}) => {
  const [programData, setProgramData] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    setProgramData([]);
  }, []);

  const handleBack = () => {
    if (typeof setEditMode === "function") setEditMode(false);
    if (typeof setAddMode === "function") setAddMode(false);
  };

  const TabPanel = ({ children, value, index, ...other }) => (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };


  return (
    <div id="initiative-management" className="container">
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        sx={{
          '& .MuiTab-root': {
            textTransform: 'none',
            fontWeight: 500,
            fontSize: '14px',
            minWidth: 'auto',
            px: 3
          },
          '& .Mui-selected': {
            color: '#1976d2 !important'
          }
        }}
      >
        <Tab label="Program Information" />
        {!addMode && (
          <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>Initiatives</Box>} />
        )}
        {!addMode && (
          <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>Associated projects</Box>} />
        )}
      </Tabs>

      <TabPanel value={activeTab} index={0}>
        <ProgramInfoTab searchFilters={searchFilters} onBack={handleBack} programId={initiativesID} />
      </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <InitiativesTab programId={initiativesID} onBack={handleBack} />
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          <AssociatedProjectTab programId={initiativesID} onBack={handleBack} />
        </TabPanel>
    </div>
  );
};

export default ProgramInformation;
