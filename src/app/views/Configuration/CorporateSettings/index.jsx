import React, { useState, useEffect } from "react";
import { Label, PrimaryButton, Stack, Dropdown, TextField, DatePicker, Checkbox } from "@fluentui/react";
import { Box, Typography } from "@mui/material";
import { toast } from 'react-toastify';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import config from './CorporateSettingsConfig';
import DefineTemplatesDrawer from './DefineTemplatesDrawer';
import "../../../style_custom.css";

// Added by Gauri for Role Access on 13 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const CorporateSettings = () => {
  const [formData, setFormData] = useState({
    maximumItemsToShowInList: "",
    maxQueryPageSize: "",
    showPasswordLinks: false,
    smtpServerPort: "",
    smtpServer: "",
    physicalDeletionOfDocuments: false,
    noOfGraphElements: "",
    cdbGraphHeight: "",
    dateFormatID: "",
    inputDateFormat: "",
    defaultPageData: "",
    isAllowEditingInWatchlist: false,
    isAllowedToInitiativeAutoActivate: false,
    calculate_Metric_FromDate: null,
    advocInitiativeDays: "",
    isWhizibleIntegrated: false,
    isChecklistMakerAvailable: false
  });

  const [companyInfoID, setCompanyInfoID] = useState(1);
  const [isTemplatesDrawerOpen, setIsTemplatesDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dateFormatOptions, setDateFormatOptions] = useState([]);

  // Added by Gauri for Role Access on 05 Sep 2025
  const tagId = tagMappings["Corporate Settings"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
  
  // Load corporate settings on component mount
  useEffect(() => {
    loadCorporateSettings();
    loadDateFormatOptions();
  }, []);


  const loadCorporateSettings = async () => {
    try {
      setLoading(true);

      const response = await AxiosInstance1.get(config.api.getCompanyInformationSetting, {
        params: { companyInfoID: companyInfoID }
      });

      if (response.data && response.data.data) {
        let settingsData = {};

        // Handle the actual API response structure
        if (Array.isArray(response.data.data) && response.data.data.length > 0) {
          settingsData = response.data.data[0]; // Get first item from array
        } else if (response.data.data.CompanyInformationSettingEntity && Array.isArray(response.data.data.CompanyInformationSettingEntity)) {
          settingsData = response.data.data.CompanyInformationSettingEntity[0];
        } else {
          settingsData = response.data.data;
        }

        const newFormData = {
          maximumItemsToShowInList: settingsData.maximumItemsToShowInList?.toString() || "10",
          maxQueryPageSize: settingsData.maxQueryPageSize?.toString() || "100",
          showPasswordLinks: settingsData.showPasswordLinks || false,
          smtpServerPort: settingsData.smtpServerPort?.toString() || "",
          smtpServer: settingsData.smtpServer || "",
          physicalDeletionOfDocuments: settingsData.physicalDeletionOfDocuments || false,
          noOfGraphElements: settingsData.noOfGraphElements?.toString() || "",
          // noOfGraphElements: settingsData.noOfGraphElements != null
          //   ? settingsData.noOfGraphElements.toString()
          //   : "",
          cdbGraphHeight: settingsData.cdbGraphHeight?.toString() || "",
          dateFormatID: settingsData.dateFormatID?.toString() || "",
          inputDateFormat: settingsData.inputDateFormat || "",
          defaultPageData: settingsData.defaultPageData || "",
          isAllowEditingInWatchlist: settingsData.isAllowEditingInWatchlist || false,
          isAllowedToInitiativeAutoActivate: settingsData.isAllowedToInitiativeAutoActivate || false,
          calculate_Metric_FromDate: settingsData.calculate_Metric_FromDate ? new Date(settingsData.calculate_Metric_FromDate) : null,
          advocInitiativeDays: settingsData.advocInitiativeDays?.toString() || "",
          isWhizibleIntegrated: settingsData.isWhizibleIntegrated || false,
          isChecklistMakerAvailable: settingsData.isChecklistMakerAvailable || false
        };

        setFormData(newFormData);
      } else {
        toast.warning("No corporate settings data found");
      }
    } catch (error) {
      console.error("Error loading corporate settings:", error);
      if (error.response) {
        toast.error(`Server Error (${error.response.status}): ${error.response.data?.message || error.message}`);
      } else if (error.request) {
        toast.error("No response from server. Please check your connection.");
      } else {
        toast.error("Error setting up request: " + error.message);
      }
    } finally {
      setLoading(false);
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
    } catch (error) {
      console.error("Error loading date format options:", error);

      // Set some default options as fallback
      // const defaultOptions = [
      //   { key: "1", text: "DD/MM/YYYY" },
      //   { key: "2", text: "MM/DD/YYYY" },
      //   { key: "3", text: "YYYY-MM-DD" },
      //   { key: "4", text: "DD-MM-YYYY" }
      // ];
      // setDateFormatOptions(defaultOptions);
    }
  };

  // const handleInputChange = (e, option) => {
  //   let fieldId, value;

  //   if (e && e.target) {
  //     // Standard input event
  //     fieldId = e.target.id || e.target.name;
  //     value = e.target.value;
  //   } else if (e && typeof e === 'object' && !e.target) {
  //     // Fluent UI event structure
  //     fieldId = e.id || e.name;
  //     value = e.value;
  //   } else if (option) {
  //     // Dropdown option
  //     fieldId = e?.id || e?.name;
  //     value = option.key;
  //   }

  //   if (fieldId) {
  //     setFormData(prev => ({
  //       ...prev,
  //       [fieldId]: value
  //     }));
  //   }
  // };

  // const handleInputChange = (e) => {
  //   const { id, name, value } = e.target;

  //   const fieldId = id || name;
  //   if (!fieldId) return;

  //   setFormData((prev) => ({
  //     ...prev,
  //     [fieldId]: value,
  //   }));
  // };

  // const handleInputChange = (e) => {
  //   const { id, name, value } = e.target;
  //   const fieldId = id || name;
  //   if (!fieldId) return;

  //   let newValue = value;

  //   // Apply restriction only if NOT SMTP Server and NOT Ad-hoc Initiative Days
  //   if (fieldId !== "smtpServer" && fieldId !== "advocInitiativeDays") {
  //     newValue = value.replace(/[^0-9]/g, ""); // allow only integers
  //   }

  //   setFormData((prev) => ({
  //     ...prev,
  //     [fieldId]: newValue,
  //   }));
  // };

  const handleInputChange = (e) => {
    const { id, name, value } = e.target;
    const fieldId = id || name;
    if (!fieldId) return;

    let newValue = value;

    // Apply restriction only if NOT in unrestricted fields
    const unrestrictedFields = ["smtpServer", "advocInitiativeDays", "defaultPageData"];

    if (!unrestrictedFields.includes(fieldId)) {
      newValue = value.replace(/[^0-9]/g, ""); // allow only integers
    }

    setFormData((prev) => ({
      ...prev,
      [fieldId]: newValue,
    }));
  };

  const handleCheckboxChange = (fieldName, checked) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: checked
    }));
  };

  const handleDropdownChange = (e, option) => {
    const fieldId = e.target.id;
    const value = option?.key;

    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const handleDateChange = (date, fieldName) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: date
    }));
  };

  const formatDateToISODateOnly = (date) => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}T00:00:00`;  // always midnight
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      // Validate required fields
      if (!formData.maximumItemsToShowInList.trim()) {
        toast.error("Maximum Items To Show In List should not be left blank");
        return;
      }
      if (!formData.maxQueryPageSize.trim()) {
        toast.error("Rows per page for Query output should not be left blank");
        return;
      }
      if (!formData.dateFormatID) {
        toast.error("Date Format should not be left blank");
        return;
      }
      if (!formData.calculate_Metric_FromDate) {
        toast.error("Metric Calculation Start Date should not be left blank");
        return;
      }

      if (formData.maximumItemsToShowInList < 1) {
        toast.error("The value of 'Maximum Items To Show In List' should not be less than 1.");
        return;
      }

      if (formData.maxQueryPageSize < 1) {
        toast.error("The value of 'Rows per page for Query output' should not be less than 1.");
        return;
      }

      if (formData.smtpServerPort <= 0 && formData.smtpServer < 0 && formData.noOfGraphElements < 0 && formData.cdbGraphHeight < 0) {
        toast.error("Please enter only positive Integer");
        return;
      }


      const params = {
        companyInfoID: companyInfoID,
        maximumItemsToShowInList: parseInt(formData.maximumItemsToShowInList),
        maxQueryPageSize: parseInt(formData.maxQueryPageSize),
        dateFormatID: parseInt(formData.dateFormatID),
        // calculate_Metric_FromDate: formData.calculate_Metric_FromDate ? formData.calculate_Metric_FromDate.toISOString() : null,
        calculate_Metric_FromDate: formData.calculate_Metric_FromDate ? formatDateToISODateOnly(formData.calculate_Metric_FromDate) : null,
        showPasswordLinks: formData.showPasswordLinks,
        smtpServerPort: formData.smtpServerPort ? parseInt(formData.smtpServerPort) : null,
        smtpServer: formData.smtpServer,
        physicalDeletionOfDocuments: formData.physicalDeletionOfDocuments,
        // noOfGraphElements: parseInt(formData.noOfGraphElements),
        noOfGraphElements: formData.noOfGraphElements
          ? parseInt(formData.noOfGraphElements, 10)
          : null,
        // noOfGraphElements: formData.noOfGraphElements !== "" ? parseInt(formData.noOfGraphElements, 10) : 0,

        // cdbGraphHeight: formData.cdbGraphHeight ? parseInt(formData.cdbGraphHeight) : "",
        cdbGraphHeight: formData.cdbGraphHeight
          ? parseInt(formData.cdbGraphHeight, 10)
          : null,
        inputDateFormat: formData.inputDateFormat,
        defaultPageData: formData.defaultPageData,
        isAllowEditingInWatchlist: formData.isAllowEditingInWatchlist,
        isAllowedToInitiativeAutoActivate: formData.isAllowedToInitiativeAutoActivate,
        // advocInitiativeDays: parseInt(formData.advocInitiativeDays),
        advocInitiativeDays: formData.advocInitiativeDays
          ? parseInt(formData.advocInitiativeDays, 10)
          : null,
        isWhizibleIntegrated: formData.isWhizibleIntegrated,
        isChecklistMakerAvailable: formData.isChecklistMakerAvailable
      };

      const response = await AxiosInstance1.put(config.api.updCorporateSettings, null, { params });

      if (response && (response.status === 200 || response.status === 201)) {
        toast.success("Corporate settings updated successfully");
        await loadCorporateSettings(); // Reload data
      } else {
        toast.error("Failed to update corporate settings");
      }
    } catch (error) {
      console.error("Error saving corporate settings:", error);
      toast.error("Error updating corporate settings: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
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
            <Box display="flex" justifyContent="end" gap={1}>
              {canEdit && (
                <PrimaryButton onClick={handleSave} disabled={loading}>
                  {loading ? "Saving..." : "Save"}
                </PrimaryButton>
              )}
              <PrimaryButton onClick={() => setIsTemplatesDrawerOpen(true)}>
                Define Templates
              </PrimaryButton>
            </Box>

            {/* Mandatory indicator */}
            <div className="col-sm-12 text-end form-group">
              <label className="form-label IM_label">
                (<span style={{ color: "red" }}>*</span> Mandatory)
              </label>
            </div>

            {/* Main Form */}
            <div className="above-form-container mb-3">
              <Stack tokens={{ childrenGap: 15 }}>
                {/* Row 1: Maximum Items, Query Page Size, Show Password Links */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="maximumItemsToShowInList" className="required">Maximum Items To Show In List</Label>
                    <TextField
                      // key={`maxItems-${formData.maximumItemsToShowInList}`}
                      id="maximumItemsToShowInList"
                      name="maximumItemsToShowInList"
                      placeholder="Enter maximum items"
                      value={formData.maximumItemsToShowInList || ""}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={4}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={alignCenter}>
                    <Label htmlFor="maxQueryPageSize" className="required">Rows per page for Query output</Label>
                    <TextField
                      // key={`maxQuery-${formData.maxQueryPageSize}`}
                      id="maxQueryPageSize"
                      name="maxQueryPageSize"
                      placeholder="Enter page size"
                      value={formData.maxQueryPageSize || ""}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={4}
                    />
                  </Stack.Item>
                  {/* Hide by Gauri to fix issue on 18-09-2025 */}
                  {/* <Stack.Item grow styles={alignRight}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input
                        type="checkbox"
                        id="showPasswordLinks"
                        // label="Show Password Links"
                        checked={formData.showPasswordLinks}
                        onChange={(e) => handleCheckboxChange("showPasswordLinks", e.target.checked)}
                      />
                      <Label htmlFor="showPasswordLinks">Show Password Links</Label>
                    </div>
                  </Stack.Item> */}
                </Stack>

                {/* Row 2: SMTP Server Port, SMTP Server, Delete Attachment Physically */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="smtpServerPort">SMTP Server Port</Label>
                    <TextField
                      // key={`smtpPort-${formData.smtpServerPort}`}
                      id="smtpServerPort"
                      name="smtpServerPort"
                      placeholder="Enter SMTP port"
                      value={formData.smtpServerPort || ""}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={10}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={alignCenter}>
                    <Label htmlFor="smtpServer">SMTP Server</Label>
                    <TextField
                      // key={`smtpServer-${formData.smtpServer}`}
                      id="smtpServer"
                      name="smtpServer"
                      placeholder="Enter SMTP server"
                      value={formData.smtpServer || ""}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={200}
                    />
                  </Stack.Item>
                  {/* Hide by Gauri to fix issue on 18-09-2025 */}
                  {/* <Stack.Item grow styles={alignRight}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input
                        type="checkbox"
                        id="physicalDeletionOfDocuments"
                        label="Delete Attachment Physically"
                        checked={formData.physicalDeletionOfDocuments}
                        onChange={(e) => handleCheckboxChange("physicalDeletionOfDocuments", e.target.checked)}
                      />
                      <Label htmlFor="physicalDeletionOfDocuments">Delete Attachment Physically</Label>
                    </div>
                  </Stack.Item> */}
                </Stack>

                {/* Row 3: Number of CDB Graph Elements, CDB Graph Height, Date Format */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="noOfGraphElements">Number of CDB Graph Elements</Label>
                    <TextField
                      // key={`noOfGraph-${formData.noOfGraphElements}`}
                      id="noOfGraphElements"
                      name="noOfGraphElements"
                      placeholder="Enter number of elements"
                      value={formData.noOfGraphElements || ""}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={2}
                    />
                  </Stack.Item>
                  <Stack.Item grow styles={alignCenter}>
                    <Label htmlFor="cdbGraphHeight">CDB Graph Height</Label>
                    <TextField
                      // key={`cdbHeight-${formData.cdbGraphHeight}`}
                      id="cdbGraphHeight"
                      name="cdbGraphHeight"
                      placeholder="Enter graph height"
                      value={formData.cdbGraphHeight || ""}
                      onChange={handleInputChange}
                      styles={fieldStyle}
                      maxLength={4}
                    />
                  </Stack.Item>
                  {/* <Stack.Item grow styles={alignRight}>
                    <Label htmlFor="dateFormatID" className="required">Date Format</Label>
                    <Dropdown
                      key={`dateFormat-${formData.dateFormatID}`}
                      id="dateFormatID"
                      placeholder="Select Date Format"
                      options={[
                        { key: "", text: "Select Date Format" },
                        ...dateFormatOptions
                      ]}
                      selectedKey={formData.dateFormatID ? formData.dateFormatID.toString() : undefined}
                      onChange={handleDropdownChange}
                      styles={fieldStyle}
                    />
                  </Stack.Item> */}
                </Stack>

                {/* Row 4: Input Date Format, Company Details for Default Page */}
                <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                  {/* <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="inputDateFormat">Input Date Format</Label>
                    <Dropdown
                      key={`inputDateFormat-${formData.inputDateFormat}`}
                      id="inputDateFormat"
                      placeholder="Select Input Date Format"
                      options={[
                        { key: "", text: "Select Input Date Format" },
                        ...dateFormatOptions
                      ]}
                      selectedKey={formData.inputDateFormat || undefined}
                      onChange={handleDropdownChange}
                      styles={fieldStyle}
                    />
                  </Stack.Item> */}
                  <Stack.Item grow styles={alignRight}>
                    <Label htmlFor="defaultPageData">Company Details for Default Page</Label>
                    <TextField
                      // key={`defaultPage-${formData.defaultPageData}`}
                      id="defaultPageData"
                      name="defaultPageData"
                      placeholder="Enter company details"
                      value={formData.defaultPageData || ""}
                      onChange={handleInputChange}
                      multiline
                      rows={3}
                      styles={fieldStyle}
                      maxLength={1000}
                    />
                  </Stack.Item>
                </Stack>

                {/* Row 5: Allow Editing in Watchlist, Auto Activate Initiative */}
                <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <input
                      type="checkbox"
                      id="isAllowEditingInWatchlist"
                      // label="Allow Editing in Watchlist"
                      checked={formData.isAllowEditingInWatchlist}
                      onChange={(e) => handleCheckboxChange("isAllowEditingInWatchlist", e.target.checked)}
                    />
                    <Label htmlFor="isAllowEditingInWatchlist">Allow Editing in Watchlist</Label>
                    <span style={{ fontSize: 12, color: "#555" }}>
                      [Allow to update initiative data even if pending with other stakeholders for action]
                    </span>
                  </div>
                </Stack>

                <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <input
                      type="checkbox"
                      id="isAllowedToInitiativeAutoActivate"
                      // label="Auto Activate Initiative"
                      checked={formData.isAllowedToInitiativeAutoActivate}
                      onChange={(e) => handleCheckboxChange("isAllowedToInitiativeAutoActivate", e.target.checked)}
                    />
                    <Label htmlFor="isAllowedToInitiativeAutoActivate">Auto Activate Initiative</Label>
                    <span style={{ fontSize: 12, color: "#555" }}>
                      [It will activate initiative automatically after the number of days set for initiative "inactive" stage are ellapsed]
                    </span>
                  </div>
                </Stack>


                <hr />

                {/* Metric Settings Section */}
                <Stack tokens={{ childrenGap: 20 }} wrap>
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap className="mb-0">
                    <Typography variant="subtitle2" sx={{ mt: 1, marginLeft: "10px", fontWeight: 'bold' }}>
                      Metric Settings
                    </Typography>
                  </Stack>

                  <Stack.Item grow styles={stackItemStyle}>
                    <Label htmlFor="calculate_Metric_FromDate" className="required">Metric Calculation Start Date</Label>
                    <DatePicker
                      key={`metricDate-${formData.calculate_Metric_FromDate}`}
                      id="calculate_Metric_FromDate"
                      placeholder="Select Date"
                      ariaLabel="Select Date"
                      value={formData.calculate_Metric_FromDate}
                      onSelectDate={(date) => handleDateChange(date, "calculate_Metric_FromDate")}
                      styles={fieldStyle}
                    />
                  </Stack.Item>
                </Stack>

                <hr />

                {/* Initiative Settings Section */}
                <Stack tokens={{ childrenGap: 20 }} wrap>
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap className="mb-0">
                    <Typography variant="subtitle2" sx={{ mt: 1, marginLeft: "10px", fontWeight: 'bold' }}>
                      Initiative Settings
                    </Typography>
                  </Stack>

                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="advocInitiativeDays">Ad-hoc Initiative Days</Label>
                      <TextField
                        // key={`advocDays-${formData.advocInitiativeDays}`}
                        id="advocInitiativeDays"
                        name="advocInitiativeDays"
                        placeholder="Enter days"
                        value={formData.advocInitiativeDays || ""}
                        // onChange={handleInputChange}
                        onChange={(e) => {
                          const restricted = e.target.value.replace(/[^0-9]/g, "");
                          setFormData((prev) => ({
                            ...prev,
                            advocInitiativeDays: restricted,
                          }));
                        }}
                        styles={fieldStyle}
                        maxLength={15}
                      />
                    </Stack.Item>
                  </Stack>
                  <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input
                        type="checkbox"
                        id="isWhizibleIntegrated"
                        checked={formData.isWhizibleIntegrated}
                        disabled={true}
                        onChange={(e, checked) => handleCheckboxChange("isWhizibleIntegrated", e.target.checked)}
                      />
                      <Label htmlFor="isWhizibleIntegrated">Enable Whizible Integration</Label>
                      <span style={{ fontSize: 12, color: "#555" }}>
                        [When checked enables Initiative conversion and linking to Whizible Project/Module/Milestone/Deliverable.]
                      </span>
                    </div>
                  </Stack>
                </Stack>

                {/* <hr /> */}

                {/* Checklist Settings Section */}
                {/* <Stack tokens={{ childrenGap: 20 }}>
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Typography variant="subtitle2" sx={{ mt: 1, marginLeft: "10px", fontWeight: 'bold' }}>
                      Checklist Settings
                    </Typography>
                  </Stack>
                  <Stack.Item grow styles={stackItemStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input
                        type="checkbox"
                        id="isChecklistMakerAvailable"
                        // label="Enable Checklist Maker Functionality"
                        checked={formData.isChecklistMakerAvailable}
                        onChange={(e, checked) => handleCheckboxChange("isChecklistMakerAvailable", e.target.checked)}
                      />
                      <Label htmlFor="isChecklistMakerAvailable">Enable Checklist Maker Functionality</Label>
                    </div>
                  </Stack.Item>
                </Stack> */}
              </Stack>
            </div>

            {/* Define Templates Drawer */}
            <DefineTemplatesDrawer
              isOpen={isTemplatesDrawerOpen}
              onClose={() => setIsTemplatesDrawerOpen(false)}
              companyInfoID={companyInfoID}
            />
          </div>
        </>
      )}
    </div >
  );
};

          export default CorporateSettings;
