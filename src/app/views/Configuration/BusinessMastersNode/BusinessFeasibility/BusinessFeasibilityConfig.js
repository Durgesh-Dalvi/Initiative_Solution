export default {
  // title: 'Business Feasibility',
  api: {
    list: '/api/BuisnessDetails/GetBusinessFeasibility',
    add: '/api/BuisnessDetails/PostBusinessFeasibility',    // POST method for adding
    edit: '/api/BuisnessDetails/PutBusinessFeasibility' ,  //  PUT method for editing
    delete: '/api/BuisnessDetails/DeleteBusinessFeasibility'
  },
  tableColumns: [
    { 
      field: 'description', 
      label: 'Business Feasibility' ,
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    },
    { 
      field: 'businessFeasibility', 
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