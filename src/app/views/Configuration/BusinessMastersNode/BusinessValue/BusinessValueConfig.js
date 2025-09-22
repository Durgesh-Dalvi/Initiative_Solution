export default {
  // title: 'Business Value',
  api: {
    list: '/api/BuisnessDetails/GetBuisnessValue',
    add: '/api/BuisnessDetails/PostBuisnessValue',    // POST method for adding
    edit: '/api/BuisnessDetails/PutBuisnessValue',   //  PUT method for editing
    delete: '/api/BuisnessDetails/DeleteBuisnessValue',
    // add, edit, delete endpoints can be added here later
  },
  tableColumns: [
    { 
      field: 'description', 
      label: 'Business Value',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    },
    { 
      field: 'businessValue', 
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
