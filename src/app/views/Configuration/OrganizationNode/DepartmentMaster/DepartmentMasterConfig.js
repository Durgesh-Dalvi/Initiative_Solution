export default {
  // title: 'Business Impact',
  api: {
    list: '/api/OrganizationMasters/GetDepartment',
    add: '/api/OrganizationMasters/PostDepartment',    // POST method for adding
    edit: '/api/OrganizationMasters/UpdateDepartment' ,  //  PUT method for editing
    delete: '/api/OrganizationMasters/DeleteDepartment',
    // history: '/api/InitiativeMaster/GetAuditTypeDefinitionHistory',
  },
  tableColumns: [       
    { field: 'departmentCode', label: 'Short Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'department', label: 'Department',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],  
};  