export default {
  // title: 'Business Impact',
  api: {
    list: '/api/InitiativeMaster/GetVendors',
    add: '/api/InitiativeMaster/PostVendor',    // POST method for adding
    edit: '/api/InitiativeMaster/PutVendor',  //  PUT method for editing
    delete: '/api/InitiativeMaster/DeleteVendor',
    // history: '/api/InitiativeMaster/GetCountryHistory',
  },
  tableColumns: [       
    {
      field: 'vendorNameAbbr', label: 'Abbreviated Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter

    {
      field: 'nameOfFirm', label: 'Name',
      textWrap: true,
      width: '30%',
    },
    {
      field: 'yearOfEstablishment', label: 'Year of Establishment',
      textWrap: true,
      render: (value) => {
        if (!value) return "N/A";
        try {
          // Handle different date formats
          let dateValue = value;
          
          // If it's already a Date object, use it directly
          if (value instanceof Date) {
            dateValue = value;
          } else if (typeof value === 'string') {
            // Handle ISO date string like "2025-05-19T14:38:22.593"
            if (value.includes('T')) {
              // Extract only the date part before 'T'
              dateValue = value.split('T')[0];
            }
            // Create Date object from string
            dateValue = new Date(dateValue);
          } else {
            return "N/A";
          }
          
          // Check if the date is valid
          if (!(dateValue instanceof Date) || isNaN(dateValue.getTime())) {
            return "N/A";
          }
          
          const day = String(dateValue.getDate()).padStart(2, '0');
          const month = String(dateValue.getMonth() + 1).padStart(2, '0');
          const year = dateValue.getFullYear();
          
          return `${day}/${month}/${year}`;
        } catch (error) {
          console.error('Date formatting error:', error);
          return "N/A";
        }
      },
      width: '30%',
    },
    {
      field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  