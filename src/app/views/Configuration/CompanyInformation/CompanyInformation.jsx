import React, { useState, useEffect } from "react";
import { Label, PrimaryButton, Stack, Dropdown, TextField, DatePicker } from "@fluentui/react";
import { Box, Typography, Tooltip } from "@mui/material";
import { toast } from 'react-toastify';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import config from './CompanyInformationConfig';
import LogoUploadDrawer from './LogoUploadDrawer';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";

// Added by Gauri for Role Access on 13 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
import { Table } from "react-bootstrap";

const CompanyInformation = () => {
  const [formData, setFormData] = useState({
    companyName: "",
    shortCompanyName: "",
    address: "",
    city: "",
    state: "",
    country: "",
    zipCode: "",
    email: "",
    dateFormatID: "",
    allowedLoginIDForMultipleLogOns: "",
    inputDateFormat: "",
    navigationFrameHeight: "",
    financialYearStart: null,
    financialYearEnd: null,
    weekDays: "",
    noOfUsers: "",
    hoursPerDay: "4.0",
    licenseType: "",
    installationType: "",
    productVersion: ""
  });

  const [companyInfoID, setCompanyInfoID] = useState(null);
  const [logoData, setLogoData] = useState([]);
  const [isLogoDrawerOpen, setIsLogoDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dateFormatOptions, setDateFormatOptions] = useState([]);
  const [inputDateFormatOptions, setInputDateFormatOptions] = useState([]);
  const [loginOptions, setLoginOptions] = useState([]);

  // Added by Gauri for Role Access on 05 Sep 2025
  const tagId = tagMappings["Company Information"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  const LogoTabPermission = getViewOptions?.[1] || {};
  const { a: canLogoAdd, e: canLogoEdit, d: canLogoDelete, v: canLogoView } = LogoTabPermission;
  const hasLogoTabPermission = canLogoAdd || canLogoEdit || canLogoDelete || canLogoView;

  // Helper function to format date to DD/MM/YYYY
  const formatDate = (dateString) => {
    if (!dateString) return '';

    try {
      // Handle different date formats
      let date;
      if (typeof dateString === 'string') {
        // If it's already in DD/MM/YYYY format, return as is
        if (dateString.includes('/') && dateString.split('/').length === 3) {
          return dateString;
        }
        // Parse ISO date or other formats
        date = new Date(dateString);
      } else {
        date = new Date(dateString);
      }

      if (isNaN(date.getTime())) return dateString; // Return original if invalid

      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();

      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString; // Return original if error
    }
  };

  // Added by Gauri to format date on 13-09-2025
  const formatDateToISODateOnly = (date) => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}T00:00:00`;  // always midnight
  };

  const isValidEmail = (email) => {
    // Basic email regex (covers most cases)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  // Load company information on component mount
  useEffect(() => {
    loadCompanyInfo();
    loadDateFormatOptions();
    loadLoginOptions();
  }, []);

  // Load logo data when companyInfoID is available
  useEffect(() => {
    if (companyInfoID) {
      loadLogoData();
    }
  }, [companyInfoID]);

  const loadCompanyInfo = async () => {
    try {
      setLoading(true);
      const response = await AxiosInstance1.get(config.api.getCompanyInfo, {
        params: { companyInfoID: 1 } // Assuming we always get the first company info
      });

      console.log("Company Info API Response:", response.data);

      if (response.data && response.data.data && response.data.data.CompanyInfoEntity && response.data.data.CompanyInfoEntity.length > 0) {
        const data = response.data.data.CompanyInfoEntity[0]; // Get first item from array
        console.log("Company Info Data:", data);

        setCompanyInfoID(data.companyInfoID || 1);
        const newFormData = {
          companyName: data.companyName || "",
          shortCompanyName: data.shortCompanyName || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          country: data.country || "",
          zipCode: data.zipCode || "",
          email: data.email || "",
          dateFormatID: data.dateFormatID ? data.dateFormatID.toString() : "",
          allowedLoginIDForMultipleLogOns: data.allowedLoginIDForMultipleLogOns ? data.allowedLoginIDForMultipleLogOns.toString() : "",
          inputDateFormat: data.inputDateFormat || "",
          navigationFrameHeight: data.navigationFrameHeight ? data.navigationFrameHeight.toString() : "",
          financialYearStart: data.financialYearStart ? new Date(data.financialYearStart) : null,
          financialYearEnd: data.financialYearEnd ? new Date(data.financialYearEnd) : null,
          weekDays: data.weekDays || "",
          hoursPerDay: data.hoursPerDay || "4.0",
          noOfUsers: data.noOfUsers ? data.noOfUsers.toString() : "",
          licenseType: data.licenseType || "",
          installationType: data.installationType || "",
          productVersion: data.productVersion || ""
        };

        console.log("Setting form data:", newFormData);
        setFormData(newFormData);
      } else {
        console.log("No company info data found in response");
      }
    } catch (error) {
      console.error("Error loading company info:", error);
      toast.error("Failed to load company information");
    } finally {
      setLoading(false);
    }
  };

  const loadLogoData = async () => {
    try {
      const response = await AxiosInstance1.get(config.api.getCompanyInfoFile, {
        params: { companyInfoID: companyInfoID }
      });

      console.log("Logo Data API Response:", response.data);

      if (response.data && response.data.data) {
        // Handle different possible response structures
        let logoListData = [];

        if (Array.isArray(response.data.data)) {
          logoListData = response.data.data;
        } else if (response.data.data.CompanyInfoFileEntity && Array.isArray(response.data.data.CompanyInfoFileEntity)) {
          logoListData = response.data.data.CompanyInfoFileEntity;
        } else if (response.data.data.logoList && Array.isArray(response.data.data.logoList)) {
          logoListData = response.data.data.logoList;
        }

        const logoList = logoListData.map((item, index) => ({
          srno: index + 1,
          // fileName: item.originalFileName || item.fileName || "Unknown",
          fileName: (
            <a
              href="#"
              style={{ color: "#0a58ca", textDecoration: "underline" }}
              onClick={(e) => {
                e.preventDefault();
                handleFileDownload(item.companyInfoID); // 👈 custom function
              }}
            >
              {item.originalFileName || item.fileName || "Unknown"}
            </a>
          ),
          fileSize: item.fileSize || "0",
          attachedBy: item.attachedBy || "Unknown",
          attachedDate: formatDate(item.attachedDate) || formatDate(new Date()),
          description: item.description || ""
        }));

        console.log("Processed Logo List:", logoList);
        setLogoData(logoList);
      } else {
        console.log("No logo data found in response");
        setLogoData([]);
      }
    } catch (error) {
      console.error("Error loading logo data:", error);
      setLogoData([]);
      // Don't show error toast for logo data as it might not exist initially
    }
  };

  const handleFileDownload = async (companyInfoID, fileName = "download.png") => {
    try {
      const response = await AxiosInstance1.get(
        `/api/CompanyInformation/DownloadCompanyAttachment?companyInfoID=${companyInfoID}`,
        {
          responseType: "arraybuffer", // safer for binary
        }
      );

      // detect mime type (fallback to png if missing)
      const contentType = response.headers["content-type"] || "";
      // if (!contentType.includes("image/png") && !contentType.includes("image/jpeg")) {
      //   toast.error("Only JPG and PNG image downloads are allowed.");
      //   return;
      // }

      // create blob with correct type
      const blob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(blob);

      // create download link
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName); // keep extension from API/fileName
      document.body.appendChild(link);
      link.click();

      // cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("File download error:", error);
      toast.error("Failed to download image. Please try again.");
    }
  };


  const loadDateFormatOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;

      const response = await AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
        params: {
          FieldName: "INI_DateFormatID",
          userID: userID
        }
      });

      const list = response.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mapped = list.map(item => ({
        key: item.id,
        text: item.name
      }));
      setDateFormatOptions(mapped);

      const responseInput = await AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
        params: {
          FieldName: "INI_InputDateFormat",
          userID: userID
        }
      });

      const listInput = responseInput.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mappedInput = listInput.map(item => ({
        key: item.id,
        text: item.name
      }));
      setInputDateFormatOptions(mappedInput);
    } catch (error) {
      console.error("Error loading date format options:", error);
    }
  };

  const loadLoginOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;

      const response = await AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
        params: {
          FieldName: "INI_MultiLogOn",
          userID: userID
        }
      });

      const list = response.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mapped = list.map(item => ({
        key: item.id,
        text: item.name
      }));
      setLoginOptions(mapped);
    } catch (error) {
      console.error("Error loading login options:", error);
    }
  };

  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;

    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  // Handle decimal input for hours per day
  const handleDecimalInputChange = (e) => {
    const { name, value } = e.target;
    // Allow only numbers and one decimal point
    const decimalValue = value.replace(/[^0-9.]/g, "");
    // Ensure only one decimal point
    const parts = decimalValue.split('.');
    const finalValue = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : decimalValue;

    setFormData((prev) => ({
      ...prev,
      [name]: finalValue
    }));
  };

  // utils.js or inside the component
  const handleNumericInputChange = (e) => {
    const { name, value } = e.target;
    const numericValue = value.replace(/[^0-9]/g, "");

    setFormData((prev) => ({
      ...prev,
      [name]: numericValue
    }));
  };

  const handleDateChange = (date, fieldName) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: date
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      // Validate required fields
      if (!formData.companyName.trim()) {
        toast.error("Company Name should not left blank");
        return;
      }
      if (!formData.shortCompanyName.trim()) {
        toast.error("Company Short Name should not left blank");
        return;
      }
      // if (!formData.dateFormatID) {
      //   toast.error("Date Format should not left blank");
      //   return;
      // }
      // if (!formData.allowedLoginIDForMultipleLogOns) {
      //   toast.error("Allowed Login For Multiple Log On should not left blank");
      //   return;
      // }
      if (!formData.navigationFrameHeight) {
        toast.error("Navigation Frame Height should not left blank");
        return;
      }
      if (!formData.financialYearStart) {
        toast.error("Financial Year Start Date should not left blank");
        return;
      }
      if (!formData.financialYearEnd) {
        toast.error("Financial Year End Date should not left blank");
        return;
      }
      if (!formData.weekDays) {
        toast.error("Week Days should not left blank");
        return;
      }
      if (!formData.hoursPerDay) {
        toast.error("Hours Per Day should not left blank");
        return;
      }
      // if (formData.zipCode < 1) {
      //   toast.error("The value of 'Zip' should not be less than 1.");
      //   return;
      // }

      if (!isValidEmail(formData.email)) {
        toast.error("Please enter a valid Email ID");
        return;
      }

      if (formData.navigationFrameHeight < 0) {
        toast.error("Please enter only positive Integer");
        return;
      }

      if ((formData.financialYearEnd) < (formData.financialYearStart)) {
        toast.error("Financial Year End Date should not be less than Financial Year Start Date.");
        return;
      }

      if (formData.navigationFrameHeight < 5 || formData.navigationFrameHeight > 400) {
        toast.error("The value of 'Navigation Frame Height' should be in the range of (5-400).");
        return;
      }

      if (formData.weekDays < 1 || formData.weekDays > 7) {
        toast.error("The value of 'Week Days' should be in the range of (1-7).");
        return;
      }
      if (parseFloat(formData.hoursPerDay) < 1 || parseFloat(formData.hoursPerDay) > 24) {
        toast.error("The value of 'Hours Per Day' should be in the range of (1-24).");
        return;
      }

      const params = {
        companyInfoID: companyInfoID || 1,
        companyName: formData.companyName,
        shortCompanyName: formData.shortCompanyName,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        zipCode: formData.zipCode,
        email: formData.email,
        dateFormatID: formData.dateFormatID,
        allowedLoginIDForMultipleLogOns: formData.allowedLoginIDForMultipleLogOns,
        inputDateFormat: formData.inputDateFormat,
        navigationFrameHeight: formData.navigationFrameHeight,
        // financialYearStart: formData.financialYearStart ? formData.financialYearStart.toISOString() : null,
        // financialYearEnd: formData.financialYearEnd ? formData.financialYearEnd.toISOString() : null,
        financialYearStart: formData.financialYearStart ? formatDateToISODateOnly(formData.financialYearStart) : null,
        financialYearEnd: formData.financialYearEnd ? formatDateToISODateOnly(formData.financialYearEnd) : null,
        weekDays: formData.weekDays,
        hoursPerDay: formData.hoursPerDay
      };

      const response = await AxiosInstance1.put(config.api.updateCompanyInfo, null, { params });

      if (response && (response.status === 200 || response.status === 201)) {
        toast.success("Company information updated successfully");
        await loadCompanyInfo(); // Reload data
      } else {
        toast.error("Failed to update company information");
      }
    } catch (error) {
      console.error("Error saving company info:", error);
      toast.error("Error updating company information: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogoData();
  }, []);

  const handleLogoUploadSuccess = () => {
    loadLogoData(); // Reload logo data after successful upload
  };

  const fieldStyle = {
    width: "100%",
    minHeight: "36px"
  };

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px"
    }
  };

  const alignRight = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px",
      alignSelf: "flex-end"
    }
  };

  const alignCenter = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px",
      alignSelf: "center"
    }
  };

  return (
    <div className="p-3">
      {/* Added by Gauri for Role Access on 13 Sep 2025 */}
      {!hasAnyPermission ? (
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <div className="container mt-2">
            {/* Header */}
            <Box display="flex" justifyContent="end" alignItems="center">
              {/* <Typography variant="h6">Basic Details</Typography> */}
              {canEdit && (
                <PrimaryButton onClick={handleSave}> Save </PrimaryButton>
              )}
            </Box>

            {/* Mandatory indicator */}
            <Stack horizontalAlign='end' mb={2}>
              <Label>(<span style={{ color: "#F00" }}>*</span> Mandatory)</Label>
            </Stack>

            {/* Basic Details Form */}
            <div className="above-form-container">
              <Stack tokens={{ childrenGap: 15 }}>
                {/* Row 1: Company Name, Company Short Name */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="companyName" className="required">Company Name</Label>
                    <TextField
                      id="companyName"
                      name="companyName"
                      placeholder="Enter Company Name"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={400}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="shortCompanyName" className="required">Company Short Name</Label>
                    <TextField
                      id="shortCompanyName"
                      name="shortCompanyName"
                      placeholder="Enter Company Short Name"
                      value={formData.shortCompanyName}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={10}
                    />
                  </Stack.Item>
                </Stack>

                {/* Row 2: Address */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="address">Address</Label>
                    <TextField
                      id="address"
                      name="address"
                      placeholder="Enter Address"
                      value={formData.address}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={50}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="city">City</Label>
                    <TextField
                      id="city"
                      name="city"
                      placeholder="Enter City"
                      value={formData.city}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={30}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={alignCenter}>
                    <Label htmlFor="state">State</Label>
                    <TextField
                      id="state"
                      name="state"
                      placeholder="Enter State"
                      value={formData.state}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={30}
                    />
                  </Stack.Item>
                </Stack>

                {/* Row 3: City, State, Country */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={alignRight}>
                    <Label htmlFor="country">Country</Label>
                    <TextField
                      id="country"
                      name="country"
                      placeholder="Enter Country"
                      value={formData.country}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={30}
                    />
                  </Stack.Item>
                  {/* </Stack> */}

                  {/* Row 4: Zip Code, Email, Date Format */}
                  {/* <Stack horizontal tokens={{ childrenGap: 20 }} wrap> */}
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="zipCode">Zip Code</Label>
                    <TextField
                      id="zipCode"
                      name="zipCode"
                      placeholder="Enter Zip Code"
                      value={formData.zipCode}
                      // onChange={handleInputChange}
                      onChange={(e) => handleNumericInputChange(e, setFormData)}
                      styles={fieldStyle}
                      maxLength={10}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={alignCenter}>
                    <Label htmlFor="email">Email ID</Label>
                    <TextField
                      id="email"
                      name="email"
                      placeholder="Enter Email ID"
                      value={formData.email}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={50}
                    />
                  </Stack.Item>
                  {/* <Stack.Item grow styles={alignRight}>
                    <Label htmlFor="dateFormatID" className="required">Date Format</Label>
                    <Dropdown
                      id="dateFormatID"
                      placeholder="Select Date Format"
                      options={dateFormatOptions}
                      selectedKey={formData.dateFormatID}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                    />
                  </Stack.Item> */}
                </Stack>

                <hr />

                {/* Row 5: Number of users, Allowed Login */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="numberOfUsers">Number of users</Label>
                    <TextField
                      id="numberOfUsers"
                      name="numberOfUsers"
                      disabled
                      placeholder="Enter Number of Users"
                      value={formData.noOfUsers}
                      styles={fieldStyle}
                    />
                  </Stack.Item>
                  {/* <Stack.Item grow styles={alignCenter}>
                    <Label htmlFor="allowedLoginIDForMultipleLogOns">Allowed Login For Multiple Log On</Label>
                    <Dropdown
                      id="allowedLoginIDForMultipleLogOns"
                      placeholder="Select Login"
                      options={loginOptions}
                      selectedKey={formData.allowedLoginIDForMultipleLogOns}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                    />
                  </Stack.Item> */}
                </Stack>

                <hr />

                {/* Row 6: License Type, Installation Type, Product Version */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="licenseType">License Type</Label>
                    <TextField
                      id="licenseType"
                      name="licenseType"
                      disabled
                      placeholder="Enter License Type"
                      value={formData.licenseType}
                      styles={fieldStyle}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="installationType">Installation Type</Label>
                    <TextField
                      id="installationType"
                      name="installationType"
                      disabled
                      value={formData.installationType}
                      placeholder="Enter Installation Type"
                      styles={fieldStyle}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="productVersion">Product Version</Label>
                    <TextField
                      id="productVersion"
                      name="productVersion"
                      disabled
                      placeholder="Enter Product Version"
                      value={formData.productVersion}
                      styles={fieldStyle}
                    />
                  </Stack.Item>
                </Stack>

                {/* Row 7: Date Format, Navigation Frame Height, Financial Year Start Date */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  {/* <Stack.Item grow styles={alignRight}>
                    <Label htmlFor="inputDateFormat">Input Date Format</Label>
                    <Dropdown
                      id="inputDateFormat"
                      placeholder="Select Input Date Format"
                      options={inputDateFormatOptions}
                      selectedKey={formData.inputDateFormat}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                    />
                  </Stack.Item> */}
                  <Stack.Item grow styles={alignCenter}>
                    <Label htmlFor="navigationFrameHeight" className="required">Navigation Frame Height</Label>
                    <TextField
                      id="navigationFrameHeight"
                      name="navigationFrameHeight"
                      placeholder="Enter Navigation Frame Height"
                      value={formData.navigationFrameHeight}
                      // onChange={handleInputChange}
                      onChange={(e) => handleNumericInputChange(e, setFormData)}
                      styles={fieldStyle}
                      maxLength={15}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={alignRight}>
                    <Label htmlFor="financialYearStart" className="required">Financial Year Start Date</Label>
                    <DatePicker
                      id="financialYearStart"
                      placeholder="Select Start Date"
                      ariaLabel="Select Start Date"
                      value={formData.financialYearStart}
                      onSelectDate={(date) => handleDateChange(date, "financialYearStart")}
                      styles={fieldStyle}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="financialYearEnd" className="required">Financial Year End Date</Label>
                    <DatePicker
                      id="financialYearEnd"
                      placeholder="Select End Date"
                      ariaLabel="Select End Date"
                      value={formData.financialYearEnd}
                      onSelectDate={(date) => handleDateChange(date, "financialYearEnd")}
                      styles={fieldStyle}
                    />
                  </Stack.Item>
                </Stack>

                {/* Row 8: Financial Year End Date, Week Days, Hours Per Day */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={alignRight}>
                    <Label htmlFor="weekDays" className="required">Week Days</Label>
                    <TextField
                      id="weekDays"
                      name="weekDays"
                      placeholder="Enter Week Days"
                      value={formData.weekDays}
                      onChange={handleNumericInputChange}
                      styles={fieldStyle}
                      maxLength={8}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={alignRight}>
                    <Label htmlFor="hoursPerDay" className="required">Hours Per Day</Label>
                    <TextField
                      id="hoursPerDay"
                      name="hoursPerDay"
                      placeholder="Enter Hours"
                      value={formData.hoursPerDay}
                      onChange={handleDecimalInputChange}
                      styles={fieldStyle}
                      maxLength={15}
                    />
                  </Stack.Item>
                </Stack>
              </Stack>
            </div>


            {hasLogoTabPermission && (
              <>
                <hr />

                {/* Logo Section */}
                <Stack horizontal className="graybg" style={{ justifyContent: "space-between", alignItems: "center", width: "100%", padding: 2 }}>
                  <Stack horizontal>
                    <EmojiObjectsOutlinedIcon className="noteBG me-2 mt-1" />
                    <Typography variant="h6">Logo</Typography>
                  </Stack>
                  <Stack>
                    {canLogoAdd && (
                      <a href="javascript:;" onClick={() => setIsLogoDrawerOpen(true)} style={{ padding: 5 }}>
                        <UploadFileIcon style={{ fontSize: "16px" }} /> <span style={{ color: "#0a58ca", textDecoration: "underline" }}>Upload Logo</span>
                      </a>
                    )}
                  </Stack>
                </Stack>

                <Stack style={{ marginBottom: 10 }}>
                  {/* <Typography variant="body2" color="textSecondary">
                    The Logo will be displayed on the Login Page. For the logo, following specifications are
                    required (The image must be a GIF file with Size: Width 152px & Height 82px)
                  </Typography> */}
                  <p className="d-flex align-items-center mb-1" style={{ letterSpacing: "0.5px" }}>
                    <Tooltip title="Note">
                      <FontAwesomeIcon
                        icon={faLightbulb}
                        style={{
                          color: "#ffd024",
                          borderRadius: "50%",
                          padding: "5px",
                          fontSize: "20px",
                        }}
                      />
                    </Tooltip>
                    Note: The Logo will be displayed on the Login Page. For the logo, following specifications are
                    required (The image must be a PNG & JPG image file with Size: Width 152px & Height 82px)
                  </p>
                </Stack>

                <ConfigCrudTable
                  columns={config.tableColumns}
                  data={logoData}
                  emptyMessage="No logos uploaded yet"
                />

                {/* Logo Upload Drawer */}
                <LogoUploadDrawer
                  isOpen={isLogoDrawerOpen}
                  onClose={() => setIsLogoDrawerOpen(false)}
                  companyInfoID={companyInfoID}
                  onUploadSuccess={handleLogoUploadSuccess}
                />
              </>
            )}
          </div>
        </>
      )}
    </div >
  );
};

export default CompanyInformation;
