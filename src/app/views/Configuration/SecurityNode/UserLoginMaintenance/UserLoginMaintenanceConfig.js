export default {
  // title: 'Business Impact',
  api: {
    list: '/api/SecurityMasters/GetUserLoginMaintenance',
    add: '/api/SecurityMasters/PostUserLogin',    // POST method for adding
    edit: '/api/SecurityMasters/UpdateUserLogin' ,  //  PUT method for editing
    delete: '/api/SecurityMasters/DeleteUserLogin',
    // history: '/api/InitiativeMaster/GetAuditTypeDefinitionHistory',
  },
  tableColumns: [       
    { field: 'department', label: 'Department',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
    },  
    { field: 'userName', label: 'User Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
    },  
    { field: 'loginName', label: 'Login Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
    },  
    { field: 'roleDescription', label: 'Role',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
    },  
    { field: 'isActiveLogin', label: 'Is Active',
      textWrap: true, // Enable text wrapping (default behavior)
      render: (value) => value === true ? 'Yes' : 'No',
      width: '20%', // Set column width
    },  
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  