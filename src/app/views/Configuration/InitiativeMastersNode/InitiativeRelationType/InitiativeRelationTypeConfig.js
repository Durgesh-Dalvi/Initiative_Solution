export default {
  // title: 'Business Impact',
  api: {
    list: '/api/InitiativeMaster/GetInitiativeRelationTypes',
    add: '/api/InitiativeMaster/PostInitiativeRelationType',    // POST method for adding
    edit: '/api/InitiativeMaster/PutInitiativeRelationType' ,  //  PUT method for editing
    delete: '/api/InitiativeMaster/DeleteInitiativeRelationType',
    // history: '/api/InitiativeMaster/GetAuditTypeDefinitionHistory',
  },
  tableColumns: [       
    { field: 'linkingType', label: 'Relation Type',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  