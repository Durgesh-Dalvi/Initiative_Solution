export default {
    // title: 'Business Strategy',
    api: {
      list: '/api/BuisnessDetails/GetStrategy',
      add: '/api/BuisnessDetails/SaveStratagy',
      edit: '/api/BuisnessDetails/UpdateStratagy',
      delete: '/api/BuisnessDetails/DelStratagy',
      // add, edit, delete endpoints can be added here later
    },
    tableColumns: [
      { 
        field: 'details', 
        label: 'Business Strategy',
        textWrap: true, // Enable text wrapping (default behavior)
        width: '30%', // Set column width
      },
      { 
        field: 'description', 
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
  