import React, { useState, useEffect } from 'react';
import { DatePicker, Dropdown, Label, Pivot, PivotItem, PrimaryButton, Stack, Text, TextField } from '@fluentui/react';
import { Box, Drawer, IconButton, Typography, Button, Tooltip } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from 'react-toastify';
import { ref } from 'yup';

const Convert_Milestone_Drawer = ({ open, onClose,canEdit,canAdd, selectedRowData, activeMilestoneData, triggerRefresh  }) => {
  const initialState = {
    ChecklistItem: "",
    itemcode: "",
    notes: "",
    projectName: "",
    responsiblePerson: "",
    MetricCalcStartDate: null,
    MetricCalcEndDate: null,
    milestoneDetails: "",
    billAmount: "",
    readyForBilling: false,
    invoicePrinted: false,
    analysisApplicable: false,
    currency: "",
    analysisStatus: "",
    milestoneStatus: "Yet to start", // Default milestone status
    completionPercentage: "",
    invoiceNo: "",
    mspMileStoneID: 0
  };

  const [formValues, setFormValues] = useState(initialState);
  const [selectedKey, setSelectedKey] = useState("projGroupDetls");
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Dropdown options state
  const [projectOptions, setProjectOptions] = useState([]);
  const [analysisStatusOptions, setAnalysisStatusOptions] = useState([]);
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [milestoneStatusOptions, setMilestoneStatusOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dataFetchError, setDataFetchError] = useState(false);
  const [milestoneDetailsData, setMilestoneDetailsData] = useState(null);

  // Enhanced useEffect to populate form with milestone details from API
  useEffect(() => {
    if (open && selectedRowData) {
      console.log("Selected Row Data:", selectedRowData);
      console.log("Milestone Details Data:", milestoneDetailsData);
      
      // Check if we have milestone details data (edit mode)
      if (milestoneDetailsData && milestoneDetailsData.length > 0) {
        const milestoneData = milestoneDetailsData[0]; // Take the first milestone
        setIsEditMode(true);
        console.log("Setting form to Edit Mode with milestone data:", milestoneData);
        
        // Pre-populate form with milestone details data
        setFormValues({
          ChecklistItem: milestoneData.mileStone || "",
          projectName: milestoneData.projectID?.toString() || "",
          responsiblePerson: milestoneData.responsiblePerson?.toString() || "",
          MetricCalcStartDate: milestoneData.startDate ? new Date(milestoneData.startDate) : null,
          MetricCalcEndDate: milestoneData.actualEndDate ? new Date(milestoneData.actualEndDate) : null,
          milestoneDetails: milestoneData.comments || "",
          billAmount: milestoneData.billAmount?.toString() || "",
          readyForBilling: Boolean(milestoneData.isReadyForBilling),
          invoicePrinted: Boolean(milestoneData.invoicePrintedOrNot),
          analysisApplicable: Boolean(milestoneData.analysisApplicable),
          currency: milestoneData.currency || "",
          analysisStatus: milestoneData.analysisStatus || "",
          milestoneStatus: milestoneData.milestoneStatus || "Yet to start",
          completionPercentage: milestoneData.completionPercentage?.toString() || "",
          invoiceNo: milestoneData.invoiceNo || "",
          mspMileStoneID: milestoneData.mspMileStoneID || 0
        });
      } else {
        // New milestone mode - populate with selected row data
        setIsEditMode(false);
        console.log("Setting form to Create Mode");
        
        setFormValues({
          ...initialState,
          // Pre-populate dates from selected row if available
          MetricCalcStartDate: selectedRowData.startDate ? new Date(selectedRowData.startDate) : null,
          MetricCalcEndDate: selectedRowData.endDate ? new Date(selectedRowData.endDate) : null,
          ChecklistItem: selectedRowData.initiativeTitle || "",
          milestoneDetails: `Milestone for ${selectedRowData.initiativeTitle || 'Initiative'}`,
          milestoneStatus: "Yet to start" // Ensure default milestone status
        });
      }
    }
  }, [open, selectedRowData, milestoneDetailsData]);

  // Function to fetch milestone details when drawer opens
  const fetchMilestoneDetails = async (initiativeID) => {
    try {
      console.log("Fetching milestone details for initiative ID:", initiativeID);
      
      const response = await AxiosInstance1.get(`/api/InitiativeConversion/GetMilestoneDetails`, {
        params: { intInitiativeID: initiativeID }
      });

      if (response.data && response.data.data && response.data.data.data && response.data.data.data.MilestoneDetail) {
        const milestoneDetails = response.data.data.data.MilestoneDetail;
        console.log("Milestone details fetched:", milestoneDetails);
        setMilestoneDetailsData(milestoneDetails);
        return milestoneDetails;
      } else {
        console.log("No milestone details found");
        setMilestoneDetailsData(null);
        return null;
      }
    } catch (error) {
      console.error("Error fetching milestone details:", error);
      setMilestoneDetailsData(null);
      return null;
    }
  };

  // Fetch milestone details when drawer opens
  useEffect(() => {
    if (open && selectedRowData) {
      const initiativeID = selectedRowData.ideaID_PK || selectedRowData.initiativeID;
      if (initiativeID) {
        fetchMilestoneDetails(initiativeID);
      }
    } else {
      // Reset milestone details when drawer closes
      setMilestoneDetailsData(null);
    }
  }, [open, selectedRowData]);

  // Fixed handleInputChange function
  const handleInputChange = (event, option) => {
    let fieldId, value;
    
    if (option) {
      fieldId = event.target?.id || option.id;
      value = option.key;
    } else if (event.target) {
      fieldId = event.target.id || event.target.name;
      value = event.target.value;
    }

    if (fieldId) {
      setFormValues((prevValues) => ({
        ...prevValues,
        [fieldId]: value
      }));
    }
  };

  const handleCheckboxChange = (fieldName) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      [fieldName]: !prevValues[fieldName]
    }));
  };

  // Milestone Name validation (100 characters max)
  const handleMilestoneNameChange = (event) => {
    const value = event.target.value;
    if (value.length > 100) {
      toast.error("Milestone Name should not exceed 100 characters.");
      return;
    }
    setFormValues(prev => ({
      ...prev,
      ChecklistItem: value
    }));
  };

  // Bill Amount validation (8 digit positive numeric only)
  const handleBillAmountChange = (event) => {
    const value = event.target.value;
    
    // Allow empty string for clearing the field
    if (value === "") {
      setFormValues(prev => ({
        ...prev,
        billAmount: ""
      }));
      return;
    }
    
    // Check if it's a valid positive number without decimal
    const numberRegex = /^[1-9]\d{0,7}$|^0$/;
    
    if (!numberRegex.test(value)) {
      toast.error("Bill Amount should be a positive number with maximum 8 digits (no decimals allowed).");
      return;
    }
    
    setFormValues(prev => ({
      ...prev,
      billAmount: value
    }));
  };

  const fieldStyle = {
    width: "100%",
    minHeight: "36px"
  };

  // Fixed date formatting to prevent backdating
  const formatDateForAPI = (date) => {
    if (!date) return null;
    try {
      // Create a new date object to avoid timezone issues
      const dateObj = new Date(date);
      // Format to YYYY-MM-DD format to maintain exact date
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}T00:00:00.000Z`;
    } catch (e) {
      console.error("Invalid date:", date);
      return null;
    }
  };

  // Separate function for Insert API call
  const handleInsert = async () => {
    try {
      setSaving(true);
      
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId;
      
      if (!employeeId) {
        toast.error("Employee ID not found. Please login again.");
        return;
      }

      if (!selectedRowData?.initiativeID) {
        toast.error("Initiative ID is missing. Please select a valid initiative.");
        return;
      }

      if (!formValues.projectName || formValues.projectName === "0") {
        toast.error("Please select a valid project.");
        return;
      }

      const startDateFormatted = formatDateForAPI(formValues.MetricCalcStartDate);
      const endDateFormatted = formatDateForAPI(formValues.MetricCalcEndDate);

      if (!startDateFormatted || !endDateFormatted) {
        toast.error("Please provide valid start and end dates.");
        return;
      }

      const requestBody = {
        projectID: parseInt(formValues.projectName) || 0,
        mileStone: formValues.ChecklistItem?.trim() || "",
        startDate: startDateFormatted,
        actualCompletionDate: endDateFormatted,
        comments: formValues.milestoneDetails?.trim() || "",
        billAmount: parseFloat(formValues.billAmount) || 0.0,
        isReadyForBilling: Boolean(formValues.readyForBilling),
        invoicePrintedOrNot: Boolean(formValues.invoicePrinted),
        invoiceNo: formValues.invoiceNo?.trim() || "",
        mspMileStoneID: parseInt(formValues.mspMileStoneID) || 0,
        baselineStart: startDateFormatted,
        baselineEnd: endDateFormatted,
        actualStartDate: startDateFormatted,
        actualEndDate: endDateFormatted,
        milestoneType: "Standard",
        analysisApplicable: Boolean(formValues.analysisApplicable),
        analysisStatus: formValues.analysisStatus?.trim() || "",
        milestoneStatus: "Yet to start", // Force default milestone status
        m_CreatedBy: employeeId.toString(),
        natureOfDemand: selectedRowData?.natureOfDemand?.toString() || "",
        initiativeCode: selectedRowData?.initiativeCode?.toString() || "",
        initiativeID: parseInt(selectedRowData?.initiativeID) || 0,
        completionPercentage: parseFloat(formValues.completionPercentage) || 0.0,
        responsiblePerson: formValues.responsiblePerson ? parseInt(formValues.responsiblePerson) : 0,
        currency: formValues.currency?.trim() || "USD"
      };

      console.log("INSERT API - Request Body:", JSON.stringify(requestBody, null, 2));
      
      const response = await AxiosInstance1.post('/api/InitiativeConversion/InsertConvertToMileStonDetails', requestBody);

      // Handle successful response
      if (response.data) {
        console.log("INSERT API - Response Status:", response.status);
        console.log("INSERT API - Response Data:", response.data);
        
        // Check for validation errors first, even with 200 status
        let hasValidationError = false;
        let errorMessage = "";
        
        // Check for validation errors in nested structure
        if (response.data.data && response.data.data.validation) {
          hasValidationError = true;
          errorMessage = response.data.data.validation;
        } else if (response.data.validation) {
          hasValidationError = true;
          errorMessage = response.data.validation;
        } else if (response.data.message === "Error" && response.data.data) {
          hasValidationError = true;
          errorMessage = response.data.data.validation || "An error occurred during validation.";
        }
        
        // if (hasValidationError) {
        //   console.error("INSERT API - Validation Error:", errorMessage);
        //   toast.error(errorMessage);
        if (hasValidationError) {
          if (errorMessage.includes("Comment should not be left blank")) {
            toast.error("Milestone Details should not be left blank.");
          } else {
            toast.error(errorMessage);
          }
        }
 else if (response.data.success === true || (response.status === 200 && response.data.message !== "Error")) {
          toast.success("Milestone converted successfully!");
          setFormValues(initialState);
          setIsEditMode(false);
          setMilestoneDetailsData(null);
          onClose();
          triggerRefresh?.(); 
        } else {
          console.error("INSERT API - Error Response:", response.data);

          let fallbackErrorMessage = "Failed to convert milestone. Please try again.";

          if (response.data.message && response.data.message !== "Error") {
            fallbackErrorMessage = response.data.message;
          } else if (response.data.error) {
            fallbackErrorMessage = response.data.error;
          }
          
          toast.error(fallbackErrorMessage);
        }
      } else {
        toast.error("No response received from server.");
      }

    } catch (error) {
      console.error("INSERT API - Full Error Object:", error);
      console.error("INSERT API - Error Response:", error.response?.data);
      
      let errorMessage = "An unexpected error occurred while creating milestone. Please try again.";
      
      if (error.response && error.response.data) {
        const errorData = error.response.data;
        
        if (errorData.data && errorData.data.validation) {
          errorMessage = errorData.data.validation;
        } else if (errorData.validation) {
          errorMessage = errorData.validation;
        } else if (errorData.message && errorData.message !== "Error") {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } else if (error.message) {
        errorMessage = `Request Error: ${error.message}`;
      }
      
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  // Separate function for Update API call
  const handleUpdate = async () => {
    try {
      setSaving(true);
      
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId;
      
      if (!employeeId) {
        toast.error("Employee ID not found. Please login again.");
        return;
      }

      if (!selectedRowData?.initiativeID) {
        toast.error("Initiative ID is missing. Please select a valid initiative.");
        return;
      }

      if (!formValues.projectName || formValues.projectName === "0") {
        toast.error("Please select a valid project.");
        return;
      }

      const startDateFormatted = formatDateForAPI(formValues.MetricCalcStartDate);
      const endDateFormatted = formatDateForAPI(formValues.MetricCalcEndDate);

      if (!startDateFormatted || !endDateFormatted) {
        toast.error("Please provide valid start and end dates.");
        return;
      }

      const requestBody = {
        projectID: parseInt(formValues.projectName) || 0,
        mileStone: formValues.ChecklistItem?.trim() || "",
        startDate: startDateFormatted,
        actualCompletionDate: endDateFormatted,
        comments: formValues.milestoneDetails?.trim() || "",
        billAmount: parseFloat(formValues.billAmount) || 0.0,
        isReadyForBilling: Boolean(formValues.readyForBilling),
        invoicePrintedOrNot: Boolean(formValues.invoicePrinted),
        invoiceNo: formValues.invoiceNo?.trim() || "",
        mspMileStoneID: parseInt(formValues.mspMileStoneID) || 0,
        baselineStart: startDateFormatted,
        baselineEnd: endDateFormatted,
        actualStartDate: startDateFormatted,
        actualEndDate: endDateFormatted,
        milestoneType: "Standard",
        analysisApplicable: Boolean(formValues.analysisApplicable),
        analysisStatus: formValues.analysisStatus?.trim() || "",
        milestoneStatus: formValues.milestoneStatus?.trim() || "Yet to start",
        m_CreatedBy: employeeId.toString(),
        natureOfDemand: selectedRowData?.natureOfDemand?.toString() || "",
        initiativeCode: selectedRowData?.initiativeCode?.toString() || "",
        initiativeID: parseInt(selectedRowData?.initiativeID) || 0,
        completionPercentage: parseFloat(formValues.completionPercentage) || 0.0,
        responsiblePerson: formValues.responsiblePerson ? parseInt(formValues.responsiblePerson) : 0,
        currency: formValues.currency?.trim() || "USD"
      };

      console.log("UPDATE API - Request Body:", JSON.stringify(requestBody, null, 2));
      
      const response = await AxiosInstance1.put('/api/InitiativeConversion/UpdateConvertToMileStonDetails', requestBody);

      // Handle successful response
      if (response.data) {
        console.log("UPDATE API - Response Status:", response.status);
        console.log("UPDATE API - Response Data:", response.data);
        
        // Check for validation errors first, even with 200 status
        let hasValidationError = false;
        let errorMessage = "";
        
        // Check for validation errors in nested structure
        if (response.data.data && response.data.data.validation) {
          hasValidationError = true;
          errorMessage = response.data.data.validation;
        } else if (response.data.validation) {
          hasValidationError = true;
          errorMessage = response.data.validation;
        } else if (response.data.message === "Error" && response.data.data) {
          hasValidationError = true;
          errorMessage = response.data.data.validation || "An error occurred during validation.";
        }
        
        if (hasValidationError) {
          console.error("UPDATE API - Validation Error:", errorMessage);
          toast.error(errorMessage);
        } else if (response.data.success === true || (response.status === 200 && response.data.message !== "Error")) {
          toast.success("Milestone updated successfully!");
          setFormValues(initialState);
          setIsEditMode(false);
          setMilestoneDetailsData(null);
          onClose();
        } else {
          console.error("UPDATE API - Error Response:", response.data);
          
          let fallbackErrorMessage = "Failed to update milestone. Please try again.";
          
          if (response.data.message && response.data.message !== "Error") {
            fallbackErrorMessage = response.data.message;
          } else if (response.data.error) {
            fallbackErrorMessage = response.data.error;
          }
          
          toast.error(fallbackErrorMessage);
        }
      } else {
        toast.error("No response received from server.");
      }

    } catch (error) {
      console.error("UPDATE API - Full Error Object:", error);
      console.error("UPDATE API - Error Response:", error.response?.data);
      
      let errorMessage = "An unexpected error occurred while updating milestone. Please try again.";
      
      if (error.response && error.response.data) {
        const errorData = error.response.data;
        
        if (errorData.data && errorData.data.validation) {
          errorMessage = errorData.data.validation;
        } else if (errorData.validation) {
          errorMessage = errorData.validation;
        } else if (errorData.message && errorData.message !== "Error") {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } else if (error.message) {
        errorMessage = `Request Error: ${error.message}`;
      }
      
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const validateForm = () => {
    const requiredFields = {
      projectName: "Project Name",
      ChecklistItem: "Milestone Name", 
      MetricCalcStartDate: "Start Date",
      MetricCalcEndDate: "End Date",
      milestoneDetails: "Milestone Details",

    };

    for (const [field, label] of Object.entries(requiredFields)) {
      if (!formValues[field]) {
        toast.error(`${label} should not be left blank.`);
        return false;
      }
    }

    if (formValues.MetricCalcStartDate && formValues.MetricCalcEndDate) {
      if (formValues.MetricCalcStartDate > formValues.MetricCalcEndDate) {
        toast.error("Start Date should not be greater than End Date.");
        return false;
      }
    }
    if (formValues.ChecklistItem && formValues.ChecklistItem.length > 100) {
      toast.error("Milestone Name should not exceed 100 characters.");
      return false;
    }
    if (formValues.billAmount && formValues.billAmount.length > 8) {
      toast.error("Bill Amount should not exceed 8 digits.");
      return false;
    }

    if (!selectedRowData?.initiativeID) {
      toast.error("Initiative ID is missing from selected row data.");
      return false;
    }

    return true;
  };

  // Enhanced fetchDropdownOptions with better error handling
  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;
    
    if (!employeeId) {
      console.error("Employee ID not found in session storage");
      toast.error("User session expired. Please login again.");
      return;
    }

    setLoading(true);
    setDataFetchError(false);
    
    try {
      // Set default options in case of API failure
      setProjectOptions([{ key: "0", text: "Select Project" }]);
      setCurrencyOptions([{ key: "0", text: "Select Currency" }]);
      setAnalysisStatusOptions([{ key: "0", text: "Select Analysis Status" }]);
      setMilestoneStatusOptions([
        { key: "0", text: "Select Milestone Status" },
        { key: "Yet to start", text: "Yet to start" } // Ensure default option is available
      ]);

      // Fetch Project Name options with timeout
      try {
        const projectUrl = `/api/InitiativeConversion/GetProjectDetails?userID=${employeeId}&IntFlag=1`;
        const projectResponse = await Promise.race([
          AxiosInstance1.get(projectUrl),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Project API timeout')), 10000))
        ]);

        if (projectResponse.data?.data?.data?.ProjectDetails?.length > 0) {
          const projectItems = [
            { key: "0", text: "Select Project" },
            ...projectResponse.data.data.data.ProjectDetails
              .filter(item => item.projectName)
              .map(item => ({
                key: item.projectID.toString(),
                text: item.projectName.trim()
              }))
          ];
          setProjectOptions(projectItems);
        }
      } catch (projectError) {
        console.error("Project API Error:", projectError);
        if (projectError.response?.data?.message?.includes("Database")) {
          toast.error("Unable to load project data due to database connection issue.");
          setDataFetchError(true);
        }
      }

      // Fetch Currency options with timeout
      try {
        const currencyUrl = `/api/InitiativeConversion/GetCurrencyCodes?userID=${employeeId}&FieldName=analysisStatus`;
        const currencyResponse = await Promise.race([
          AxiosInstance1.get(currencyUrl),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Currency API timeout')), 10000))
        ]);
        
        if (currencyResponse.data?.data?.data?.CurrencyCodes?.length > 0) {
          const currencyItems = [
            { key: "0", text: "Select Currency" },
            ...currencyResponse.data.data.data.CurrencyCodes
              .filter(item => item.currencyCode)
              .map(item => ({
                key: item.currencyID.toString(),
                text: item.currencyCode.trim()
              }))
          ];
          setCurrencyOptions(currencyItems);
        }
      } catch (currencyError) {
        console.error("Currency API Error:", currencyError);
      }

      // Fetch Analysis Status options with timeout
      try {
        const analysisStatusUrl = `/api/InitiativeConversion/GetAnalysisStatusDetails?userID=${employeeId}&FieldName=analysisStatus`;
        const analysisStatusResponse = await Promise.race([
          AxiosInstance1.get(analysisStatusUrl),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Analysis Status API timeout')), 10000))
        ]);
        
        if (analysisStatusResponse.data?.data?.data?.AnalysisStatusDrop?.length > 0) {
          const analysisStatusItems = [
            { key: "0", text: "Select Analysis Status" },
            ...analysisStatusResponse.data.data.data.AnalysisStatusDrop
              .filter(item => item.analysisStatus)
              .map(item => ({
                key: item.analysisStatus,
                text: item.analysisStatus
              }))
          ];
          setAnalysisStatusOptions(analysisStatusItems);
        }
      } catch (analysisError) {
        console.error("Analysis Status API Error:", analysisError);
      }

      // Fetch Milestone Status options with timeout
      try {
        const milestoneStatusUrl = `/api/InitiativeConversion/GetMilestoneStatusDetails?userID=${employeeId}`;
        const milestoneStatusResponse = await Promise.race([
          AxiosInstance1.get(milestoneStatusUrl),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Milestone Status API timeout')), 10000))
        ]);
        
        if (milestoneStatusResponse.data?.data?.data?.MilestoneStatusDrop?.length > 0) {
          const milestoneStatusItems = [
            { key: "0", text: "Select Milestone Status" },
            ...milestoneStatusResponse.data.data.data.MilestoneStatusDrop
              .filter(item => item.milestoneStatus)
              .map(item => ({
                key: item.milestoneStatus,
                text: item.milestoneStatus
              }))
          ];
          setMilestoneStatusOptions(milestoneStatusItems);
        }
      } catch (milestoneError) {
        console.error("Milestone Status API Error:", milestoneError);
      }

    } catch (error) {
      console.error("General Error fetching dropdown options:", error);
      
      if (error.response?.data?.message?.includes("Database") || 
          error.message?.includes("Database")) {
        toast.error("Database connection issue detected. Some features may be limited. Please contact system administrator.");
        setDataFetchError(true);
      } else {
        toast.error("Error loading some dropdown options. You can still use the form with manual entries.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Only fetch data when drawer opens and user data is available
  useEffect(() => {
    if (open) {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      if (userdata?.employeeId) {
        fetchDropdownOptions();
      } else {
        toast.error("User session not found. Please login again.");
        onClose();
      }
    }
  }, [open]);

  const handlePivotChange = (item) => {
    setSelectedKey(item.props.itemKey);
  };

  const handleDateChange = (date, id) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: date
    }));
  };

  // Add retry function for failed API calls
  const retryDataFetch = () => {
    fetchDropdownOptions();
  };

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        PaperProps={{
          sx: {
            zIndex: 1400
          }
        }}
      >
        <Box sx={{ width: 1000, padding: 2, position: "relative", zIndex: 1401, overflow: "visible" }}>
<Tooltip title="Close">
          <IconButton onClick={onClose} sx={{ position: "absolute", top: 20, right: 20 }}>
            <CloseIcon />
          </IconButton>
</Tooltip>
          <Typography
            variant="h6"
            gutterBottom
            style={{ background: "#E7EDF0", width: "100%", padding: "8px", fontSize: 16 }}>
            Convert to Milestone
          </Typography>

          {/* Show retry button if data fetch failed */}
          {dataFetchError && (
            <Box sx={{ backgroundColor: '#fff3cd', padding: '10px', marginBottom: '10px', borderRadius: '4px' }}>
              <Typography variant="body2" color="warning.main">
                Some data could not be loaded due to database connectivity issues.
              </Typography>
              <Button size="small" onClick={retryDataFetch} sx={{ mt: 1 }}>
                Retry Loading Data
              </Button>
            </Box>
          )}

          <Pivot onLinkClick={handlePivotChange} selectedKey={selectedKey}>
            <PivotItem headerText="Details" itemKey="projGroupDetls">
              {/* <Stack tokens={{ childrenGap: 10 }} horizontal horizontalAlign='end'>
                  {((isEditMode && canEdit) || (!isEditMode && canAdd)) && (
                  <PrimaryButton 
                    disabled={loading || saving}
                    onClick={() => {
                      if (validateForm()) {
                        handleInsert();
                      }
                    }}
                  >
                    {saving ? "Saving..." : "Save"}
                  </PrimaryButton>
                )}

                 {((isEditMode && canEdit) || (!isEditMode && canAdd)) && (
                  <PrimaryButton 
                    disabled={loading || saving}
                    onClick={() => {
                      if (validateForm()) {
                        handleUpdate();
                      }
                    }}
                  >
                    {saving ? "Updating..." : "Update"}
                  </PrimaryButton>
                )}
              </Stack> */}
              <Stack tokens={{ childrenGap: 10 }} horizontal horizontalAlign="end">
                {/* {((isEditMode && canEdit) || (!isEditMode && canAdd)) && ( */}
                   {canAdd && canEdit && (
                  <>
                    {isEditMode ? (
                      <PrimaryButton
                        disabled={loading || saving}
                        onClick={() => {
                          if (validateForm()) {
                            handleUpdate();
                          }
                        }}
                      >
                        {saving ? "Updating..." : "Update"}
                      </PrimaryButton>
                    ) : (
                      <PrimaryButton
                        disabled={loading || saving}
                        onClick={() => {
                          if (validateForm()) {
                            handleInsert();
                          }
                        }}
                      >
                        {saving ? "Saving..." : "Save"}
                      </PrimaryButton>
                    )}
                  </>
                )}
              </Stack>

              <div className="col-sm-12 text-end form-group">
                <label className="form-label IM_label">
                  (<span style={{ color: "red" }}>*</span> Mandatory)
                </label>
              </div>

              <div className="">
                <div className="row">
                  <div className="col-sm-4 mb-1">
                    <div className="row ">
                      <div className="col-sm-6 text-end">
                        <label className="Reso_txt_Blue">Nature of Initiative : </label>
                      </div>
                      <div className="col-sm-6 text-start">
                        <label className="Reso_txt_Blue">
                          {selectedRowData?.natureOfDemand || "N/A"}
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-4 mb-1">
                    <div className="row ">
                      <div className="col-sm-6 text-end">
                        <label className="Reso_txt_Blue">Initiative Code : </label>
                      </div>
                      <div className="col-sm-6 text-start">
                        <label className="Reso_txt_Blue">
                          {selectedRowData?.initiativeCode || "N/A"}
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-4 mb-1">
                    <div className="row ">
                      <div className="col-sm-6 text-end">
                        <label className="Reso_txt_Blue">Initiative Title : </label>
                      </div>
                      <div className="col-sm-6 text-start">
                        <label className="Reso_txt_Blue">
                          {selectedRowData?.initiativeTitle || "N/A"}
                        </label>
                      </div>
                    </div>
                  </div>
                     <div className="col-sm-4 mb-1">
                    <div className="row ">
                      <div className="col-sm-6 text-end">
                        <label className="Reso_txt_Blue">Start Date : </label>
                      </div>
                      <div className="col-sm-6 text-start">
                        <label className="Reso_txt_Blue">
                          {selectedRowData?.startDate
                            ? new Date(selectedRowData.startDate).toLocaleDateString("en-GB")
                            : "N/A"}
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-4 mb-1">
                    <div className="row ">
                      <div className="col-sm-6 text-end">
                        <label className="Reso_txt_Blue">End Date : </label>
                      </div>
                      <div className="col-sm-6 text-start">
                        <label className="Reso_txt_Blue">
                          {/* {selectedRowData?.endDate || "N/A"} */}
                          {selectedRowData?.endDate
                            ? new Date(selectedRowData.endDate).toLocaleDateString("en-GB")
                            : "N/A"}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <hr></hr>
              </div>

              <div className="row mb-1 mt-2">
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Project Name  </label>
                    <Dropdown
                      id="projectName"
                      placeholder={loading ? "Loading..." : "Select Project Name"}
                      options={projectOptions}
                      selectedKey={formValues.projectName}
                      onChange={(event, option) => {
                        setFormValues((prev) => ({
                          ...prev,
                          projectName: option?.key || ""
                        }));
                      }}
                      disabled={loading}
                      styles={{
                        dropdown: { width: "100%" },
                        callout: { zIndex: 1500, maxHeight: '200px' }
                      }}
                    />
                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className=" required">Milestone Name  </label>
                    <TextField
                      placeholder="Enter Milestone Name (max-100 char)"
                      value={formValues.ChecklistItem}
                      // onChange={(event) => {
                      //   setFormValues(prev => ({
                      //     ...prev,
                      //     ChecklistItem: event.target.value
                      //   }));
                      // }}
                      onChange={(event) => {
                        const value = event.target.value;
                        //  Only allow value if it’s 100 characters or fewer
                        if (value.length <= 100) {
                          setFormValues(prev => ({
                            ...prev,
                            ChecklistItem: value
                          }));
                        }
                      }}
                    />
                  </div>
                </div>
                <div className="col-sm-4 mb-3"></div>
                
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Start Date  </label>
                    <DatePicker
                      placeholder="Select Start Date"
                      ariaLabel="Select Start Date"
                      value={formValues.MetricCalcStartDate}
                      onSelectDate={(date) => handleDateChange(date, "MetricCalcStartDate")}
                      styles={fieldStyle}
                    />
                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">End Date  </label>
                    <DatePicker
                      placeholder="Select End Date"
                      ariaLabel="Select End Date"
                      value={formValues.MetricCalcEndDate}
                      onSelectDate={(date) => handleDateChange(date, "MetricCalcEndDate")}
                      styles={fieldStyle}
                    />  
                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Milestone Details  </label>
                    <TextField
                      placeholder="Enter Milestone Details"
                      value={formValues.milestoneDetails}
                      onChange={(event) => {
                        setFormValues(prev => ({
                          ...prev,
                          milestoneDetails: event.target.value
                        }));
                      }}
                      multiline
                      rows={2}
                    />
                  </div>
                </div>
                <hr></hr>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Bill Amount </label>
                    {/* <TextField
                      placeholder="Enter Bill Amount"
                      value={formValues.billAmount}
                       type="number"
                      onChange={(event) => {
                        setFormValues(prev => ({
                          ...prev,
                          billAmount: event.target.value
                        }));
                      }}
                    />  */}
                    <TextField
                      placeholder="Enter Bill Amount"
                      value={formValues.billAmount}
                      onChange={(event) => {
                        const value = event.target.value;

                        // Allow clearing the field
                        if (value === "") {
                          setFormValues(prev => ({ ...prev, billAmount: "" }));
                          return;
                        }

                        // Restrict to digits only and max 8 characters
                        const regex = /^[0-9]{0,8}$/;
                        if (regex.test(value)) {
                          setFormValues(prev => ({ ...prev, billAmount: value }));
                        }
                      }}
                      onKeyDown={(e) => {
                        // Prevent entering '-', '.', 'e', etc.
                        if (
                          ["-", ".", "e", "E"].includes(e.key) ||
                          (e.key === "ArrowUp" || e.key === "ArrowDown")
                        ) {
                          e.preventDefault();
                        }
                      }}
                      inputMode="numeric"
                    />

                  </div>
                </div>
                <div className="col-sm-8 mb-3">
                  <div className="row ">
                    <div className="col-sm-4 mt-4">
                      <label className=""> </label>
                      <Label htmlFor="readyForBilling" className="d-inline">
                        Ready for Billing 
                      </Label>
                      <input 
                        id="readyForBilling" 
                        type="checkbox" 
                        className="ms-2"
                        checked={formValues.readyForBilling}
                        onChange={() => handleCheckboxChange('readyForBilling')}
                      />
                    </div>
                    <div className="col-sm-4 mt-4">
                      <label className=""> </label>
                      <Label htmlFor="invoicePrinted" className="d-inline">
                        Invoice Printed 
                      </Label>
                      <input 
                        id="invoicePrinted" 
                        type="checkbox" 
                        className="ms-2"
                        checked={formValues.invoicePrinted}
                        onChange={() => handleCheckboxChange('invoicePrinted')}
                      />
                    </div>
                    <div className="col-sm-4 mt-4">
                      <label className=""> </label>
                      <Label htmlFor="analysisApplicable" className="d-inline">
                        Analysis Applicable 
                      </Label>
                      <input 
                        id="analysisApplicable" 
                        type="checkbox" 
                        className="ms-2"
                        checked={formValues.analysisApplicable}
                        onChange={() => handleCheckboxChange('analysisApplicable')}
                      />
                    </div>
                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Currency  </label>
                    <Dropdown
                      placeholder={"Select Currency"}
                      options={currencyOptions}
                      selectedKey={formValues.currency}
                      onChange={(event, option) => {
                        setFormValues(prev => ({
                          ...prev,
                          currency: option?.key || ""
                        }));
                      }}
                      disabled={loading}
                      styles={{ 
                        dropdown: { width: "100%" },
                        callout: { maxHeight: '200px', zIndex: 1500 }
                      }}
                    /> 
                  </div>
                </div>

                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Analysis Status  </label>
                    <Dropdown
                      placeholder={"Select Analysis Status"}
                      options={analysisStatusOptions}
                      selectedKey={
                        formValues.analysisStatus}
                      onChange={(event, option) => {
                        setFormValues(prev => ({
                          ...prev,
                          analysisStatus: option?.key || ""
                        }));
                      }}
                      disabled={loading}
                      styles={{ 
                        dropdown: { width: "100%" },
                        callout: { maxHeight: '200px', zIndex: 1500 }
                      }}
                    />   
                  </div>
                </div>
                <div className="col-sm-4 mb-3"></div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Milestone Status  </label>
                    <Dropdown
                      placeholder={"Select Milestone Status"}
                      options={milestoneStatusOptions}
                      selectedKey={formValues.milestoneStatus}
                      onChange={(event, option) => {
                        setFormValues(prev => ({
                          ...prev,
                          milestoneStatus: option?.key || ""
                        }));
                      }}
                      disabled={loading}
                      styles={{ 
                        dropdown: { width: "100%" },
                        callout: { maxHeight: '200px', zIndex: 1500 }
                      }}
                    />  
                  </div>
                </div>
                
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Completion Percentage  </label>
                    <TextField
                      placeholder="Enter Completion Percentage"
                      value={formValues.completionPercentage}
                      onChange={(event) => {
                        setFormValues(prev => ({
                          ...prev,
                          completionPercentage: event.target.value
                        }));
                      }}
                    /> 
                  </div>
                </div>

                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Invoice No  </label>
                    <TextField
                      placeholder="Enter Invoice No"
                      value={formValues.invoiceNo}
                      onChange={(event) => {
                        setFormValues(prev => ({
                          ...prev,
                          invoiceNo: event.target.value
                        }));
                      }}
                      // disabled={true} // Disable if not applicable
                      readOnly={true} // Read-only if not applicable
                    />   
                  </div>
                </div>
              </div>
            </PivotItem>
          </Pivot>
        </Box>
      </Drawer>
    </>
  );
};

export default Convert_Milestone_Drawer;