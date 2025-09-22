export default {
  // title: 'Project Status',
  api: {
    list: '/api/ProjectDetails/GetProjectStatus',
    add: '/api/ProjectDetails/SaveProjectStatus',    // POST method for adding
    edit: '/api/ProjectDetails/UpdateProjectStatus' ,  //  PUT method for editing
    delete: '/api/ProjectDetails/DelProjectStatus',
  },  
  tableColumns: [       
    { field: 'projectStatusOrder', label: 'Project Status Display Order',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },
    { field: 'projectStatus', label: 'Project Status',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },
    // { field: 'mapToReadyForClosure', label: 'Ready For Closure' },
    // { field: 'mapToProjectInitiated', label: 'Project Initiated' },
    // { field: 'mapToProjectOnHold', label: 'Project On Hold' },
    // { field: 'mapToReopen', label: 'Reopen' },
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  