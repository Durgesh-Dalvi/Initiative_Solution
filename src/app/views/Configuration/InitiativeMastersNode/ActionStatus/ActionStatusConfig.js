export default {
  // title: 'Business Impact',
  api: {
    list: '/api/InitiativeMaster/GetActionStatusList',
    add: '/api/InitiativeMaster/PostActionStatus',    // POST method for adding
    edit: '/api/InitiativeMaster/PutActionStatus' ,  //  PUT method for editing
    delete: '/api/InitiativeMaster/DeleteActionStatus',
    // history: '/api/InitiativeMaster/GetPriorityHistory',
  },
  tableColumns: [       
    { field: 'orderNo', label: 'Order Number',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },     
    { field: 'status', label: 'Status',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  