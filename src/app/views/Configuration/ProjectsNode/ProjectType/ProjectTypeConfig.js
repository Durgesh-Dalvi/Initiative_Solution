export default {
  // title: 'Business Feasibility',
  api: {
    list: '/api/ProjectDetails/GetProjectType',
    add: '/api/ProjectDetails/SaveProjectType',    // POST method for adding
    edit: '/api/ProjectDetails/UpdateProjectType' ,  //  PUT method for editing
    delete: '/api/ProjectDetails/DelProjectType',
  },
  tableColumns: [
    { field: 'projectType', label: 'Type Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },        // Business Impact field now binds to 'description' parameter
    { field: 'typeCode', label: 'Type Code',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '45%', // Set column width
    },         // Description field now binds to 'businessImpact' parameter
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};