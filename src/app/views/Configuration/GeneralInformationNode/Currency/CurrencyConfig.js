export default {
  // title: 'Business Impact',
  api: {
    list: '/api/CurrencyMaster/Get',
    add: '/api/CurrencyMaster/Add',    // POST method for adding
    edit: '/api/CurrencyMaster/Update' ,  //  PUT method for editing
    delete: '/api/CurrencyMaster/Delete',
    // history: '/api/InitiativeMaster/GetCurrencyHistory',
  },
  tableColumns: [       
      { field: 'currencyCode', label: 'Currency Code',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '10%', // Set column width
    },
    { field: 'currencyName', label: 'Currency Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
    },         // Project Size Units field now binds to 'projectSizeUnit' parameter
    { field: 'currencySymbol', label: 'Currency Symbol',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
    },
    { field: 'conversionRate', 
      label: (
        <div style={{ lineHeight: '1.2' }}>
          <div>Conversion Rate</div>
          <div style={{ fontSize: '0.9em', color: '#666' }}>(Value Vs. Base Currency)</div>
        </div>
      ),
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
      render: (value) => value !== null && value !== undefined && value !== '' ? value : 'NA'
    },
    { field: 'majorCurrencyUnit', label: 'Major',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
    },
    { field: 'minorCurrencyUnit', label: 'Minor',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '20%', // Set column width
    },
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],  
};  