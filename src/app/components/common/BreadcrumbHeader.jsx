import React from 'react';
import { Label } from '@fluentui/react';
import { Box } from '@mui/material';
import ArrowBackIosNewOutlinedIcon from '@mui/icons-material/ArrowBackIosNewOutlined';
import ArrowForwardIosOutlinedIcon from '@mui/icons-material/ArrowForwardIosOutlined';

const BreadcrumbHeader = ({
  breadcrumbs = [],
  showBackArrow = true,
  className = '',
  style = {},
  children
}) => {
  return (
    <div className="d-flex justify-content-between align-items-center my-3">
      <Label className={`font-weight-semibold ${className}`} style={style}>
        {showBackArrow && <ArrowBackIosNewOutlinedIcon className="leftArrowNOI" />}

        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={index}>
            <span className={crumb.isSelected ? 'selectedCaption' : 'subCaption'}>
              {crumb.text}
            </span>
            {index < breadcrumbs.length - 1 && (
              <ArrowForwardIosOutlinedIcon className="nestedArrow" />
            )}
          </React.Fragment>
        ))}
      </Label>

      {children && (
        <Box display="flex" justifyContent="flex-end" gap={1}>
          {children}
        </Box>
      )}
    </div>
  );
};

export default BreadcrumbHeader;