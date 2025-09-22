export default {
  // title: 'Resource Approach',
  api: {
    list: '/api/InitiativeMaster/GetResourceApproach',
    add: '/api/InitiativeMaster/PostResourceApproach',    // POST method for adding
    edit: '/api/InitiativeMaster/PutResourceApproach' ,  //  PUT method for editing
    delete: '/api/InitiativeMaster/DeleteResourceApproach',
  },
  tableColumns: [
    { field: 'resourceApproach', label: 'Resource Approach',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },
    { field: 'isActive', label: 'Active',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '10%', // Set column width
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