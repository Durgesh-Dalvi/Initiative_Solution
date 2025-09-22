export default {
  // title: 'Business Impact',
  api: {
    list: '/api/SecurityMasters/GetUserUnlockDetails',
    add: '/api/SecurityMasters/PostUserUnlock',
  },
  tableColumns: [       
    { field: 'userName', label: 'User Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    },    
    { field: 'loginName', label: 'Login Name',
      textWrap: true, // Enable text wrapping (default behavior)
      width: '30%', // Set column width
    }, 
    { field: 'isLocked', label: 'Is Locked',
      textWrap: true, // Enable text wrapping (default behavior)
      // render: (value) => value === true ? 'Yes' : 'No',
      render: (value) => {
        // Handle both boolean and string values
        if (typeof value === 'boolean') {
          return value ? 'Yes' : 'No';
        }
        if (typeof value === 'string') {
          return value === 'Yes' ? 'Yes' : 'No';
        }
        return 'No'; // Default fallback
      },
      width: '30%', // Set column width
    },
    { field: 'lastAttempts', label: 'Locked Date',
      textWrap: true, // Enable text wrapping (default behavior)
      render: (value) => {
        if (!value) return "N/A";
        try {
          // Handle ISO date string like "2025-05-19T14:38:22.593"
          let dateValue = value;
          if (typeof value === 'string' && value.includes('T')) {
            // Extract only the date part before 'T'
            dateValue = value.split('T')[0];
          }
          
          const date = new Date(dateValue);
          if (isNaN(date.getTime())) return "N/A";
          
          const day = String(date.getDate()).padStart(2, '0');
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const year = date.getFullYear();
          
          return `${day}/${month}/${year}`;
        } catch (error) {
          return "N/A";
        }
      },
      width: '30%', // Set column width
    },
    { field: 'action', label: 'Action', isAction: true, textWrap: false, // Disable text wrapping for action column
      width: '10%', // Set column width
    },
  ],
};  