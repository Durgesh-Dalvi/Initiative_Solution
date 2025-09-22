const yesNo = (v) => v === true ? 'Yes' : v === false ? 'No' : 'No';

export default {
  api: {
    list: '/api/InitiativeMaster/GetInitiativeAccess',
    add: '/api/InitiativeMaster/PostInitiativeAccess',
    edit: '/api/InitiativeMaster/PutInitiativeAccess',
    roles: '/api/InitiativeDetail/GetDropDownDetails', // FieldName=role
  },
  tableColumns: [
    { field: 'roleDescription', label: 'Role' },

    { field: 'isDemandStageApprover', label: 'Initiative Approver', render: yesNo },
    { field: 'allowConvertDemand',     label: 'Allow To Convert Initiative', render: yesNo },
    { field: 'isInitiativeAccessible', label: 'Initiative Accessible', render: yesNo },
    { field: 'pmo',                    label: 'PMO', render: yesNo },
    { field: 'isChecklistMaker',       label: 'Is Checklist Maker', render: yesNo },
    { field: 'isSubmitAccessible',     label: 'Warehouse Submit Accessible', render: yesNo },
    { field: 'isAllowedToFreezeProgram', label: 'Allowed To Freeze/Unfreeze Program', render: yesNo },
    { field: 'isDeptRatingAccessible', label: 'Is Department Rating Accessible', render: yesNo },
    { field: 'isManComPriorityAccessible', label: 'Is Man-Com Priority Accessible', render: yesNo },
    { field: 'manageWorkflow',         label: 'Manage Workflow', render: yesNo },

    { field: 'action', label: 'Action', isAction: true },
  ],
};
