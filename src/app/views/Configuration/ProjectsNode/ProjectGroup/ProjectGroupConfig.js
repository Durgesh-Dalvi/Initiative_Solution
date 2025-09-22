export default {
  // title: 'Business Feasibility',
  api: {
    list: '/api/ProjectDetails/GetProjectGroup',
    add: '/api/ProjectDetails/SaveProjectGroup',    // POST method for adding
    edit: '/api/ProjectDetails/UpdateProjectGroup' ,  //  PUT method for editing
    delete: '/api/ProjectDetails/DelProjectGroup',
  },
  tableColumns: [    
    { field: 'projectGroupCode', label: 'Project Group Code',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
      },    
    { field: 'projectGroupName', label: 'Project Group',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },      
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};