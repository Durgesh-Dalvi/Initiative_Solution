import React, { useState, useEffect } from 'react';
import { Drawer, Tabs, Tab, Box } from '@mui/material';

const VendorDrawerForm = ({
  open,
  onClose,
  title = 'Details',
  detailsContent,
  checklistMakerContent,
  historyContent,
  width = 900,
  isEditMode = false, // New prop to determine if we're in edit mode
  VendorPermission    // Added by Gauri for Role Access on 13 Sep 2025
}) => {
  const [activeTab, setActiveTab] = useState(0); // 0 for Details, 1 for Checklist Maker, 2 for History

  // Added by Gauri for Role Access on 13 Sep 2025
  const hasVendorTabPermission = VendorPermission?.a || VendorPermission?.e || VendorPermission?.d || VendorPermission?.v;

  useEffect(() => {
    if (!historyContent && !checklistMakerContent) setActiveTab(0);
  }, [historyContent, checklistMakerContent]);

  useEffect(() => {
    if (!open) setActiveTab(0);
  }, [open]);

  // Determine which tabs to show
  const showVendorTab = isEditMode && checklistMakerContent;
  const showHistoryTab = historyContent;

  // Handle tab change with proper indexing
  const handleTabChange = (e, newVal) => {
    // If we're not in edit mode, skip the Checklist Maker tab
    if (!isEditMode && newVal === 1) {
      setActiveTab(2); // Skip to History tab
    } else {
      setActiveTab(newVal);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      anchor="right"
      PaperProps={{ style: { width } }}
    >
      <Box p={2}>
        <h3>{title}</h3>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
        >
          <Tab label="Details" sx={{ textTransform: 'none' }} />
          {showVendorTab && hasVendorTabPermission && <Tab label="Vendor Contact" sx={{ textTransform: 'none' }} />}
          {showHistoryTab && <Tab label="History" sx={{ textTransform: 'none' }} />}
        </Tabs>
        <Box mt={2}>
          {activeTab === 0 && detailsContent}
          {/* Added by Gauri for Role Access on 13 Sep 2025 */}
          {activeTab === 1 && hasVendorTabPermission && checklistMakerContent}
          {activeTab === (hasVendorTabPermission ? 2 : 1) && historyContent}
        </Box>
      </Box>
    </Drawer>
  );
};

export default VendorDrawerForm;
