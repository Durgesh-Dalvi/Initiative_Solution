import React, { useState, useEffect } from 'react';
import { Drawer, Tabs, Tab, Box } from '@mui/material';

const DocumentsCategoryDrawerForm = ({
  open,
  onClose,
  title = 'Details',
  detailsContent,
  checklistMakerContent,
  historyContent,
  width = "60vw",
  isEditMode = false, // New prop to determine if we're in edit mode
  SubCategoryPermission
}) => {
  const [activeTab, setActiveTab] = useState(0); // 0 for Details, 1 for Documents Category, 2 for History

  // Added by Gauri for Role Access on 02 Sep 2025
  const hasAssSubCategoryPermission = SubCategoryPermission?.a || SubCategoryPermission?.e || SubCategoryPermission?.d || SubCategoryPermission?.v;

  useEffect(() => {
    if (!historyContent && !checklistMakerContent) setActiveTab(0);
  }, [historyContent, checklistMakerContent]);

  useEffect(() => {
    if (!open) setActiveTab(0);
  }, [open]);

  // Determine which tabs to show
  const showDocumentsCategoryTab = isEditMode && checklistMakerContent;
  const showHistoryTab = historyContent;

  // Handle tab change with proper indexing
  const handleTabChange = (e, newVal) => {
    // If we're not in edit mode, skip the Documents Category tab
    if (!isEditMode && newVal === 1) {
      setActiveTab(2); // Skip to History tab
    } else {
      setActiveTab(newVal);
    }
  };

  // Default index values
  const detailsTabIndex = 0;
  const checklistTabIndex = hasAssSubCategoryPermission ? 1 : null;
  const historyTabIndex = hasAssSubCategoryPermission ? 2 : 1;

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
          <Tab label="Details" sx={{ textTransform: 'none' }}/>
          {showDocumentsCategoryTab && hasAssSubCategoryPermission && <Tab label="Sub Category" sx={{ textTransform: 'none' }}/>}
          {showHistoryTab && <Tab label="History" sx={{ textTransform: 'none' }}/>}
        </Tabs>
        <Box mt={2}>
          {/* {activeTab === 0 && detailsContent}
          {showDocumentsCategoryTab && hasAssSubCategoryPermission && activeTab === 1 && checklistMakerContent}
          {showHistoryTab && activeTab === 2 && historyContent} */}
          {activeTab === detailsTabIndex && detailsContent}
          {hasAssSubCategoryPermission && activeTab === checklistTabIndex && checklistMakerContent}
          {showHistoryTab && activeTab === historyTabIndex && historyContent}
        </Box>
      </Box>
    </Drawer>
  );
};

export default DocumentsCategoryDrawerForm;
