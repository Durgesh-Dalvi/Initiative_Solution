export default {
  api: {
    list: '/api/InitiativeMaster/GetRequestTypes',
    add: '/api/InitiativeMaster/PostRequestType',    // POST method for adding
    edit: '/api/InitiativeMaster/PutRequestType',   // PUT method for editing
    delete: '/api/InitiativeMaster/DeleteRequestType',  // DELETE method for deleting
 },
  tableColumns: [       
    { field: 'requestType', label: 'Initiative Category',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },
    { 
      field: 'isActive', 
      label: 'Active',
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
