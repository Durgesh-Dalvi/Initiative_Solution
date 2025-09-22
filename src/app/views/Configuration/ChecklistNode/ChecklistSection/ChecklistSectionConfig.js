export default {
  // title: 'Business Impact',
  api: {
    list: '/api/ChecklistMasters/GetChecklistSection',
    add: '/api/ChecklistMasters/PostChecklistSection',    // POST method for adding
    edit: '/api/ChecklistMasters/UpdateChecklistSection' ,  //  PUT method for editing
    delete: '/api/ChecklistMasters/DeleteChecklistSection',
    // history: '/api/InitiativeMaster/GetAuditTypeDefinitionHistory',
  },
  tableColumns: [       
    { field: 'description',
      label: 'Description',
      textWrap: true,
      width: '40%',
     },         // Project Size Units field now binds to 'projectSizeUnit' parameter  
    { field: 'categoryCode', label: 'Section Code' ,
      textWrap: true,
      width: '30%',
    },    
    { field: 'orderNo', label: 'Order Number',
      textWrap: true,
      width: '20%',
     },     
    { field: 'action', label: 'Action', isAction: true,
      width: '10%',
     },
  ],  
};  