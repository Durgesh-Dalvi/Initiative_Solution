export default {
  // title: 'RiskCategories',
  api: {
    list: '/api/RiskMaster/GetRiskCategory',
    add: '/api/RiskMaster/PostBuisnessImpact',
    edit: '/api/RiskMaster/PutBuisnessImpact',
    delete: '/api/RiskMaster/DeleteRiskCategory',
    // history: '/api/RiskMaster/GetCatHistory',
    // add, edit, delete endpoints can be added here later
  },
  tableColumns: [
    { field: 'riskCategory', label: 'Risk Category',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};
