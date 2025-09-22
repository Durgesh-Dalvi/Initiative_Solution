const config = {
  api: {
    getCompanyInformationSetting: "/api/CorporateSettings/GetCompanyInformationSetting",
    updCorporateSettings: "/api/CorporateSettings/UpdCorporateSettings",
    getCodeTemplates: "/api/CorporateSettings/GetCodeTemplates",
    getCodeTemplatesWithCompany: "/api/CorporateSettings/GetCodeTemplatesWithCompany",
    updCodeTemplates: "/api/CorporateSettings/UpdCodeTemplates"
  },
  tableColumns: [
    {
      field: "srno",
      label: "Sr No",
      width: "10%"
    },
    {
      field: "moduleName",
      label: "Module Name",
      width: "25%"
    },
    {
      field: "codeTemplate",
      label: "Code Template",
      width: "50%"
    },
    {
      field: "action",
      label: "Action",
      width: "15%",
      isAction: true
    }
  ]
};

export default config;
