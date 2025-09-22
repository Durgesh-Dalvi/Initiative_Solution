import React, { useState, useEffect } from 'react';
import { Drawer, Tabs, Tab, Box } from '@mui/material';

const ChecklistMakerDrawerForm = ({
  open,
  onClose,
  title = 'Details',
  detailsContent,
  checklistMakerContent,
  historyContent,
  width = 600,
  isEditMode = false, // New prop to determine if we're in edit mode
  ChecklistMakerPermission // Added by Madhuri.K for Role Access on 02 Sep 2025
}) => {
  const [activeTab, setActiveTab] = useState(0); // 0 for Details, 1 for Checklist Maker, 2 for History

  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const hasChecklistMakerPermission = ChecklistMakerPermission?.a || ChecklistMakerPermission?.e || ChecklistMakerPermission?.d || ChecklistMakerPermission?.v;

  useEffect(() => {
    if (!historyContent && !checklistMakerContent) setActiveTab(0);
  }, [historyContent, checklistMakerContent]);

  useEffect(() => {
    if (!open) setActiveTab(0);
  }, [open]);

  // Determine which tabs to show
  const showChecklistMakerTab = isEditMode && checklistMakerContent && hasChecklistMakerPermission;
  const showHistoryTab = historyContent;

  // Handle tab change with proper indexing
  const handleTabChange = (e, newVal) => {
    // If we're not in edit mode or don't have permission, skip the Checklist Maker tab
    if ((!isEditMode || !hasChecklistMakerPermission) && newVal === 1) {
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
          <Tab label="Details" sx={{ textTransform: 'none' }}/>
          {showChecklistMakerTab && <Tab label="Checklist Maker" sx={{ textTransform: 'none' }}/>}
          {showHistoryTab && <Tab label="History" sx={{ textTransform: 'none' }}/>}
        </Tabs>
        <Box mt={2}>
          {activeTab === 0 && detailsContent}
          {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
          {activeTab === 1 && hasChecklistMakerPermission && checklistMakerContent}
          {/* Commented and Added by Madhuri.K to show tab issue for History on 02 Sep 2025 */}
          {/* {activeTab === 2 && historyContent} */}
          {activeTab === (hasChecklistMakerPermission ? 2 : 1) && historyContent}
        </Box>
      </Box>
    </Drawer>
  );
};

export default ChecklistMakerDrawerForm;
