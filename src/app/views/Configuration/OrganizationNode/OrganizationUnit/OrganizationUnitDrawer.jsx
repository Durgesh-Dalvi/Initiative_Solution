import React, { useState, useEffect, useMemo } from 'react'
import { Dropdown, Label, Pivot, PivotItem, PrimaryButton, Stack, TextField } from '@fluentui/react'
import { Box, Drawer, IconButton, Tooltip, Typography, Tabs, Tab } from '@mui/material'
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import DeliveryUnitsTab from './DeliveryUnitsTab';
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import OU_ManagersTab from './OU_ManagersTab';
import MiddleLevelResTab from './MiddleLevelResTab';
import ShowHistoryDrawer from './ShowHistoryDrawer';
import InitiativeCharts from './InitiativeCharts';
import GetOUMaleFemaleRatio from 'app/hooks/OrganizationUnit/GetOUMaleFemaleRatio';
import GetOUResourceRoleGraph from 'app/hooks/OrganizationUnit/GetOUResourceRoleGraph';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";

const OrganizationUnitDrawer = ({ open, onClose, OU_ID, formValues: externalFormValues, selectedOUData, setRefresh, canEdit, AssDU_Permission, ManagerTabPermission, MidLevelResPermission }) => {
  // Added by Gauri for Role Access on 05 Sep 2025
  const hasAssDU_TabPermission = AssDU_Permission?.a || AssDU_Permission?.e || AssDU_Permission?.d || AssDU_Permission?.v;
  const hasManagerTabPermission = ManagerTabPermission?.a || ManagerTabPermission?.e || ManagerTabPermission?.d || ManagerTabPermission?.v;
  const hasMiddleLevelResTabPermission = MidLevelResPermission?.a || MidLevelResPermission?.e || MidLevelResPermission?.d || MidLevelResPermission?.v;

  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeName = userdata?.userName;

  const params = useMemo(() => ({ LocationID: OU_ID }), [OU_ID]);
  const { OrgUnitRatio, loading, error } = GetOUMaleFemaleRatio(params);
  // const { OrgUnitResByRole} = GetOUResourceRoleGraph(params);
  const { RoleData, loading: roleLoading } = GetOUResourceRoleGraph({
    LocationID: OU_ID
  });
  // const { ProjectGraph2 } = GetIniGraphByTopProject();

  const initialState = {
    locationID: 0,
    location: "",
    locationServerName: "",
    shortCode: "",
    address: "",
    address1: "",
    city: "",
    zip: "",
    state: "",
    countryID: 0,
    phone1: "",
    phone2: "",
    fax: "",
    email: "",
    workingHours: 0,
    workingDays: 0,
    modifiedBy: employeeName || ""
  };

  const [formValues, setFormValues] = useState(initialState);
  const [selectedKey, setSelectedKey] = useState("IniStageDetls");
  const [tabIndex, setTabIndex] = useState(0);
  const [CountryOptions, setCountryOptions] = useState([]);

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px"
    }
  };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const params = {
        userID: employeeId,
        FieldName: "countryid",
      };

      const url = `/api/InitiativeDetail/GetDropDownDetails`;
      const countryResponse = await AxiosInstance1.get(url, { params });

      const countryData = countryResponse.data;
      setCountryOptions([
        { key: "", text: "Select Country" },
        ...countryData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: Number(item.id),
          text: item.name
        }))
      ]);
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  useEffect(() => {
    if (externalFormValues) {
      setFormValues((prev) => ({
        ...prev,
        locationID: selectedOUData.locationID,
        location: selectedOUData.organizationUnit,
        LocationCode: selectedOUData.organizationUnitCode,
        locationServerName: selectedOUData.locationServerName,
        shortCode: selectedOUData.shortCode,
        address: selectedOUData.address,
        address1: selectedOUData.address1,
        city: selectedOUData.city,
        zip: selectedOUData.zip,
        state: selectedOUData.state,
        countryID: selectedOUData.countryID,
        phone1: selectedOUData.phone1,
        phone2: selectedOUData.phone2,
        fax: selectedOUData.fax,
        email: selectedOUData.email,
        startingDayOfWeek: selectedOUData.startingDayOfWeek,
        workingHours: selectedOUData.workingHours,
        workingDays: selectedOUData.workingDays,
        modifiedBy: userdata?.userName,
      }));
    }
  }, [externalFormValues]);

  const handleOrgUnitSave = async () => {
    if (!formValues.location) {
      toast.error("Organization Unit Name should not be left blank.");
      return;
    }

    if (!formValues.workingHours) {
      toast.error("Working Hours should not be left blank.");
      return;
    }

    if (!formValues.workingDays) {
      toast.error("Working Days should not be left blank.");
      return;
    }

    // Convert to numbers
    const workingHoursNum = Number(formValues.workingHours);
    const workingDaysNum = Number(formValues.workingDays);

    // ---- Validation ----
    if (workingHoursNum < 0 || workingDaysNum < 0) {
      toast.error("Please enter only positive numeric value");
      return;
    }

    if (workingHoursNum > 0 && (workingHoursNum < 1 || workingHoursNum > 24)) {
      toast.error("The value of 'Working Hours' should be in the range of (1-24).");
      return;
    }

    if (workingHoursNum > 0 && (workingDaysNum < 1 || workingDaysNum > 7)) {
      toast.error("The value of 'Working Days' should be in the range of (1-7).");
      return;
    }

    try {
      const payload = {
        ...formValues,
        locationID: Number(formValues.locationID),
        countryID: Number(formValues.countryID),
        workingHours: Number(formValues.workingHours),
        workingDays: Number(formValues.workingDays)
      };

      console.log("PUT Payload:", payload);

      const response = await AxiosInstance1.put(
        `/api/OrganizationMasters/UpdateOrganizationUnit`,
        payload
      );

      // ---- API Response Handling ----
      if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
        const resultMsg = response.data.data.ResultModel[0].result;

        if (resultMsg === "Updated") {
          toast.success("Organization Unit Updated Successfully");
          setRefresh((prev) => !prev);
          onClose();
        } else {
          // API returned a business validation/error message
          toast.error(resultMsg);
        }
      } else {
        toast.error("Failed to update Organization Unit.");
      }
    } catch (error) {
      console.error("Update error:", error);
      toast.error("Error while updating Organization Unit.");
    }
  };

  // Build tabs dynamically
  const availableTabs = [
    { label: "Details", component: "details" },
    hasAssDU_TabPermission && { label: "Delivery Units", component: "deliveryUnits" },
    hasManagerTabPermission && { label: "OU Managers", component: "managers" },
    hasMiddleLevelResTabPermission && { label: "Middle Level Resources", component: "midlevel" },
    { label: "History", component: "history" },
  ].filter(Boolean);

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: "70vw", padding: 2, position: "relative" }}>
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">Organization Unit Details</Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          {/* Tabs Section */ }
          <Tabs value={tabIndex} onChange={handleTabChange}>
            {availableTabs.map((tab, index) => (
              <Tab key={index} label={tab.label} sx={{ textTransform: "none" }} />
            ))}
          </Tabs>

          {/* Tab Content */}
          <div className="right-section-drawer-body">
            {availableTabs[tabIndex]?.component === "details" && (
               <>
                <Stack tokens={{ childrenGap: 10 }} horizontal horizontalAlign='end'>
                  {/* Added by Gauri for Role Access on 05 Sep 2025 */}
                  {canEdit && (
                    <PrimaryButton onClick={handleOrgUnitSave}>Save</PrimaryButton>
                  )}
                </Stack>
                <div className="col-sm-12 text-end form-group">
                  <label className="form-label IM_label">
                    (<span style={{ color: "red" }}>*</span> Mandatory)
                  </label>
                </div>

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
                  Note: These Organization Unit, we are using to populate the Organization Unit combo box of employee screen and project screen.
                </p>

                <Stack tokens={{ childrenGap: 15 }}>
                  {/* Row 1 */}
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item styles={stackItemStyle}>
                      <Label htmlFor="location" className="required">Organization Unit</Label>
                      <TextField
                        id="location"
                        name="location"
                        placeholder="Enter Organization Unit Name"
                        value={formValues.location}
                        maxLength={50}
                        onChange={(e) => setFormValues({ ...formValues, location: e.target.value })}
                      />
                    </Stack.Item>
                    <Stack.Item styles={stackItemStyle}>
                      <Label htmlFor="locationServerName">Organization Unit Server Name</Label>
                      <TextField
                        id="locationServerName"
                        name="locationServerName"
                        placeholder="Enter Server Name"
                        value={formValues.locationServerName}
                        maxLength={100}
                        onChange={(e) => setFormValues({ ...formValues, locationServerName: e.target.value })}
                      />
                    </Stack.Item>
                  </Stack>

                  {/* Row 2 */}
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="LocationCode" className='required'>Organization Unit Code</Label>
                      <TextField
                        id="LocationCode"
                        name="LocationCode"
                        placeholder="Enter Organization Unit Code"
                        value={formValues.LocationCode}
                        onChange={(e) =>
                          setFormValues({ ...formValues, LocationCode: e.target.value })
                        }
                        maxLength={10}
                        disabled={true}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="shortCode">Short Code</Label>
                      <TextField
                        id="shortCode"
                        name="shortCode"
                        placeholder="Enter Short Code"
                        value={formValues.shortCode}
                        maxLength={4}
                        onChange={(e) => setFormValues({ ...formValues, shortCode: e.target.value })}
                      />
                    </Stack.Item>
                  </Stack>

                  {/* Row 3 */}
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="address">Address 1</Label>
                      <TextField
                        id="address"
                        name="address"
                        placeholder="Enter Address 1"
                        value={formValues.address}
                        maxLength={40}
                        onChange={(e) => setFormValues({ ...formValues, address: e.target.value })}
                        styles={stackItemStyle}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="address1">Address 2</Label>
                      <TextField
                        id="address1"
                        name="address1"
                        placeholder="Enter Address 2"
                        value={formValues.address1}
                        maxLength={40}
                        onChange={(e) => setFormValues({ ...formValues, address1: e.target.value })}
                        styles={stackItemStyle}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="city">City</Label>
                      <TextField
                        id="city"
                        name="city"
                        placeholder="Enter City"
                        value={formValues.city}
                        maxLength={30}
                        onChange={(e) => setFormValues({ ...formValues, city: e.target.value })}
                        styles={stackItemStyle}
                      />
                    </Stack.Item>
                  </Stack>

                  {/* Row 4 */}
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="zip">Zip</Label>
                      <TextField
                        id="zip"
                        name="zip"
                        placeholder="Enter Zip"
                        value={formValues.zip}
                        onChange={(e) => setFormValues({ ...formValues, zip: e.target.value })}
                        styles={stackItemStyle}
                        maxLength={10}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="state">State</Label>
                      <TextField
                        id="state"
                        name="state"
                        placeholder="Enter State"
                        value={formValues.state}
                        onChange={(e) => setFormValues({ ...formValues, state: e.target.value })}
                        styles={stackItemStyle}
                        maxLength={20}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="countryID">Country</Label>
                      <Dropdown
                        id="countryID"
                        placeholder="Select Country"
                        options={CountryOptions}
                        selectedKey={formValues.countryID}
                        onChange={(e, option) => setFormValues({ ...formValues, countryID: option.key })}
                        styles={stackItemStyle}
                      />
                    </Stack.Item>
                  </Stack>

                  {/* Row 5 */}
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="phone1">Phone Number 1</Label>
                      <TextField
                        id="phone1"
                        name="phone1"
                        placeholder="Enter Phone Number 1"
                        value={formValues.phone1}
                        onChange={(e) => setFormValues({ ...formValues, phone1: e.target.value })}
                        styles={stackItemStyle}
                        maxLength={50}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="phone2">Phone Number 2</Label>
                      <TextField
                        id="phone2"
                        name="phone2"
                        placeholder="Enter Phone Number 2"
                        value={formValues.phone2}
                        onChange={(e) => setFormValues({ ...formValues, phone2: e.target.value })}
                        styles={stackItemStyle}
                        maxLength={50}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="fax">Fax</Label>
                      <TextField
                        id="fax"
                        name="fax"
                        placeholder="Enter Fax"
                        value={formValues.fax}
                        onChange={(e) => setFormValues({ ...formValues, fax: e.target.value })}
                        maxLength={50}
                        styles={stackItemStyle}
                      />
                    </Stack.Item>
                  </Stack>

                  {/* Row 6 */}
                  <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="email">Email</Label>
                      <TextField
                        id="email"
                        name="email"
                        placeholder="Enter Email"
                        value={formValues.email}
                        onChange={(e) => setFormValues({ ...formValues, email: e.target.value })}
                        maxLength={50}
                        styles={stackItemStyle}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="workingHours" className="required">Working Hours</Label>
                      <TextField
                        id="workingHours"
                        name="workingHours"
                        placeholder="Enter Working Hours"
                        value={formValues.workingHours}
                        onChange={(e) => setFormValues({ ...formValues, workingHours: e.target.value })}
                        maxLength={20}
                        styles={stackItemStyle}
                      />
                    </Stack.Item>
                    <Stack.Item grow styles={stackItemStyle}>
                      <Label htmlFor="workingDays" className="required">Working Days</Label>
                      <TextField
                        id="workingDays"
                        name="workingDays"
                        placeholder="Enter Working Days"
                        value={formValues.workingDays}
                        onChange={(e) => setFormValues({ ...formValues, workingDays: e.target.value })}
                        maxLength={20}
                        styles={stackItemStyle}
                      />
                    </Stack.Item>
                  </Stack>
                </Stack>
              </>
            )}

            {availableTabs[tabIndex]?.component === "deliveryUnits" && (
              <DeliveryUnitsTab
                OU_ID={OU_ID}
                formValues={formValues}
                setRefresh={setRefresh}
              />
            )}

            {availableTabs[tabIndex]?.component === "managers" && (
              <OU_ManagersTab
                OU_ID={OU_ID}
                formValues={formValues}
                setRefresh={setRefresh}
                ManagerTabPermission={ManagerTabPermission}
              />
            )}

            {availableTabs[tabIndex]?.component === "midlevel" && (
              <MiddleLevelResTab
                OU_ID={OU_ID}
                formValues={formValues}
                setRefresh={setRefresh}
                MidLevelResPermission={MidLevelResPermission}
              />
            )}

            {availableTabs[tabIndex]?.component === "history" && (
              <ShowHistoryDrawer
                OU_ID={OU_ID}
                formValues={formValues}
                setRefresh={setRefresh}
              />
            )}
          </div>

          <InitiativeCharts
            OrgUnitRatioData={OrgUnitRatio}
            RoleData={RoleData}
          />
        </Box>
      </Drawer>
    </>
  );
}

export default OrganizationUnitDrawer