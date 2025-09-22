export default {
  // title: 'Business Impact',
  api: {
    list: '/api/OrganizationMasters/GetDeliveryTeam',
    add: '/api/OrganizationMasters/PostDeliveryTeam',    // POST method for adding
    edit: '/api/OrganizationMasters/UpdateDeliveryTeam' ,  //  PUT method for editing
    delete: '/api/OrganizationMasters/DeleteDeliveryTeam',
    // history: '/api/InitiativeMaster/GetAuditTypeDefinitionHistory',
  },
  tableColumns: [      
    { field: 'groupName', label: 'Delivery Team' },     
    { field: 'groupCode', label: 'Delivery Team Code' },         // Project Size Units field now binds to 'projectSizeUnit' parameter     // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'action', label: 'Action', isAction: true },
  ],  
};  