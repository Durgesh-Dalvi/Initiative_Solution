export default {
  // title: 'Business Impact',
  api: {
    list: '/api/ChecklistMasters/GetChecklistItemsBySection',
    add: '/api/ChecklistMasters/PostChecklistItem',    // POST method for adding
    edit: '/api/ChecklistMasters/UpdateChecklistItem' ,  //  PUT method for editing
    delete: '/api/ChecklistMasters/DeleteChecklistItem',
    percentageApproval: '/api/InitiativeDetail/GetDropDownDetails' 
  },
  tableColumns: [       
    { field: 'section', label: 'Section',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter  
    { field: 'checklistItemCode', label: 'Checklist Item Code',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    },    
    { field: 'checklistItem', label: 'Checklist Item',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    },     
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],  
};  