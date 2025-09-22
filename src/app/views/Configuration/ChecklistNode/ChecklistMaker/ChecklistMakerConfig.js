export default {
  // title: 'Business Impact',
  api: {
    list: '/api/ChecklistMasters/GetChecklistMaker',
    add: '/api/ChecklistMasters/PostChecklistMakerDetails',    // POST method for adding
    edit: '/api/ChecklistMasters/UpdateChecklistMakerDetails' ,  //  PUT method for editing
    delete: '/api/ChecklistMasters/DeleteChecklistMakerDetails',
    // history: '/api/InitiativeMaster/GetCountryHistory',
  },
  tableColumns: [       
    { field: 'questionnaireName', label: 'Prioritization Checklist',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  