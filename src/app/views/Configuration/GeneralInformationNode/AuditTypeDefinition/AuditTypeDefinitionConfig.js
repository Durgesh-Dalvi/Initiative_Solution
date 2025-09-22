export default {
  // title: 'Business Impact',
  api: {
    list: '/api/AuditTypeInfo/GetAuditTypeInfo',
    add: '/api/AuditTypeInfo/PostAuditTypeInfo',    // POST method for adding
    edit: '/api/AuditTypeInfo/UpdateAuditType' ,  //  PUT method for editing
    delete: '/api/AuditTypeInfo/DeleteAuditTypeInfo',
    // history: '/api/InitiativeMaster/GetAuditTypeDefinitionHistory',
  },
  tableColumns: [       
    { field: 'auditType', label: 'Audit Type',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
     },         
    { field: 'description', label: 'Description',
      textWrap: true, // Enable text wrapping for long descriptions
      width: '60%', // Set column width
    },         
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  