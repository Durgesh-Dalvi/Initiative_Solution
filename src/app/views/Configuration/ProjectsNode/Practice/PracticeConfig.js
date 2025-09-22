export default {
  // title: 'Business Impact',
  api: {
    list: '/api/ProjectDetails/GetPractice',
    add: '/api/ProjectDetails/CreatePractice',    // POST method for adding
    edit: '/api/ProjectDetails/UpdatePractice' ,  //  PUT method for editing
    delete: '/api/ProjectDetails/DeletePractice',
    // history: '/api/InitiativeMaster/GetPracticeHistory',
  },
  tableColumns: [       
    { field: 'practice', label: 'Practice',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '90%', // Set column width
    },
    // { field: 'projectTypeID', label: 'Project Type ID',
    //   textWrap: true, // Enable text wrapping (default behavior)
    //   width: '30%', // Set column width
    // },
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  