export default {
  api: {
    list: '/api/Program/GetProjectHealthApproval',
    add: '/api/Program/GetProjectHealthDetail',    // POST method for adding
    edit: '/api/InitiativeMaster/PutRequestType',   // PUT method for editing
},
  tableColumns: [       
    { field: 'fromDate', label: 'From Date',
      textWrap: true,
      width: '30%',
    },
    { field: 'toDate', label: 'To Date',
      textWrap: true,
      width: '30%',
    },
    { field: 'status', label: 'Status',
      textWrap: true,
      width: '30%',
    },
    { field: 'action', label: 'Action', isAction: true, textWrap: false,
      width: '10%',
    },
  ],
};
