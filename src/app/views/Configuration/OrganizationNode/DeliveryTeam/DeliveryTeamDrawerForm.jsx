import React, { useState, useEffect } from 'react';
import { Drawer, Tabs, Tab, Box } from '@mui/material';

const DeliveryTeamDrawerForm = ({
  open,
  onClose,
  title = 'Delivery Team Details',
  detailsContent,
  historyContent,
  middleLevelResourcesContent,
  width = 950,
  MidLevelResPermission
}) => {
  const [activeTab, setActiveTab] = useState(0); // 0 for Details, 1 for Middle Level Resources, 2 for History

  const hasMiddleLevelResTabPermission = MidLevelResPermission?.a || MidLevelResPermission?.e || MidLevelResPermission?.d || MidLevelResPermission?.v;

  useEffect(() => {
    if (!historyContent && !middleLevelResourcesContent) setActiveTab(0);
  }, [historyContent, middleLevelResourcesContent]);

  useEffect(() => {
    if (!open) setActiveTab(0);
  }, [open]);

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
          onChange={(e, newVal) => setActiveTab(newVal)}
        >
          <Tab label="Details" sx={{ textTransform: 'none' }}/>
          {middleLevelResourcesContent && hasMiddleLevelResTabPermission && <Tab label="Middle Level Resources" sx={{ textTransform: 'none' }}/>}
          {historyContent && <Tab label="History" sx={{ textTransform: 'none' }}/>}
        </Tabs>
        <Box mt={2}>
          {activeTab === 0 && detailsContent}
          {activeTab === 1 && hasMiddleLevelResTabPermission && middleLevelResourcesContent}
          {/* {activeTab === 2 && historyContent} */}
          {((hasMiddleLevelResTabPermission && activeTab === 2) ||
            (!hasMiddleLevelResTabPermission && activeTab === 1)) && (
              historyContent
            )}
        </Box>
      </Box>
    </Drawer>
  );
};

export default DeliveryTeamDrawerForm;
