import React from 'react';
import { Box, LinearProgress, Typography, Stack } from '@mui/material';
import { styled } from '@mui/system';

const StyledProgressBar = styled(LinearProgress)(({ theme }) => ({
  height: 14,
  borderRadius: 10,
  backgroundColor: '#c4c4c4',
  '& .MuiLinearProgress-bar': {
    borderRadius: 10,
  },
}));

const ProgressBar = ({ value }) => {
  // Use absolute value for progress bar display, but keep original value for percentage text
  const progressValue = Math.abs(value);
  const displayValue = Math.min(progressValue, 100); // Cap at 100% for display
  
  // Determine color based on original value
  let barColor;
  if (value < 0) {
    barColor = '#dc3545'; // Red for negative values
  } else if (value >= 1) {
    barColor = '#28a745'; // Green for values >= 50
  }
  
  return (
    <Stack direction="column" alignItems="center" spacing={0.5} sx={{ width: '100%' }}>
      <Box sx={{ width: '100%', height: '1em', position: 'relative', textAlign: 'center' }}>
        <StyledProgressBar 
          variant="determinate" 
          value={displayValue}
          sx={{
            '& .MuiLinearProgress-bar': {
              backgroundColor: barColor,
            },
          }}
        />
        <Typography
          variant="body2"
          sx={{
            color: '#fff',
            position: 'absolute',
            left: '3.7rem',
            top: 0,
            transform: 'translateX(-50%)',
            fontWeight: 'bold',
            fontSize: '0.8em',
          }}
        >
          {(value ?? 0).toFixed(2)}%
        </Typography>
      </Box>
    </Stack>
  );
};

export default ProgressBar;