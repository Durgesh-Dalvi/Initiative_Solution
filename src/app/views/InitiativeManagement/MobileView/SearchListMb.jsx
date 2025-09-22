import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Typography,
  Paper,
  Stack,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { CalendarMonth, DateRange } from "@mui/icons-material";
import { DefaultButton } from "@fluentui/react";

const MobileSearchComponent = ({ onClose, searchFilters, onSearch, reset }) => {
  const initialState = {
    DemandCode: "",
    FromDate: null,
    ToDate: null,
    lastActionName: "",
    submittedById: "",
    natureOfInitiativeId: "",
    stageId: "",
    vendorId: "",
    priorityId: "",
    initiativeCategoryId: "",
    businessGroupId: "",
    organizationUnitId: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [filteredLocations, setFilteredLocations] = useState(
    searchFilters?.initiativeLocationFilter || []
  );

  // Retrieve saved state on mount
  useEffect(() => {
    const savedState = sessionStorage.getItem("searchFormState");
    if (savedState) {
      setFormValues(JSON.parse(savedState));
    } else if (reset === true) {
      setFormValues(initialState);
    }
  }, []);

  // Update sessionStorage whenever formValues change
  useEffect(() => {
    sessionStorage.setItem("searchFormState", JSON.stringify(formValues));
  }, [formValues]);

  useEffect(() => {
    if (reset === true) {
      setFormValues(initialState);
      sessionStorage.removeItem("searchFormState");
    }
  }, [reset]);

  useEffect(() => {
    if (formValues.businessGroupId) {
      const selectedGroup = searchFilters?.initiativeBusinessGroupFilter.find(
        (group) => group.businessGroupID === formValues.businessGroupId
      );
      setFilteredLocations(
        selectedGroup ? selectedGroup.initiativeLocationFilter : []
      );
    } else {
      setFilteredLocations(searchFilters?.initiativeLocationFilter);
    }
  }, [
    formValues.businessGroupId,
    searchFilters?.initiativeLocationFilter,
    searchFilters?.initiativeBusinessGroupFilter,
  ]);

  const handleInputChange = (field, value) => {
    console.log("InitiativeList/Get", field);
    setFormValues((prevValues) => ({
      ...prevValues,
      [field]: value,
    }));
  };

  const handleDateChange = (value, id) => {
    const dateValue = value ? new Date(value) : null;
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: dateValue,
    }));
  };

  const handleClearSearch = () => {
    setFormValues(initialState);
    setFilteredLocations(searchFilters?.initiativeLocationFilter);
    sessionStorage.removeItem("searchFormState");
    onSearch(initialState);
  };

  const handleSearchClick = () => {
    const filteredFormValues = Object.fromEntries(
      Object.entries(formValues).filter(
        ([key, value]) => value !== "" && value !== null
      )
    );
    console.log("SearchAdvanceForm", filteredFormValues);
    if (onSearch) {
      onSearch(filteredFormValues);
    }
  };

  const formatDateForInput = (dateValue) => {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split('T')[0];
  };

  const formatDateForDisplay = (dateValue) => {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleDateString();
  };

  // Solution 1: Custom Date Input with Mobile Detection
  const MobileFriendlyDateInput = ({ label, value, onChange, id, placeholder }) => {
    const [isMobile, setIsMobile] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);

    useEffect(() => {
      // Detect mobile device
      const checkMobile = () => {
        setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
      };
      checkMobile();
    }, []);

    // For mobile: Use text input with manual date picker trigger
    if (isMobile) {
      return (
        <Box sx={{ position: 'relative' }}>
          <TextField
            fullWidth
            label={label}
            value={value ? formatDateForDisplay(value) : ''}
            placeholder={placeholder || 'Select Date'}
            size="small"
            onClick={() => setShowDatePicker(true)}
            InputProps={{
              readOnly: true,
              endAdornment: (
                <InputAdornment position="end">
                  <CalendarMonth sx={{ color: 'black', cursor: 'pointer' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              cursor: 'pointer',
              '& .MuiInputBase-input': {
                cursor: 'pointer',
              }
            }}
          />
          {/* Hidden date input for mobile */}
          <input
            type="date"
            value={formatDateForInput(value)}
            onChange={(e) => {
              onChange(e.target.value, id);
              setShowDatePicker(false);
            }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              opacity: 0,
              cursor: 'pointer',
              zIndex: showDatePicker ? 10 : -1,
            }}
          />
        </Box>
      );
    }

    // For desktop: Regular date input
    return (
      <TextField
        fullWidth
        label={label}
        type="date"
        value={formatDateForInput(value)}
        onChange={(e) => onChange(e.target.value, id)}
        size="small"
        InputLabelProps={{
          shrink: true,
        }}
        placeholder={placeholder}
      />
    );
  };

  // Solution 2: Always show text input with calendar icon
  const AlwaysTextDateInput = ({ label, value, onChange, id, placeholder }) => {
    const [localValue, setLocalValue] = useState('');

    useEffect(() => {
      setLocalValue(value ? formatDateForDisplay(value) : '');
    }, [value]);

    const handleClick = () => {
      // Create a temporary date input to trigger native picker
      const input = document.createElement('input');
      input.type = 'date';
      input.value = formatDateForInput(value);
      input.style.position = 'absolute';
      input.style.left = '-9999px';
      document.body.appendChild(input);
      
      input.onchange = (e) => {
        onChange(e.target.value, id);
        document.body.removeChild(input);
      };
      
      input.focus();
      input.click();
    };

    return (
      <TextField
        fullWidth
        label={label}
        value={localValue}
        placeholder={placeholder || 'Tap to select date'}
        size="small"
        onClick={handleClick}
        InputProps={{
          readOnly: true,
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={handleClick} size="small">
                <DateRange />
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          cursor: 'pointer',
          '& .MuiInputBase-input': {
            cursor: 'pointer',
          }
        }}
      />
    );
  };

  // Solution 3: Enhanced date input with better mobile support
  const EnhancedDateInput = ({ label, value, onChange, id, placeholder }) => {
    return (
      <Box sx={{ position: 'relative' }}>
        <TextField
          fullWidth
          label={label}
          type="date"
          value={formatDateForInput(value)}
          onChange={(e) => onChange(e.target.value, id)}
          size="small"
          InputLabelProps={{
            shrink: true,
          }}
          InputProps={{
            startAdornment: !value && (
              <InputAdornment position="start">
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {placeholder || 'Select Date'}
                </Typography>
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <CalendarMonth sx={{ 
                  color: 'action.active',
                  fontSize: '1.2rem'
                }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& input[type="date"]': {
              '&::-webkit-calendar-picker-indicator': {
                opacity: 0,
                position: 'absolute',
                left: 0,
                top: 0,
                width: '100%',
                height: '100%',
                cursor: 'pointer',
              },
              '&::-webkit-datetime-edit': {
                color: value ? 'inherit' : 'transparent',
              },
              '&::-webkit-datetime-edit-fields-wrapper': {
                color: value ? 'inherit' : 'transparent',
              },
            }
          }}
        />
      </Box>
    );
  };

  return (
    <Paper
      elevation={3}
      sx={{
        padding: { xs: 3, sm: 4 },
        backgroundColor: "white",
        borderRadius: 2,
        width: "100%",
        maxWidth: "1200px",
        marginBottom: "1em"
      }}
    >
      <Typography
        variant="h5"
        component="h4"
        sx={{
          backgroundColor: "#f2f2f2",
          padding: "0.5em",
          borderRadius: 1,
          fontWeight: 600,
          fontSize: { xs: "1.1rem", sm: "1.25rem" },
          textAlign: "center",
        }}
      >
        Advanced Search
      </Typography>

      <Stack spacing={1}>
        {/* Initiative Code & Date Range */}
        <Grid container spacing={2} sx={{ width: "100%", flexWrap: { xs: "wrap", sm: "nowrap"}, gap: "0.5em" }}>
          <Grid item xs={12} sm={6} md={4} sx={{ pl: "0px !important" }}>
            <TextField
              fullWidth
              label="Initiative Code"
              placeholder="Enter Initiative Code"
              value={formValues.DemandCode}
              onChange={(e) => handleInputChange("DemandCode", e.target.value)}
              size="small"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} sx={{ pl: "0px !important" }}>
            {/* Try different solutions - uncomment the one that works best */}
            
            {/* Solution 1: Mobile Detection */}
            <MobileFriendlyDateInput
              label="Initiative From"
              value={formValues.FromDate}
              onChange={handleDateChange}
              id="FromDate"
              placeholder="Select Start Date"
            />
            
            {/* Solution 2: Always Text Input - Uncomment to try */}
            {/* <AlwaysTextDateInput
              label="Initiative From"
              value={formValues.FromDate}
              onChange={handleDateChange}
              id="FromDate"
              placeholder="Tap to select start date"
            /> */}
            
            {/* Solution 3: Enhanced Date Input - Uncomment to try */}
            {/* <EnhancedDateInput
              label="Initiative From"
              value={formValues.FromDate}
              onChange={handleDateChange}
              id="FromDate"
              placeholder="Select start date"
            /> */}
          </Grid>
          <Grid item xs={12} sm={12} md={4} sx={{ pl: "0px !important" }}>
            <MobileFriendlyDateInput
              label="Initiative To"
              value={formValues.ToDate}
              onChange={handleDateChange}
              id="ToDate"
              placeholder="Select End Date"
            />
          </Grid>
        </Grid>

        {/* Rest of your form fields - keeping them as is */}
        <Grid container spacing={2} sx={{ width: "100%", flexWrap: { xs: "wrap", sm: "nowrap"}, gap: "0.5em" }}>
          <Grid item xs={12} sm={6} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Last Action</InputLabel>
              <Select
                value={formValues.lastActionName}
                label="Last Action"
                onChange={(e) =>
                  handleInputChange("lastActionName", e.target.value)
                }
              >
                <MenuItem value="">
                  <em>Select Last Action</em>
                </MenuItem>
                {searchFilters?.initiativeActionFilter?.map((action) => (
                  <MenuItem key={action.actioID} value={action.actioID}>
                    {action.actionName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Submitted By</InputLabel>
              <Select
                value={formValues.submittedById}
                label="Submitted By"
                onChange={(e) =>
                  handleInputChange("submittedById", e.target.value)
                }
              >
                <MenuItem value="">
                  <em>Select Submitted By</em>
                </MenuItem>
                {searchFilters?.initiativeSubmittedFilter?.map((submitter) => (
                  <MenuItem key={submitter.employeeID} value={submitter.employeeID}>
                    {submitter.submittedBy}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={12} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Nature of Initiative</InputLabel>
              <Select
                value={formValues.natureOfInitiativeId}
                label="Nature of Initiative"
                onChange={(e) =>
                  handleInputChange("natureOfInitiativeId", e.target.value)
                }
              >
                <MenuItem value="">
                  <em>Select Nature of Initiative</em>
                </MenuItem>
                {searchFilters?.initiativeNOIFilter?.map((nature) => (
                  <MenuItem key={nature.natureofDemandID} value={nature.natureofDemandID}>
                    {nature.natureofDemand}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ width: "100%", flexWrap: { xs: "wrap", sm: "nowrap"}, gap: "0.5em" }}>
          <Grid item xs={12} sm={6} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Select Stage</InputLabel>
              <Select
                value={formValues.stageId}
                label="Select Stage"
                onChange={(e) => handleInputChange("stageId", e.target.value)}
              >
                <MenuItem value="">
                  <em>Select Stage</em>
                </MenuItem>
                {searchFilters?.initiativeRequestStageFilter?.map((stage) => (
                  <MenuItem key={stage.requestStageID} value={stage.requestStageID}>
                    {stage.requestStage}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Vendor</InputLabel>
              <Select
                value={formValues.vendorId}
                label="Vendor"
                onChange={(e) => handleInputChange("vendorId", e.target.value)}
              >
                <MenuItem value="">
                  <em>Select Vendor</em>
                </MenuItem>
                {searchFilters?.initiativeVendorFilter?.map((vendor) => (
                  <MenuItem key={vendor.vendorID} value={vendor.vendorID}>
                    {vendor.vendorNameAbbr}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={12} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Priority</InputLabel>
              <Select
                value={formValues.priorityId}
                label="Priority"
                onChange={(e) => handleInputChange("priorityId", e.target.value)}
              >
                <MenuItem value="">
                  <em>Select Priority</em>
                </MenuItem>
                {searchFilters?.initiativePriorityFilter?.map((priority) => (
                  <MenuItem key={priority.priorityID} value={priority.priorityID}>
                    {priority.priority}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ width: "100%", flexWrap: { xs: "wrap", sm: "nowrap"}, gap: "0.5em" }}>
          <Grid item xs={12} sm={6} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Initiative Category</InputLabel>
              <Select
                value={formValues.initiativeCategoryId}
                label="Initiative Category"
                onChange={(e) =>
                  handleInputChange("initiativeCategoryId", e.target.value)
                }
              >
                <MenuItem value="">
                  <em>Select Initiative Category</em>
                </MenuItem>
                {searchFilters?.initiativeRequestTypeFilter?.map((category) => (
                  <MenuItem key={category.requestTypeID} value={category.requestTypeID}>
                    {category.requestType}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Business Group</InputLabel>
              <Select
                value={formValues.businessGroupId}
                label="Business Group"
                onChange={(e) =>
                  handleInputChange("businessGroupId", e.target.value)
                }
              >
                <MenuItem value="">
                  <em>Select Business Group</em>
                </MenuItem>
                {searchFilters?.initiativeBusinessGroupFilter?.map((group) => (
                  <MenuItem key={group.businessGroupID} value={group.businessGroupID}>
                    {group.businessGroup}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={12} md={4} sx={{ paddingLeft: "0px !important" }}>
            <FormControl fullWidth size="small">
              <InputLabel>Organization Unit</InputLabel>
              <Select
                value={formValues.organizationUnitId}
                label="Organization Unit"
                disabled={!formValues.businessGroupId}
                onChange={(e) =>
                  handleInputChange("organizationUnitId", e.target.value)
                }
              >
                <MenuItem value="">
                  <em>Select Organization Unit</em>
                </MenuItem>
                {filteredLocations?.map((unit) => (
                  <MenuItem key={unit.locationID} value={unit.locationID}>
                    {unit.location}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Stack>
      
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          justifyContent: { xs: "center", sm: "end" },
          gap: 1,
          marginTop: 4,
          flexWrap: "nowrap",
        }}
      >
        <DefaultButton 
          text="Close" 
          onClick={onClose}
          styles={{
            root: {
              minWidth: "5em",
              height: "2em",
            }
          }}
        />
        <DefaultButton 
          text="Clear Search" 
          onClick={handleClearSearch}
          styles={{
            root: {
              minWidth: "5em",
              height: "2em",
            }
          }}
        />
        <DefaultButton 
          text="Search" 
          primary 
          onClick={handleSearchClick}
          styles={{
            root: {
              minWidth: "5em",
              height: "2em",
            }
          }}
        />
      </Box>
    </Paper>
  );
};

export default MobileSearchComponent;