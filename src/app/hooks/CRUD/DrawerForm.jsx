import React, { useState, useEffect } from 'react';
import { Drawer, Tabs, Tab, Box } from '@mui/material';

const DrawerForm = ({
  open,
  onClose,
  title = 'Details',
  detailsContent,
  historyContent,
  width = 700, // Consistent width for all drawers
}) => {
  const [activeTab, setActiveTab] = useState(0); // 0 for Details, 1 for History

  useEffect(() => {
    if (!historyContent) setActiveTab(0);
  }, [historyContent]);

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
          {historyContent && <Tab label="History" sx={{ textTransform: 'none' }}/>}
        </Tabs>
        <Box mt={2}>
          {activeTab === 0 && detailsContent}
          {activeTab === 1 && historyContent}
        </Box>
      </Box>
    </Drawer>
  );
};

export default DrawerForm;
