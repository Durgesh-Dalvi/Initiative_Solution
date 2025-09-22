// export default {
//   // title: 'Business Impact',
//   api: {
//     list: '/api/InitiativeMaster/GetRequestStages',
//     add: '/api/InitiativeMaster/PostRequestStage',    // POST method for adding
//     edit: '/api/InitiativeMaster/PostRequestStage' ,  //  PUT method for editing
//   },
//   tableColumns: [       
//     { field: 'orderNumber', label: 'Order Number' },         // Project Size Units field now binds to 'projectSizeUnit' parameter
//     { field: 'requestStage', label: 'Initiative Stage' },         // Project Size Units field now binds to 'projectSizeUnit' parameter
//     { 
//       field: 'isActive', 
//       label: 'Active',
//       render: (value) => value === true ? 'Yes' : 'No'
//     }, 
//     { field: 'action', label: 'Action', isAction: true },
//   ],
// };  
export default {
  api: {
    list: '/api/InitiativeMaster/GetRequestStages',
    add: '/api/InitiativeMaster/PostRequestStage',    // POST method for adding
    edit: '/api/InitiativeMaster/PutRequestStage',   // PUT method for editing
    percentageApproval: '/api/InitiativeDetail/GetDropDownDetails' // API for Percentage Approval dropdown
  },
  tableColumns: [       
    { field: 'orderNumber', label: 'Order Number',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },
    { field: 'requestStage', label: 'Initiative Stage',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },
    { 
      field: 'isActive', 
      label: 'Active',
      // render: (value) => value === true ? 'Yes' : 'No'
      render: (value) => {
        // Handle both boolean and string values
        if (typeof value === 'boolean') {
          return value ? 'Yes' : 'No';
        }
        if (typeof value === 'string') {
          return value === 'Yes' ? 'Yes' : 'No';
        }
        return 'No'; // Default fallback
      }
    }, 
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};
