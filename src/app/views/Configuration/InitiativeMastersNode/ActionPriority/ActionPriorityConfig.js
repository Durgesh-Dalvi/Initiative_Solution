export default {
  // title: 'Business Impact',
  api: {
    list: '/api/InitiativeMaster/GetActionPriority',
    add: '/api/InitiativeMaster/PostActionPriority',    // POST method for adding
    edit: '/api/InitiativeMaster/PutActionPriority' ,  //  PUT method for editing
    delete: '/api/InitiativeMaster/DeleteActionPriority',
    // history: '/api/InitiativeMaster/GetPriorityHistory',
  },
  tableColumns: [       
    { field: 'priority', label: 'Priority',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  