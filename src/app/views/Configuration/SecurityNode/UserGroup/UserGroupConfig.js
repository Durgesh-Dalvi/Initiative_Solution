export default {
  // title: 'Business Impact',
  api: {
    list: '/api/SecurityMasters/GetUserGroupAccess',
    add: '/api/SecurityMasters/PostUserGroupAccess',    // POST method for adding
    edit: '/api/SecurityMasters/PutUserGroupAccess' ,  //  PUT method for editing
    delete: '/api/SecurityMasters/DeleteUserGroupAccess',
    // history: '/api/SecurityMasters/GetUserGroupAccessHistory',
  },
  tableColumns: [      
    { field: 'roleID', label: 'Group ID',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '70%', // Set column width
    },   
    { field: 'roleDescription', label: 'User Group',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '70%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  