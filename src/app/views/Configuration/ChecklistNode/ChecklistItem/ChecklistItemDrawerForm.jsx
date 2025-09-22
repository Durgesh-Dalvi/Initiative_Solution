import React, { useState, useEffect } from 'react';
import { Drawer, Tabs, Tab, Box } from '@mui/material';

const ChecklistItemDrawerForm = ({
  open,
  onClose,
  title = 'Checklist Item Details',
  detailsContent,
  answerSetPreviewContent,
  historyContent,
  width = 700,
  AnsSetPermission    // Added by Gauri for Role Access on 08 Sep 2025
}) => {
  const [activeTab, setActiveTab] = useState(0); // 0 Details, 1 Answer Set Preview, 2 History

  // Added by Gauri for Role Access on 08 Sep 2025
  const hasAnsSetPermission = AnsSetPermission?.a || AnsSetPermission?.e || AnsSetPermission?.d || AnsSetPermission?.v;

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
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab label="Details" sx={{ textTransform: 'none' }} />
          {answerSetPreviewContent && hasAnsSetPermission && <Tab label="Answer Set Preview" sx={{ textTransform: 'none' }} />}
          {historyContent && <Tab label="History" sx={{ textTransform: 'none' }} />}
        </Tabs>
        <Box mt={2}>
          {activeTab === 0 && detailsContent}
          {/* Added by Gauri for Role Access on 08 Sep 2025 */}
          {activeTab === 1 && hasAnsSetPermission && answerSetPreviewContent}
          {/* Commented and Added by Gauri to show tab issue for History on 08 Sep 2025 */}
          {/* {activeTab === 2 && historyContent} */}
          {activeTab === (hasAnsSetPermission ? 2 : 1) && historyContent}
        </Box>
      </Box>
    </Drawer>
  );
};

export default ChecklistItemDrawerForm;
