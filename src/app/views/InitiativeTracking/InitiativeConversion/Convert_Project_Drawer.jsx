import React, { useState, useEffect } from 'react';
import { DatePicker, Dropdown, Label, Pivot, PivotItem, PrimaryButton, Stack, Text, TextField } from '@fluentui/react';
import { Box, Drawer, IconButton, Typography, Button, Tooltip } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from 'react-toastify';

const Convert_Project_Drawer = ({ open, onRefresh, canEdit,canAdd, onClose, selectedRowData, triggerRefresh , mode = 'create' }) => {
  const initialState = {
    projectID: 0,
    projectCode: "",
    projectName: "",
    generatedProjectProjectID: "",
    programCode: "",
    shortJobTitle: "",
    description: "",
    projectManager: "",
    proposalNo: "",
    contractValue: "",
    contractTypeID: "",
    projectTypes: "",
    projectSize: "",
    expectedDuration: "",
    estimatedEfforts: "",
    actualEfforts: "",
    noresours: "",
    expectedStartDate: null,
    expectedEndDate: null,
    billingCurrencyID: "",
    projectStatusID: "",
    projectSizeUnitID: "",
    contractType: "",
    businessGroupID: "",
    globalProject: "",
    revisionNo: "",
    baseCurrency: "",
    projectType: "",
    practiceGroupID: "",
    resourcePoolID: "",
    customerID: "",
    over: "",
    billable: false,
    locationID: "",
    projectTypeID: "",
    resourceGroupID: "",
    lifeCycleID: "",
    fundingOrganizationID: "",
    vendorID: "",
    projectGroupID: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [selectedKey, setSelectedKey] = useState("projGroupDetls");
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Dropdown options state
  const [projectGroupOptions, setProjectGroupOptions] = useState([]);
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [commercialOptions, setCommercialOptions] = useState([]);
  const [businessGroupOptions, setBusinessGroupOptions] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [PracticeOptions, setPracticeOptions] = useState([]);
  const [projectSponsorOptions, setProjectSponsorOptions] = useState([]);
  const [LifeCycleOptions, setLifeCycleOptions] = useState([]);
  const [ProjectSizeUnitOptions, setProjectSizeUnitOptions] = useState([]);
  const [ProjectStatusOptions, setProjectStatusOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Check if this is an existing project (edit mode)
  useEffect(() => {
    if (selectedRowData?.projectID && selectedRowData.projectID > 0) {
      setIsEditMode(true);
    } else {
      setIsEditMode(false);
    }
  }, [selectedRowData]);

  //  NEW: Fetch project details from API
  const fetchProjectDetails = async (initiativeID) => {
    if (!initiativeID) {
      console.error("Initiative ID is required to fetch project details");
      return null;
    }

    try {
      setLoading(true);
      console.log("Fetching project details for initiativeID:", initiativeID);
      
      const response = await AxiosInstance1.get(`/api/InitiativeConversion/GetConvertToProjectDetails?intInitiativeID=${initiativeID}`);
      
      console.log("Project Details API Response:", response);
      
      if (response?.data?.data?.data) {
        const projectData = response.data.data.data;
        console.log("Project Data received:", projectData);
        return projectData;
      } else {
        console.warn("No project data found in API response");
        return null;
      }
    } catch (error) {
      console.error("Error fetching project details:", error);
      toast.error("Failed to fetch project details. Please try again.");
      return null;
    } finally {
      setLoading(false);
    }
  };

  //  UPDATED: Populate form with API data and initiative dates
  const populateFormWithAPIData = (apiData, initiativeData = null) => {
    if (!apiData && !initiativeData) return;

    const mappedData = {
      projectID: apiData?.projectID || 0,
      projectCode: apiData?.projectCode || "",
      // projectName: apiData?.projectName || "",
      projectName: apiData?.projectName
        ? apiData.projectName
        : (initiativeData?.initiativeTitle || ""),

      generatedProjectProjectID: apiData?.generatedProjectProjectID || "",
      programCode: apiData?.programCode || "",
      shortJobTitle: apiData?.shortJobTitle || "",
      description: apiData?.description || "",
      customerID: apiData?.customerID?.toString() || "",
      projectManager: apiData?.projectManager || "",
      proposalNo: apiData?.proposalNo || "",
      contractValue: apiData?.contractValue || "",
      projectTypes: apiData?.projectTypes || "",
      projectSize: apiData?.projectSize || "",
      expectedDuration: apiData?.expectedDuration || "",
      estimatedEfforts: apiData?.estimatedEfforts || "",
      actualEfforts: apiData?.actualEfforts || "",
      noresours: apiData?.noresours || "",
      //  Use API dates if available, otherwise use initiative dates
      expectedStartDate: apiData?.expectedStartDate 
        ? new Date(apiData.expectedStartDate) 
        : (initiativeData?.startDate ? new Date(initiativeData.startDate) : null),
      expectedEndDate: apiData?.expectedEndDate 
        ? new Date(apiData.expectedEndDate) 
        : (initiativeData?.endDate ? new Date(initiativeData.endDate) : null),
      billingCurrencyID: apiData?.billingCurrencyID?.toString() || "",
      projectStatusID: apiData?.projectStatusID?.toString() || "",
      projectSizeUnitID: apiData?.projectSizeUnitID?.toString() || "",
      contractTypeID: apiData?.contractTypeID?.toString() || "0",
      businessGroupID: apiData?.businessGroupID?.toString() || "",
      globalProject: apiData?.globalProject?.toString() || "",
      revisionNo: apiData?.revisionNo?.toString() || "",
      baseCurrency: apiData?.baseCurrency?.toString() || "",
      projectType: apiData?.projectType || "",
      practiceGroupID: apiData?.practiceGroupID?.toString() || "",
      resourcePoolID: apiData?.resourcePoolID?.toString() || "",
      over: apiData?.over?.toString() || "",
      billable: Boolean(apiData?.billable),
      locationID: apiData?.locationID?.toString() || "",
      projectTypeID: apiData?.projectTypeID?.toString() || "",
      resourceGroupID: apiData?.resourceGroupID?.toString() || "",
      lifeCycleID: apiData?.lifeCycleID?.toString() || "",
      fundedBy: apiData?.fundedBy?.toString() || "",
      vendorID: apiData?.vendorID?.toString() || "",
      projectGroupID: apiData?.projectGroupID?.toString() || "",
    };

    console.log("Populating form with data:", mappedData);
    setFormValues(mappedData);

    // If business group is set, fetch location options
    if (mappedData.businessGroupID && mappedData.businessGroupID !== "0") {
      fetchLocationOptions(mappedData.businessGroupID);
    }
  };

  //  UPDATED: Watch for changes in selectedRowData to populate form
  useEffect(() => {
    if (!open) return;

    const initializeForm = async () => {
      // Case 1: Existing project data from API (edit mode)
      if (selectedRowData?.projectDetailsFromAPI) {
        console.log("Using existing API Data:", selectedRowData.projectDetailsFromAPI);
        populateFormWithAPIData(selectedRowData.projectDetailsFromAPI, selectedRowData);
        return;
      }

      // Case 2: Fresh conversion - fetch project details using initiativeID
      if (selectedRowData?.initiativeID) {
        console.log("Fetching fresh project details for initiativeID:", selectedRowData.initiativeID);
        const projectData = await fetchProjectDetails(selectedRowData.initiativeID);
        
        if (projectData) {
          // API data found, use it with initiative data as fallback
          populateFormWithAPIData(projectData, selectedRowData);
        } else {
          //  No API project data found, but still populate dates from initiative
          console.log("No project data found, using initiative dates");
          const initialFormWithDates = {
            ...initialState,
            expectedStartDate: selectedRowData.startDate ? new Date(selectedRowData.startDate) : null,
            expectedEndDate: selectedRowData.endDate ? new Date(selectedRowData.endDate) : null
          };
          setFormValues(initialFormWithDates);
        }
      } else {
        // Case 3: No initiative ID - reset form
        console.log("No initiativeID found, resetting form");
        setFormValues(initialState);
      }
    };

    initializeForm();
  }, [selectedRowData, open]);

  const handleInputChange = (event) => {
    const { id, name, value } = event.target;
    const fieldId = id || name;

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

  const fieldStyle = {
    width: "100%",
    minHeight: "36px"
  };

  //  Fixed validation function
  const validateForm = () => {
    const requiredFields = {
      shortJobTitle: "Abbreviated Name", 
      projectName: "Project Name",
      noresours: "Number of Resources", 
      description: "Description",
      customerID: "Customer",
      contractTypeID: "Commercial Details",
      expectedStartDate: "Start Date",
      expectedEndDate: "End Date",
      estimatedEfforts: "Work (hrs)",
      contractValue: "Project Value",
      billingCurrencyID: "Project Currency",
      projectType: "Practice Template",
      businessGroupID: "Business Group",
      locationID: "Organization Unit",
      expectedDuration: "Duration Days",
    };

    console.log("Form Values for Validation:", formValues);
    console.log("contractTypeID value:", formValues.contractTypeID, typeof formValues.contractTypeID);

    // Check each required field
    for (const [field, label] of Object.entries(requiredFields)) {
      const value = formValues[field];
      
      // Check if field is empty, null, undefined, or "0"
      if (!value || value === "0" || value === "" || (typeof value === 'string' && value.trim() === "")) {
        toast.error(`${label} should not be left blank.`);
        console.error(`Validation failed for field: ${field}, value:`, value);
        return false;
      }
    }

    // Abbreviated Name length validation
    if (formValues.shortJobTitle && formValues.shortJobTitle.length > 10) {
      toast.error("Abbreviated Name should not be greater than 10.");
      return false;
    }
    
    // Validate date range
    if (formValues.expectedStartDate && formValues.expectedEndDate) {
      if (new Date(formValues.expectedStartDate) > new Date(formValues.expectedEndDate)) {
        toast.error("Start Date should not be greater than End Date.");
        return false;
      }
    }

    // Validate numeric fields
    // if (formValues.estimatedEfforts && isNaN(parseFloat(formValues.estimatedEfforts))) {
    //   toast.error("Work (hrs) must be a valid number.");
    //   return false;
    // }
// Validate estimatedEfforts (Work hrs)
if (formValues.estimatedEfforts) {
  const effort = formValues.estimatedEfforts.toString();

  if (isNaN(parseFloat(effort))) {
    toast.error("Work (hrs) should be a positive numeric value.");
    return false;
  }

  // Check for decimal or non-integer value
  if (!/^\d+$/.test(effort)) {
    toast.error("Work (hrs) should be a positive numeric value.");
    return false;
  }
}

    if (formValues.contractValue && isNaN(parseFloat(formValues.contractValue))) {
      toast.error("Project Value must be a valid number.");
      return false;
    }
    
    // Project Value: Max 10 digits, positive only
    if (formValues.contractValue) {
      const contractValueStr = formValues.contractValue.toString();
      if (!/^\d{1,10}$/.test(contractValueStr)) {
        toast.error("Project Value should be a positive number with a maximum of 10 digits.");
        return false;
      }
    }

    // Project Size: Max 8 digits, positive only
    if (formValues.projectSize) {
      const projectSizeStr = formValues.projectSize.toString();
      if (!/^\d{1,8}$/.test(projectSizeStr)) {
        toast.error("Project Size should be a positive number with a maximum of 8 digits.");
        return false;
      }
    }

    // Only check initiative ID for new projects
    if (!isEditMode && !selectedRowData?.initiativeID) {
      toast.error("Initiative ID is missing from selected row data.");
      console.error("Missing initiativeID in selectedRowData:", selectedRowData);
      return false;
    }

    return true;
  };
// UPDATED handleSave function with fixed error handling
const handleSave = async () => {
  try {
    setSaving(true);
    
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;
    const userName = userdata?.userName || userdata?.name || "";
    
    if (!employeeId) {
      toast.error("Employee ID not found. Please login again.");
      return;
    }

    if (!selectedRowData?.initiativeID && !isEditMode) {
      toast.error("Initiative ID is missing. Please select a valid initiative.");
      return;
    }

    // FIXED: Use the corrected formatDate function
    const formatDate = (date) => {
      if (!date) return null;
      try {
        const localDate = new Date(date);
        const year = localDate.getFullYear();
        const month = String(localDate.getMonth() + 1).padStart(2, '0');
        const day = String(localDate.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      } catch (e) {
        console.error("Invalid date:", date);
        return null;
      }
    };

    const startDateFormatted = formatDate(formValues.expectedStartDate);
    const endDateFormatted = formatDate(formValues.expectedEndDate);

    console.log("Original Start Date:", formValues.expectedStartDate);
    console.log("Formatted Start Date:", startDateFormatted);
    console.log("Original End Date:", formValues.expectedEndDate);
    console.log("Formatted End Date:", endDateFormatted);
    
    const requestBody = {
      projectID: parseInt(formValues.projectID) || 0,
      projectCode: formValues.projectCode?.trim() || "",
      projectName: formValues.projectName?.trim() || "",
      generatedProjectProjectID: formValues.generatedProjectProjectID?.trim() || "",
      programCode: formValues.programCode?.trim() || "",
      billingCurrencyID: parseInt(formValues.billingCurrencyID) || 0,
      projectStatusID: parseInt(formValues.projectStatusID) || 0,
      projectSizeUnitID: parseInt(formValues.projectSizeUnitID) || 0,
      contractType: parseInt(formValues.contractTypeID) || 0,
      businessGroupID: parseInt(formValues.businessGroupID) || 0,
      globalProject: parseInt(formValues.globalProject) || 0,
      revisionNo: parseInt(formValues.revisionNo) || 0,
      shortJobTitle: formValues.shortJobTitle?.trim() || "",
      baseCurrency: parseInt(formValues.baseCurrency) || 0,
      practiceGroupID: parseInt(formValues.practiceGroupID) || 0,
      resourcePoolID: parseInt(formValues.resourcePoolID) || 0,
      customerID: parseInt(formValues.customerID) || 0,
      contractValue: parseFloat(formValues.contractValue) || 0,
      expectedDuration: parseInt(formValues.expectedDuration) || 0,
      expectedStartDate: startDateFormatted,
      expectedEndDate: endDateFormatted,
      estimatedEfforts: parseFloat(formValues.estimatedEfforts) || 0,
      actualEfforts: parseFloat(formValues.actualEfforts) || 0,
      description: formValues.description?.trim() || "",
      projectManager: formValues.projectManager?.trim() || "",
      over: parseInt(formValues.over) || 0,
      billable: formValues.billable ? 1 : 0,
      locationID: parseInt(formValues.locationID) || 0,
      projectType: formValues.projectType?.trim() || "",
      projectGroupID: parseInt(formValues.projectGroupID) || 0,
      projectTypeID: parseInt(formValues.projectTypeID) || 0,
      resourceGroupID: parseInt(formValues.resourceGroupID) || 0,
      projectSize: parseFloat(formValues.projectSize) || 0,
      proposalNo: formValues.proposalNo?.trim() || "",
      lifeCycleID: parseInt(formValues.lifeCycleID) || 0,
      fundedBy: parseInt(formValues.fundingOrganizationID) || 0,
      natureOfDemand: selectedRowData?.natureOfDemand?.toString() || "",
      initiativeCode: selectedRowData?.initiativeCode?.toString() || "",
      initiativeID: parseInt(selectedRowData?.initiativeID) || 0,
      vendorID: parseInt(formValues.vendorID) || 0,
      strUserName: userName,
      noresours: parseInt(formValues.noresours) || 0
    };

    console.log("Request Body with Fixed Dates:", JSON.stringify(requestBody, null, 2));

    let response;
    
    if (isEditMode && formValues.projectID > 0) {
      response = await AxiosInstance1.put('/api/InitiativeConversion/UpdateConvertToProjectDetails', requestBody);
    } else {
      response = await AxiosInstance1.post('/api/InitiativeConversion/InsertConvertToProjectDetails', requestBody);
    }
    
    // FIXED: Handle response with proper error checking
    // if (response.data) {
    //   // Check for success first
    //   if (response.data.success === true || response.status === 200 || response.statusText === 'OK') {
    //     const successMessage = isEditMode ? "Project updated successfully!" : "Project converted successfully!";
    //     toast.success(successMessage);
        
    //     setFormValues(initialState);
    //     onClose();
    //     triggerRefresh?.(); 
    //     if (typeof onRefresh === 'function') {
    //       onRefresh();
    //     }
    //   } else {
    // FIXED CODE - Replace the above section with this:
if (response.data) {
  // FIXED: Check for error conditions FIRST
  if (response.data.message === "Error" || 
      response.data.data?.validation || 
      response.data.validation ||
      response.data.error) {
    
    console.error("API Error Response:", response.data);
    
    // Extract validation/error message
    let errorMessage = "An error occurred. Please try again.";
    
    if (response.data?.data?.validation) {
      errorMessage = response.data.data.validation;
    } else if (response.data?.validation) {
      errorMessage = response.data.validation;
    } else if (response.data?.message && response.data.message !== "Error") {
      errorMessage = response.data.message;
    } else if (response.data?.error) {
      errorMessage = response.data.error;
    } else {
      errorMessage = `Failed to ${isEditMode ? 'update' : 'convert'} project. Please try again.`;
    }

    toast.error(errorMessage);
    return; // Exit early on error
  }
  
  // ONLY check for success if no error conditions are met
  if (response.data.success === true || response.status === 200 || response.statusText === 'OK') {
    const successMessage = isEditMode ? "Project updated successfully!" : "Project converted successfully!";
    toast.success(successMessage);
    
    setFormValues(initialState);
    onClose();
    triggerRefresh?.(); 
    if (typeof onRefresh === 'function') {
      onRefresh();
    }
  } else {
        // Handle error cases - this is where the fix is
        console.error("API Error Response:", response.data);

        // FIXED: Check for validation error message from backend
        let errorMessage = "An error occurred. Please try again.";
        
        // Check multiple possible paths for the validation message
        if (response.data?.data?.validation) {
          errorMessage = response.data.data.validation;
        } else if (response.data?.validation) {
          errorMessage = response.data.validation;
        } else if (response.data?.message) {
          errorMessage = response.data.message;
        } else if (response.data?.error) {
          errorMessage = response.data.error;
        } else {
          errorMessage = `Failed to ${isEditMode ? 'update' : 'convert'} project. Please try again.`;
        }

        toast.error(errorMessage);
      }
    } else {
      toast.error("No response received from server.");
    }

  } catch (error) {
    console.error("Full Error Object:", error);
    
    // FIXED: Handle axios error responses properly
    let errorMessage = "An unexpected error occurred. Please try again.";
    
    if (error.response?.data) {
      // Check for validation message in error response
      if (error.response.data?.data?.validation) {
        errorMessage = error.response.data.data.validation;
      } else if (error.response.data?.validation) {
        errorMessage = error.response.data.validation;
      } else if (error.response.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response.data?.error) {
        errorMessage = error.response.data.error;
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    toast.error(errorMessage);
  } finally {
    setSaving(false);
  }
};
  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;
    
    if (!employeeId) {
      console.error("Employee ID not found in session storage");
      return;
    }

    setLoading(true);
    try {
      // Fetch all dropdown options in parallel
      const [
        currencyResponse,
        projectGroupResponse,
        customerResponse,
        commercialResponse,
        businessGroupResponse,
        practiceResponse,
        projectSponsorResponse,
        lifeCycleResponse,
        projectSizeUnitResponse,
        projectStatusResponse
      ] = await Promise.allSettled([
        AxiosInstance1.get(`/api/InitiativeConversion/GetCurrencyCodes?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetProjectGroup?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetCostomerDetails?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetCommercial?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetBusinessGroup?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetPractice?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetProjectSponsor?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetProjectLifeCycle?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetProjectSizeUnit?userID=${employeeId}`),
        AxiosInstance1.get(`/api/InitiativeConversion/GetProjectInitiated?userID=${employeeId}`)
      ]);

      // Process all dropdown options
      if (currencyResponse.status === 'fulfilled' && currencyResponse.value?.data?.data?.data?.CurrencyCodes?.length > 0) {
        const currencyItems = [
          { key: "0", text: "Select Currency" },
          ...currencyResponse.value.data.data.data.CurrencyCodes
            .filter(item => item.currencyCode)
            .map(item => ({
              key: item.currencyID.toString(),
              text: item.currencyCode.trim()
            }))
        ];
        setCurrencyOptions(currencyItems);
      }
      else {
      // Always ensure at least the default option exists
      setCurrencyOptions([{ key: "0", text: "Select Currency" }]);
    }

      if (projectGroupResponse.status === 'fulfilled' && projectGroupResponse.value?.data?.data?.data?.ProjectGroup?.length > 0) {
        const projectGroupItems = [
          { key: "0", text: "Select Project Group" },
          ...projectGroupResponse.value.data.data.data.ProjectGroup
            .filter(item => item.projectGroupName)
            .map(item => ({
              key: item.projectGroupID.toString(),
              text: item.projectGroupName.trim()
            }))
        ];
        setProjectGroupOptions(projectGroupItems);
      }
        else {
      // Always ensure at least the default option exists
      setProjectGroupOptions([{ key: "0", text: "Select Project Group" }]);
    }

      if (customerResponse.status === 'fulfilled' && customerResponse.value?.data?.data?.data?.Customerdropdown?.length > 0) {
        const customerItems = [
          { key: "0", text: "Select Customer" },
          ...customerResponse.value.data.data.data.Customerdropdown
            .filter(item => item.customerName)
            .map(item => ({
              key: item.customer.toString(),
              text: item.customerName.trim()
            }))
        ];
        setCustomerOptions(customerItems);
      }
       else {
      // Always ensure at least the default option exists
      setCustomerOptions([{ key: "0", text: "Select Customer" }]);
    }

      //  Fixed commercial options processing
      if (commercialResponse.status === 'fulfilled' && commercialResponse.value?.data?.data?.data?.Commercialdropdown?.length > 0) {
        const commercialItems = [
          { key: "0", text: "Select Commercial Details" },
          ...commercialResponse.value.data.data.data.Commercialdropdown
            .filter(item => item.nodeLabel)
            .map(item => ({
              key: item.contractTypeID.toString(),
              text: item.nodeLabel.trim()
            }))
        ];
        console.log("Commercial Options loaded:", commercialItems);
        setCommercialOptions(commercialItems);
      }
       else {
      // Always ensure at least the default option exists
      setCommercialOptions([{ key: "0", text: "Select Commercial Details" }]);
    }

      if (businessGroupResponse.status === 'fulfilled' && businessGroupResponse.value?.data?.data?.data?.BusinessGroups?.length > 0) {
        const businessGroupItems = [
          { key: "0", text: "Select Business Group" },
          ...businessGroupResponse.value.data.data.data.BusinessGroups
            .filter(item => item.businessGroup)
            .map(item => ({
              key: item.businessGroupID.toString(),
              text: item.businessGroup.trim()
            }))
        ];
        setBusinessGroupOptions(businessGroupItems);
      }
        else {
      // Always ensure at least the default option exists
      setBusinessGroupOptions([{ key: "0", text: "Select Business Group" }]);
    }

      if (practiceResponse.status === 'fulfilled' && practiceResponse.value?.data?.data?.data?.Practice?.length > 0) {
        const practiceItems = [
          { key: "0", text: "Select Practice" },
          ...practiceResponse.value.data.data.data.Practice
            .filter(item => item.projectType)
            .map(item => ({
              key: item.projectType.toString(),
              text: item.projectType.trim()
            }))
        ];
        setPracticeOptions(practiceItems);
      }
       else {
      // Always ensure at least the default option exists
      setPracticeOptions([{ key: "0", text: "Select Practice" }]);
    }

      if (projectSponsorResponse.status === 'fulfilled' && projectSponsorResponse.value?.data?.data?.data?.ProjectSponsor?.length > 0) {
        const projectSponsorItems = [
          { key: "0", text: "Select Project Sponsor" },
          ...projectSponsorResponse.value.data.data.data.ProjectSponsor
            .filter(item => item.fundingOrganizationName)
            .map(item => ({
              key: item.fundingOrganizationID.toString(),
              text: item.fundingOrganizationName.trim()
            }))
        ];
        setProjectSponsorOptions(projectSponsorItems);
      }
       else {
      // Always ensure at least the default option exists
      setProjectSponsorOptions([{ key: "0", text: "Select Project Sponsor" }]);
    }

      if (lifeCycleResponse.status === 'fulfilled' && lifeCycleResponse.value?.data?.data?.data?.ProjectLifeCycles?.length > 0) {
        const lifeCycleItems = [
          { key: "0", text: "Select Life Cycle" },
          ...lifeCycleResponse.value.data.data.data.ProjectLifeCycles
            .filter(item => item.projectLifeCycle)
            .map(item => ({
              key: item.projectLifeCycleID.toString(),
              text: item.projectLifeCycle.trim()
            }))
        ];
        setLifeCycleOptions(lifeCycleItems);
      }
      else {
      // Always ensure at least the default option exists
      setLifeCycleOptions([{ key: "0", text: "Select Life Cycle" }]);
    }

      if (projectSizeUnitResponse.status === 'fulfilled' && projectSizeUnitResponse.value?.data?.data?.data?.ProjectSizeUnits?.length > 0) {
        const projectSizeUnitItems = [
          { key: "0", text: "Select Project Size Unit" },
          ...projectSizeUnitResponse.value.data.data.data.ProjectSizeUnits
            .filter(item => item.projectSizeUnit)
            .map(item => ({
              key: item.projectSizeUnitID.toString(),
              text: item.projectSizeUnit.trim()
            }))
        ];
        setProjectSizeUnitOptions(projectSizeUnitItems);
      }
       else {
      // Always ensure at least the default option exists
      setProjectSizeUnitOptions([{ key: "0", text: "Select Project Size Unit" }]);
    }

      if (
        projectStatusResponse.status === 'fulfilled' &&
        projectStatusResponse.value?.data?.data?.data?.ProjectInitiated?.length > 0
      ) {
        const projectStatusItems = [
          { key: "0", text: "Select Project Status" },
          ...projectStatusResponse.value.data.data.data.ProjectInitiated
            .filter(item => item.projectStatus)
            .map(item => ({
              key: item.projectStatusID.toString(),
              text: item.projectStatus.trim()
            }))
        ];

        setProjectStatusOptions(projectStatusItems);

        //  Auto-select 'Initiated'
        const initiatedItem = projectStatusItems.find(item => item.text === "Initiated");
        if (initiatedItem) {
          setFormValues(prev => ({
            ...prev,
            projectStatusID: initiatedItem.key
          }));
        }
      } else {
        setProjectStatusOptions([{ key: "0", text: "Select Project Status Available" }]);
      }

    } catch (error) {
      console.error("Error fetching dropdown options:", error);
      toast.error("Error loading dropdown options. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  // Fetch Location options when Business Group is selected
  const fetchLocationOptions = async (businessGroupID) => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;
    
    if (!employeeId || !businessGroupID || businessGroupID === "0") {
      setLocationOptions([{ key: "0", text: "Select Organization Unit" }]);
      return;
    }

    try {
      const locationResponse = await AxiosInstance1.get(
        `/api/InitiativeConversion/GetLocation?userID=${employeeId}&BusinessGroupID=${businessGroupID}`
      );
      if (locationResponse?.data?.data?.data?.Locationdropdown?.length > 0) {
        const locationDropdown = locationResponse.data.data.data.Locationdropdown;

        const locationItems = locationDropdown.map(item => ({
          key: item.ouPoolID?.toString() || "0",
          text: item.location || "Unknown"
        }));

        setLocationOptions(locationItems);
      }

    } catch (error) {
      console.error("Error fetching location options:", error);
      setLocationOptions([{ key: "0", text: "Select Organization Unit" }]);
    }
  };
const handleBusinessGroupChange = (event, option) => {
  const selectedBU = option?.key || "0";

  setFormValues((prev) => ({
    ...prev,
    businessGroupID: selectedBU,
    locationID: "",

    // Reset Duration & Work Hrs if BU is de-selected
    ...(selectedBU === "0" || selectedBU === "" ? {
      expectedDuration: "0",
      estimatedEfforts: "0"
    } : {})
  }));

  if (selectedBU !== "0") {
    fetchLocationOptions(selectedBU);
  } else {
    setLocationOptions([{ key: "0", text: "Select Organization Unit" }]);
  }
};

  useEffect(() => {
    if (open) {
      fetchDropdownOptions();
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

  useEffect(() => {
    const fetchWorkHours = async () => {
      const { expectedStartDate, expectedEndDate, locationID, projectID } = formValues;

      if (!expectedStartDate || !expectedEndDate || !locationID || locationID === "0") return;

      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId;
      try {
        const formatToUTCDateString = (date) => {
          const d = new Date(date);
          const utcDate = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
          return utcDate.toISOString(); // Always gives UTC midnight
        };
        const response = await AxiosInstance1.get(`/api/InitiativeConversion/GetConvertToProjectWorkHrs`, {
          params: {
            intProjectID: projectID || 0,
            // startDate: normalizeDateToMidnight(expectedStartDate),
            // endDate: normalizeDateToMidnight(expectedEndDate),
            startDate: formatToUTCDateString(expectedStartDate),
            endDate: formatToUTCDateString(expectedEndDate),

            intEmpID: employeeId,
            intOU: locationID
          }
        });

        const workData = response?.data?.data?.data?.WorkingHoursEntity?.[0];
        if (workData) {
          // setFormValues(prev => ({
          //   ...prev,
          //   expectedDuration: workData.days?.toString() || "0",
          //   estimatedEfforts: workData.workingHours?.toString() || "0"
          // }));
          const estimatedEffort = workData.workingHours?.toString() || "0";

          // Check if it's a decimal value
          // if (estimatedEffort.includes(".")) {
          //   toast.error("Work (hrs) should be positive integer value.");
          // }

          setFormValues(prev => ({
            ...prev,
            expectedDuration: workData.days?.toString() || "0",
            estimatedEfforts: estimatedEffort
          }));

        }
      } catch (error) {
        console.error("Error fetching work hours:", error);
        toast.error("Failed to calculate duration and hours.");
      }

    };

    fetchWorkHours();
  }, [formValues.expectedStartDate, formValues.expectedEndDate, formValues.locationID]);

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
            {isEditMode ? "Update Project" : "Convert to Project"}
          </Typography>

          <Pivot onLinkClick={handlePivotChange} selectedKey={selectedKey}>
            <PivotItem headerText="Details" itemKey="projGroupDetls">
              <Stack tokens={{ childrenGap: 10 }} horizontal horizontalAlign='end'>
                
                  {/* {canEdit && ( */}
                   {/* {((isEditMode && canEdit) || (!isEditMode && canAdd)) && ( */}
                     {canAdd && canEdit && (
                    <PrimaryButton 
                  disabled={loading || saving}
                  onClick={() => {
                    if (validateForm()) {
                      handleSave();
                    }
                  }}
                >
                  {saving ? (isEditMode ? "Updating..." : "Saving...") : (isEditMode ? "Update" : "Save")}
                </PrimaryButton>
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

              {/* Form fields */}
              <div className="row mb-1 mt-2">
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Abbreviated Name  </label>
                    <TextField
                      id="shortJobTitle"
                      name="shortJobTitle"
                      placeholder="Enter Abbreviated Name"
                      value={formValues.shortJobTitle}
                      onChange={handleInputChange}
                    />
                  </div>
                </div> 
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Project Name  </label>
                    <TextField
                      id="projectName"
                      name="projectName"
                      placeholder="Enter Project Name (max-50 char)"
                      value={formValues.projectName}
                      // onChange={handleInputChange}
                       onChange={(event) => {
                        const value = event.target.value;
                        //  Only allow value if it’s 50 characters or fewer
                        if (value.length <= 50) {
                          setFormValues(prev => ({
                            ...prev,
                            projectName: value
                          }));
                        }
                      }}
                    />
                  </div>
                </div>
                 <div class="col-sm-4 mb-3">
                         <div class="row ">
                             <label class=" required">Number of Resources : </label>
                             {/* <Dropdown
                               placeholder="Select resource number"
                               options={ProjectSet}
                               styles={{ dropdown: { width: "100%" } }}
                             /> */}
                             {/* <TextField
                             id="ChecklistItem"
                             name="ChecklistItem"
                             placeholder="5"
                             value={formValues.ChecklistItem}
                             onChange={handleInputChange}
                             // styles={fieldStyle}
                           /> */}
                            <TextField
                      id="noresours"
                      name="noresours"
                      placeholder="Enter Number of Resources"
                      value={formValues.noresours}
                      onChange={handleInputChange}
                      onKeyPress={(e) => {
                        if (!/^\d$/.test(e.key)) e.preventDefault();
                      }}
                      // inputProps={{ maxLength: 10 }}
                    />
                           </div>
             
                       </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Description  </label>
                    <TextField
                      id="description"
                      name="description"
                      placeholder="Enter Description"
                      value={formValues.description}
                      onChange={handleInputChange}
                      multiline
                      rows={2}
                    />
                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Project Group  </label>
                    <Dropdown
                      id="projectGroupID"
                      placeholder="Select Project Group"
                      options={projectGroupOptions}
                      selectedKey={formValues.projectGroupID}
                      onChange={(event, option) => {
                        setFormValues((prev) => ({
                          ...prev,
                          projectGroupID: option?.key || ""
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
                    <div className="col-sm-8 mt-3">
                      <label className=""> </label>
                      <Label htmlFor="billable" className="d-inline">
                        Billable 
                      </Label>
                      <input 
                        id="billable" 
                        type="checkbox" 
                        className="ms-2"
                        checked={formValues.billable}
                        onChange={() => handleCheckboxChange('billable')}
                      />
                    </div>
                  </div>
                </div>
                <hr></hr>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Customer  </label>
                    <Dropdown
                      id="customerID"
                      placeholder="Select Customer"
                      options={customerOptions}
                      selectedKey={formValues.customerID}
                      onChange={(event, option) => {
                        setFormValues((prev) => ({
                          ...prev,
                          customerID: option?.key || ""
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
                    <label className="required">Commercial Details  </label>
                    
                    <Dropdown
                      id="contractTypeID"
                      placeholder="Select Commercial Details"
                      options={commercialOptions}
                      selectedKey={formValues.contractTypeID}
                      onChange={(event, option) => {
                        setFormValues((prev) => ({
                          ...prev,
                          contractTypeID: option?.key?.toString() || "0"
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
                <div className="col-sm-4 mb-3"></div>
                
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Start Date  </label>
                    <DatePicker
                      id="expectedStartDate"
                      placeholder="Select Start Date"
                      ariaLabel="Select Start Date"
                      value={formValues.expectedStartDate}
                      onSelectDate={(date) => handleDateChange(date, "expectedStartDate")}
                      styles={fieldStyle}
                    />
                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">End Date  </label>
                    <DatePicker
                      id="expectedEndDate"
                      placeholder="Select End Date"
                      ariaLabel="Select End Date"
                      value={formValues.expectedEndDate}
                      onSelectDate={(date) => handleDateChange(date, "expectedEndDate")}
                      styles={fieldStyle}
                    />  
                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Work (hrs)  </label>
                    <TextField
                      id="estimatedEfforts"
                      name="estimatedEfforts"
                      placeholder="Enter Work (hrs)"
                      value={formValues.estimatedEfforts}
                      onChange={handleInputChange}
                      // type="number"
                       onKeyPress={(e) => {
                        if (!/^\d$/.test(e.key)) e.preventDefault();
                      }}
                    /> 
                  </div>
                </div>
                
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Project Value  </label>
                    <TextField
                      id="contractValue"
                      name="contractValue"
                      placeholder="Enter Project Value"
                      value={formValues.contractValue}
                      onChange={(event) => {
                        const value = event.target.value;

                        // Allow clearing the field
                        if (value === "") {
                          setFormValues(prev => ({ ...prev, contractValue: "" }));
                          return;
                        }

                        // Restrict to digits only and max 10 characters
                        const regex = /^[0-9]{0,10}$/;
                        if (regex.test(value)) {
                          setFormValues(prev => ({ ...prev, contractValue: value }));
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
      
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Project Currency </label>
                    <Dropdown
                      id="billingCurrencyID"
                      placeholder="Select Project Currency"
                      options={currencyOptions}
                      selectedKey={formValues.billingCurrencyID}
                      onChange={(event, option) => {
                        setFormValues((prev) => ({
                          ...prev,
                          billingCurrencyID: option?.key || ""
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
                    <label className="required">Duration Days  </label>
                    <TextField
                      id="expectedDuration"
                      name="expectedDuration"
                      placeholder="Enter Duration Days"
                      value={formValues.expectedDuration}
                      onChange={handleInputChange}
                      type="number"
                       disabled={true} // Make this field uneditable
                    /> 
                  </div>
                </div>
                <hr></hr>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Business Group  </label>               
                    <Dropdown
                      id="businessGroupID"
                      placeholder="Select Business Group"
                      options={businessGroupOptions}
                      selectedKey={formValues.businessGroupID}
                      onChange={handleBusinessGroupChange}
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
                    <label className="required">Organization Unit  </label>
           
                    <Dropdown
                      id="locationID"
                      placeholder="Select Organization Unit"
                      options={locationOptions}
                      selectedKey={formValues.locationID}
                      onChange={(event, option) => {
                        const newLocationID = option?.key || "";

                        setFormValues((prev) => ({
                          ...prev,
                          locationID: newLocationID,
                          // Reset work hours and duration if OU is removed
                          ...(newLocationID === "0" || newLocationID === "" ? {
                            expectedDuration: "0",
                            estimatedEfforts: "0"
                          } : {})
                        }));
                      }}
                      disabled={!formValues.businessGroupID || formValues.businessGroupID === "0"}
                      styles={{
                        dropdown: { width: "100%" },
                        callout: { zIndex: 1500, maxHeight: '200px' }
                      }}
                    />

                  </div>
                </div>
                 <div className="col-sm-4 mb-3"> </div>
                                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="required">Practice Template  </label>
                    <Dropdown
                      id="projectType"
                      placeholder="Select Practice"
                      options={PracticeOptions}
                      selectedKey={formValues.projectType}
                      onChange={async (event, option) => {
                        const selectedPractice = option?.key || "";

                        setFormValues((prev) => ({
                          ...prev,
                          projectType: selectedPractice,
                          projectTypes: "" // Clear previous project type until fetched
                        }));

                        if (selectedPractice) {
                          try {
                            const response = await AxiosInstance1.get(`/api/InitiativeConversion/GetProjectTypeForPractice?strPractice=${selectedPractice}`);

                            const projectTypeValue = response?.data?.data?.data?.Practice?.[0]?.projectType || "";

                            setFormValues((prev) => ({
                              ...prev,
                              projectTypes: projectTypeValue
                            }));
                          } catch (error) {
                            console.error("Error fetching project type:", error);
                            toast.error("Failed to fetch Project Type for selected Practice.");
                          }
                        }
                      }}
                      styles={{
                        dropdown: { width: "100%" },
                        callout: { zIndex: 1500, maxHeight: '200px' }
                      }}
                    />


                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Project Type  </label>
                    <TextField
                      id="projectTypes"
                      name="projectTypes"
                      placeholder="Enter Project Type"
                      value={formValues.projectTypes}
                      onChange={handleInputChange}
                      disabled={true} // Make this field uneditable
                    /> 
                  </div>
                </div>
                <div className="col-sm-4 mb-3"></div>
                <hr></hr>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Project Sponsor  </label>
                    <Dropdown
                      id="fundingOrganizationID"
                      placeholder="Select Project Sponsor"
                      options={projectSponsorOptions}
                      selectedKey={formValues.fundingOrganizationID}
                      onChange={(event, option) => {
                        setFormValues((prev) => ({
                          ...prev,
                          fundingOrganizationID: option?.key || ""
                        }));
                      }}
                      styles={{
                        dropdown: { width: "100%" },
                        callout: { zIndex: 1500, maxHeight: '200px' }
                      }}
                    />  
                  </div>
                </div>
               
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Life Cycle  </label>
                    <Dropdown
                      id="lifeCycleID"
                      placeholder="Select Life Cycle"
                      options={LifeCycleOptions}
                      selectedKey={formValues.lifeCycleID}
                      onChange={(event, option) => {
                        setFormValues((prev) => ({
                          ...prev,
                          lifeCycleID: option?.key || ""
                        }));
                      }}
                      styles={{
                        dropdown: { width: "100%" },
                        callout: { zIndex: 1500, maxHeight: '200px' }
                      }}
                    />  
                  </div>
                </div>
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Project Size  </label>
                    <TextField
                      id="projectSize"
                      name="projectSize"
                      placeholder="Enter Project Size"
                      value={formValues.projectSize}
                      onChange={(event) => {
                        const value = event.target.value;

                        // Allow clearing the field
                        if (value === "") {
                          setFormValues(prev => ({ ...prev, projectSize: "" }));
                          return;
                        }

                        // Restrict to digits only and max 8 characters
                        const regex = /^[0-9]{0,8}$/;
                        if (regex.test(value)) {
                          setFormValues(prev => ({ ...prev, projectSize: value }));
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
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Project Size Unit  </label>
                    <Dropdown
                      id="projectSizeUnitID"
                      placeholder="Select Project Size Unit"
                      options={ProjectSizeUnitOptions}
                      selectedKey={formValues.projectSizeUnitID}
                    />   
                  </div>
                </div>
                
                <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Proposal Reference  </label>
                    {/* <TextField
                      id="proposalNo"
                      name="proposalNo"
                      placeholder="Enter Proposal Reference"
                      value={formValues.proposalNo}
                      onChange={handleInputChange}
                    />  */}
                    <TextField
                      id="proposalNo"
                      name="proposalNo"
                      placeholder="Enter Proposal Reference (max-25 char)"
                      value={formValues.proposalNo}
                      // onChange={handleInputChange}
                      // inputProps={{ maxLength: 25 }}
                      onChange={(event) => {
                        const value = event.target.value;
                        //  Only allow value if it’s 25 characters or fewer
                        if (value.length <= 25) {
                          setFormValues(prev => ({
                            ...prev,
                            proposalNo: value
                          }));
                        }
                      }}
                    />

                  </div>
                </div>
                    <div className="col-sm-4 mb-3">
                  <div className="row ">
                    <label className="">Project Status  </label>
                    <Dropdown
                      id="projectStatusID"
                      placeholder="Select Project Status"
                      options={ProjectStatusOptions}
                      selectedKey={formValues.projectStatusID}
                      disabled={true}  //  Make dropdown uneditable
                      styles={{
                        dropdown: { width: "100%" },
                        callout: { zIndex: 1500, maxHeight: '200px' }
                      }}
                    />

                  </div>
                </div>
                
                <hr></hr>
                
              </div>
            </PivotItem>
          </Pivot>
        </Box>
      </Drawer>
    </>
  );
};

export default Convert_Project_Drawer;