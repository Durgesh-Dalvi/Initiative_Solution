export default {
  // title: 'Business Impact',
  api: {
    list: '/api/Country/GetCountry',
    add: '/api/Country/PostCountry',    // POST method for adding
    edit: '/api/Country/UpdateCountry' ,  //  PUT method for editing
    delete: '/api/Country/DeleteCountry',
    // history: '/api/InitiativeMaster/GetCountryHistory',
  },
  tableColumns: [       
    { field: 'countryName', label: 'Country',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '80%', // Set column width
    },         
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  