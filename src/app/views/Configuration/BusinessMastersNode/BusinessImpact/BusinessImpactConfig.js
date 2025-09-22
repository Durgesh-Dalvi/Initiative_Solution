export default {
  // title: 'Business Impact',
  api: {
    list: '/api/BuisnessDetails/GetBuisnessImpact',
    add: '/api/BuisnessDetails/PostBuisnessImpact',    // POST method for adding
    edit: '/api/BuisnessDetails/PutBuisnessImpact' ,  //  PUT method for editing
    delete: '/api/BuisnessDetails/DeleteBuisnessImpact',
  },
  tableColumns: [
    { 
      field: 'description', 
      label: 'Business Impact',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    },
    { 
      field: 'businessImpact', 
      label: 'Description',
      textWrap: true, // Enable text wrapping for long descriptions
      width: '60%', // Set column width
    },
    { 
      field: 'action', 
      label: 'Action', 
      isAction: true,
      textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};