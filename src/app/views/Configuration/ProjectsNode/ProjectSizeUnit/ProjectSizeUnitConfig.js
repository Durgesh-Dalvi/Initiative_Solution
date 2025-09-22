export default {
  // title: 'Business Impact',
  api: {
    list: '/api/ProjectDetails/GetProjectSizeUnit',
    add: '/api/ProjectDetails/SaveProjectSizeUnit',    // POST method for adding
    edit: '/api/ProjectDetails/UpdateProjectSizeUnit' ,  //  PUT method for editing
    delete: '/api/ProjectDetails/DelProjectSizeUnit',
  },
  tableColumns: [       
    { field: 'projectSizeUnit', label: 'Project Size Units',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  