export default {
  // title: 'Business Impact',
  api: {
    list: '/api/InitiativeMaster/GetCostCategory',
    add: '/api/InitiativeMaster/PostCostCategory',    // POST method for adding
    edit: '/api/InitiativeMaster/PutCostCategory' ,  //  PUT method for editing
    delete: '/api/InitiativeMaster/DeleteCostCategory',
    // history: '/api/InitiativeMaster/GetCostCategoryHistory',
  },
  tableColumns: [       
    { field: 'costCategory', label: 'Cost Category',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  