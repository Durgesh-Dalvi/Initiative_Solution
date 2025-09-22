export default {
  // title: 'Documents Category',
  api: {
    list: '/api/DocumentsCategory/GetDocumentsCategory',
    add: '/api/DocumentsCategory/PostDocumentCategory',    // POST method for adding
    edit: '/api/DocumentsCategory/UpdateDocumentCategory' ,  //  PUT method for editing
    delete: '/api/DocumentsCategory/DeleteDocumentsCategory',
    // history: '/api/InitiativeMaster/GetCountryHistory',
  },
  tableColumns: [       
    { field: 'category', label: 'Category Type',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '40%', // Set column width
    },
    { field: 'directoryName', label: 'Directory Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '40%', // Set column width
    },
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '20%', // Set column width
    },
  ],
};  