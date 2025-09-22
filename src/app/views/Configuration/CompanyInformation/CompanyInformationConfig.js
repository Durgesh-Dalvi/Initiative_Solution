const config = {
  api: {
    getCompanyInfo: "/api/CompanyInformation/GetCompanyInfo",
    getCompanyInfoFile: "/api/CompanyInformation/GetCompanyInfoFile",
    updateCompanyInfo: "/api/CompanyInformation/UpdateCompanyInfo",
    updateCompanyInfoAttachment: "/api/CompanyInformation/UpdCompanyInfoAttachment"
  },
  tableColumns: [
    {
      field: "srno",
      label: "Sr No",
      width: "10%"
    },
    {
      field: "fileName",
      label: "File Name",
      width: "20%"
    },
    {
      field: "fileSize",
      label: "File Size (KB)",
      width: "15%"
    },
    {
      field: "attachedBy",
      label: "Attached By",
      width: "15%"
    },
    {
      field: "attachedDate",
      label: "Attached Date",
      width: "15%"
    },
    {
      field: "description",
      label: "Description",
      width: "25%"
    }
  ]
};

export default config;
