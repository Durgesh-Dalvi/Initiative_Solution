import React, { useState, useEffect } from "react";
import {
  Stack,
  TextField,
  Label,
  DatePicker,
  Dropdown,
  Text,
  PrimaryButton,
  Icon,
  FontWeights
} from "@fluentui/react";
import FreezeDrawer from "./FreezeDrawer";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";

const ProgramInfoTab = ({
  open,
  onClose,
  searchFilters,
  onSearch,
  setIsEditing,
  onBack,
  programId,
  setRefresh
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const initialState = {
    abbrivatedName: "",
    ProgramName: "",
    Description: "",
    FromDate: null,
    ToDate: null,
    WorkHours: "",
    ProgramValue: "",
    vendorId: "",
    businessGroup: "",
    OrganizationUnit: "",
    DeliveryUnit: "",
    DeliveryTeam: "",
    showUnFreezeLink: false
  };

  const [formValues, setFormValues] = useState(initialState);
  const [IsFreezed, setIsFreezed] = useState(false);

  // Options and dependent data
  const [vendorOptions, setVendorOptions] = useState([]);
  const [businessUnitData, setBusinessUnitData] = useState([]);
  const [organizationUnitData, setOrganizationUnitData] = useState([]);
  const [deliveryUnitData, setDeliveryUnitData] = useState([]);
  const [deliveryTeamData, setDeliveryTeamData] = useState([]);

  const user = JSON.parse(sessionStorage.getItem("user"));
  const RoleId = user?.postId || "";
  const employeeId = user?.employeeId;
  const createdBy = user?.userName || user?.email || "";
  const modifiedBy = createdBy;

  // Fetch dropdown helpers
  const fetchDropdownData = async (fieldName, defaultLabel, setter, employeeIdParam) => {
    try {
      const url = `/api/InitiativeDetail/GetDropDownDetails?FieldName=${fieldName}&UserID=${employeeIdParam}`;
      const response = await AxiosInstance1.get(url);
      const list = response.data?.data?.listInitiativeDetailDropDownEntity || [];
      setter([
        { key: "", text: defaultLabel },
        ...list.map((item) => ({ key: item.id?.toString?.() ?? String(item.id), text: item.name }))
      ]);
    } catch (error) {
      console.error(`Error fetching ${fieldName}:`, error);
    }
  };

  const fetchBusinessHierarchy = async () => {
    try {
      const response = await AxiosInstance1.get(`/api/InitiativeListFilter/GetBGOUDUDT`);
      const result = response.data;
      setBusinessUnitData(result?.data?.listBusinessGroupEntity || []);
    } catch (error) {
      console.error("Error fetching BG/OU/DU/DT:", error);
    }
  };

  useEffect(() => {
    if (!employeeId) return;
    fetchDropdownData("vendorid", "Select Vendor", setVendorOptions, employeeId);
    fetchBusinessHierarchy();
  }, [employeeId]);

  // Fetch program details
  const fetchDetails = async () => {
    if (!programId) {
      return;
    }
    try {
      const params = { programId, RoleId };
      const url = `/api/Program/GetProgramDetails`;
      const response = await AxiosInstance1.get(url, { params });
      if (response.status !== 200) return;
      const result = response.data;
      const details = result?.data?.ProgramEntity?.[0] || result?.data || result;
      setFormValues({
        abbrivatedName: details?.abbrivatedName || details?.abbreviatedName || "",
        ProgramName: details?.programName || "",
        Description: details?.description || "",
        FromDate: details?.startDate ? new Date(details.startDate) : null,
        ToDate: details?.endDate ? new Date(details.endDate) : null,
        WorkHours: details?.approxEffort?.toString?.() || "",
        ProgramValue: details?.approxCost?.toString?.() || "",
        vendorId: details?.vendor?.toString?.() ?? details?.vendor ?? "",
        businessGroup: details?.businessGroupID?.toString?.() ?? details?.businessGroupID ?? "",
        OrganizationUnit: details?.locationID?.toString?.() ?? details?.locationID ?? "",
        DeliveryUnit: details?.resourcePoolID?.toString?.() ?? details?.resourcePoolID ?? details?.deliveryUnit ?? "",
        DeliveryTeam: details?.resourceGroupID?.toString?.() ?? details?.resourceGroupID ?? details?.deliveryTeam ?? "",
        showUnFreezeLink: details?.showUnFreezeLink || "",
      });

      setIsFreezed(details?.isFreezed)
    } catch (e) {
      console.error("GetProgramDetails error", e?.message || e);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [programId]);

  // Prepopulate dependent dropdown arrays based on current selections
  useEffect(() => {
    if (!formValues.businessGroup || businessUnitData.length === 0) return;
    const selectedBG = businessUnitData.find(
      (bg) => bg.businessGroupID?.toString() === formValues.businessGroup
    );
    setOrganizationUnitData(selectedBG?.listOrganizationUnitEntity || []);

    if (formValues.OrganizationUnit) {
      const selectedOU = selectedBG?.listOrganizationUnitEntity?.find(
        (ou) => ou.locationID?.toString() === formValues.OrganizationUnit
      );
      setDeliveryUnitData(selectedOU?.listDeliveryUnitEntity || []);

      if (formValues.DeliveryUnit) {
        const selectedDU = selectedOU?.listDeliveryUnitEntity?.find(
          (du) => du.resourcePoolID?.toString() === formValues.DeliveryUnit
        );
        setDeliveryTeamData(selectedDU?.listDeliveryTeamEntity || []);
      }
    }
  }, [formValues.businessGroup, formValues.OrganizationUnit, formValues.DeliveryUnit, businessUnitData]);

  const handleInputChange = (field, value) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      [field]: value
    }));
  };

  const formatDateToISODateOnly = (date) => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}T00:00:00`;
  };

  // Watch programId change and reset for Create Program
  useEffect(() => {
    if (!programId) {
      setFormValues(initialState);
    }
  }, [programId]);

  const handleSave = async (andAdd = false) => {
    if (!formValues.abbrivatedName) {
      toast.error("'Abbreviated' should not be left blank.");
      return;
    }

    if (!formValues.ProgramName) {
      toast.error("'Program' should not be left blank.");
      return;
    }

    if ((formValues.ToDate) < (formValues.FromDate)) {
      toast.error("The 'End Date' should not be less than 'Start Date'.");
      return;
    }

    // Check if WorkHours is a positive number
    if (!/^[0-9]+$/.test(formValues.WorkHours)) {
      toast.error("Please enter only positive numeric value");
      return;
    }

    // Check if ProgramValue is a positive number
    if (!/^[0-9]+$/.test(formValues.ProgramValue)) {
      toast.error("Please enter only positive numeric value");
      return;
    }

    try {
      const payload = {
        programID: Number(programId || 0),
        abbrivatedName: formValues.abbrivatedName || "",
        programName: formValues.ProgramName || "",
        description: formValues.Description || "",
        startDate: formatDateToISODateOnly(formValues.FromDate),
        endDate: formatDateToISODateOnly(formValues.ToDate),
        approxEffort: Number(formValues.WorkHours || ""),
        approxCost: Number(formValues.ProgramValue || ""),
        vendor: Number(formValues.vendorId || 0),
        businessGroupID: Number(formValues.businessGroup || 0),
        locationID: Number(formValues.OrganizationUnit || 0),
        resourcePoolID: Number(formValues.DeliveryUnit || 0),
        resourceGroupID: Number(formValues.DeliveryTeam || 0),
        createdBy,
        modifiedBy,
      };

      let url = "";
      let method = null;

      if (programId) {
        url = `/api/Program/UpdateProgramDetails`;
        method = AxiosInstance1.put;
      } else {
        url = `/api/Program/PostProgramDetails`;
        method = AxiosInstance1.post;
      }

      const res = await method(url, payload);
      if (res?.status === 200) {
        if (programId) {
          toast.success("Program Updated Successfully");
          setRefresh((prev) => !prev);
        } else {
          toast.success("Program Saved Successfully");
          setRefresh((prev) => !prev);
        }

        if (andAdd) {
          setFormValues(initialState);
        } else if (onBack) {
          onBack();
        }
      } else {
        toast.error("Failed to save program");
        console.error("Save failed", res?.status, res?.data);
      }
    } catch (err) {
      toast.error("An error occurred while saving");
      console.error("Save error", err);
    }
  };

  const handleDrawerOpen = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const handleGoBack = () => {
    if (typeof onBack === "function") {
      onBack();
    } else if (typeof setIsEditing === "function") {
      setIsEditing(false);
    }
  };

  // Clean, minimal styling
  const containerStyles = {
    backgroundColor: '#ffffff',
    width: '100%',
    minHeight: '100vh'
  };

  const contentStyles = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '32px'
  };

  const fieldStyles = {
    root: { width: '100%' },
    fieldGroup: { 
      height: '40px',
      borderRadius: '6px',
      border: '1px solid #d1d5db',
      transition: 'all 0.2s ease',
      '&:hover': {
        borderColor: '#9ca3af'
      },
      '&:focus-within': {
        borderColor: '#3b82f6',
        boxShadow: '0 0 0 1px #3b82f6'
      }
    },
    field: {
      fontSize: '14px',
      padding: '0 12px'
    }
  };

  const dropdownStyles = {
    root: { width: '100%' },
    dropdown: { 
      height: '40px',
      borderRadius: '6px',
      border: '1px solid #d1d5db',
      transition: 'all 0.2s ease',
      '&:hover': {
        borderColor: '#9ca3af'
      }
    },
    title: {
      fontSize: '14px',
      height: '38px',
      lineHeight: '38px',
      padding: '0 12px'
    }
  };

  const labelStyles = {
    root: {
      fontSize: '14px',
      fontWeight: FontWeights.semibold,
      color: '#374151',
      marginBottom: '6px'
    }
  };

  const textAreaStyles = {
    root: { width: '100%' },
    fieldGroup: {
      borderRadius: '6px',
      border: '1px solid #d1d5db',
      minHeight: '100px',
      transition: 'all 0.2s ease',
      '&:hover': {
        borderColor: '#9ca3af'
      },
      '&:focus-within': {
        borderColor: '#3b82f6',
        boxShadow: '0 0 0 1px #3b82f6'
      }
    },
    field: {
      fontSize: '14px',
      padding: '12px',
      resize: 'vertical'
    }
  };

  return (
    <div style={containerStyles}>
      
      {/* Action Buttons */}
      <div style={{ padding: '16px 32px', borderBottom: '1px solid #e5e7eb' }}>
        <Stack horizontal tokens={{ childrenGap: 12 }} horizontalAlign="end">
          <PrimaryButton 
            onClick={handleDrawerOpen}
            styles={{ root: { height: '36px', minWidth: '100px' } }}
          >
            {formValues.showUnFreezeLink ? "UnFreeze" : "Freeze"}
          </PrimaryButton>
          <PrimaryButton 
            onClick={() => handleSave(false)}
            styles={{ root: { height: '36px', minWidth: '80px' } }}
          >
            Save
          </PrimaryButton>
          <PrimaryButton 
            onClick={handleGoBack}
            styles={{ root: { height: '36px', minWidth: '80px' } }}
          >
            Back
          </PrimaryButton>
        </Stack>
      </div>

      {/* Form Content */}
      <div style={contentStyles}>
        
        {/* Row 1 - Abbreviated Name and Program Name */}
        <Stack horizontal tokens={{ childrenGap: 24 }} style={{ marginBottom: '24px' }}>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles} required>Abbreviated Name</Label>
            <TextField
              placeholder="Enter Abbreviated Name"
              value={formValues.abbrivatedName}
              onChange={(e, newValue) => handleInputChange('abbrivatedName', newValue || '')}
              styles={fieldStyles}
            />
          </Stack>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles} required>Program Name</Label>
            <TextField
              placeholder="Enter Program Name"
              value={formValues.ProgramName}
              onChange={(e, newValue) => handleInputChange('ProgramName', newValue || '')}
              styles={fieldStyles}
            />
          </Stack>
        </Stack>

        {/* Row 2 - Description */}
        <Stack style={{ marginBottom: '24px' }}>
          <Label styles={labelStyles}>Description</Label>
          <TextField
            placeholder="Enter description"
            value={formValues.Description}
            onChange={(e, newValue) => handleInputChange('Description', newValue || '')}
            multiline
            rows={4}
            styles={textAreaStyles}
          />
        </Stack>

        {/* Row 3 - Start Date, End Date, Work Hours */}
        <Stack horizontal tokens={{ childrenGap: 24 }} style={{ marginBottom: '24px' }}>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>Start Date</Label>
            <DatePicker
              placeholder="Select Start Date"
              ariaLabel="Select Start Date"
              value={formValues.FromDate}
              onSelectDate={(date) => handleInputChange('FromDate', date)}
              styles={{
                root: { width: '100%' },
                textField: { height: '40px', borderRadius: '6px' }
              }}
            />
          </Stack>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>End Date</Label>
            <DatePicker
              placeholder="Select End Date"
              ariaLabel="Select End Date"
              value={formValues.ToDate}
              onSelectDate={(date) => handleInputChange('ToDate', date)}
              styles={{
                root: { width: '100%' },
                textField: { height: '40px', borderRadius: '6px' }
              }}
            />
          </Stack>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>Work (hrs)</Label>
            <TextField
              placeholder="Enter Work (hrs)"
              value={formValues.WorkHours}
              onChange={(e, newValue) => handleInputChange('WorkHours', newValue || '')}
              styles={fieldStyles}
            />
          </Stack>
        </Stack>

        {/* Row 4 - Program Value, Vendor, Business Group */}
        <Stack horizontal tokens={{ childrenGap: 24 }} style={{ marginBottom: '24px' }}>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>Program Value</Label>
            <TextField
              placeholder="Enter Program Value"
              value={formValues.ProgramValue}
              onChange={(e, newValue) => handleInputChange('ProgramValue', newValue || '')}
              styles={fieldStyles}
            />
          </Stack>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>Vendor</Label>
            <Dropdown
              placeholder="Select Vendor"
              options={vendorOptions}
              selectedKey={formValues.vendorId?.toString?.() ?? formValues.vendorId}
              onChange={(e, option) => handleInputChange('vendorId', option?.key || '')}
              styles={dropdownStyles}
            />
          </Stack>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>Business Group</Label>
            <Dropdown
              placeholder="Select Business Group"
              options={businessUnitData.map((bg) => ({ key: bg.businessGroupID?.toString(), text: bg.businessGroup }))}
              selectedKey={formValues.businessGroup?.toString?.() ?? formValues.businessGroup}
              onChange={(e, option) => {
                handleInputChange('businessGroup', option?.key || '');
                setOrganizationUnitData([]);
                setDeliveryUnitData([]);
                setDeliveryTeamData([]);
              }}
              styles={dropdownStyles}
            />
          </Stack>
        </Stack>

        {/* Row 5 - Organization Unit, Delivery Unit, Delivery Team */}
        <Stack horizontal tokens={{ childrenGap: 24 }} style={{ marginBottom: '24px' }}>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>Organization Unit</Label>
            <Dropdown
              placeholder="Select Organization Unit"
              options={organizationUnitData.map((ou) => ({ key: ou.locationID?.toString(), text: ou.location }))}
              selectedKey={formValues.OrganizationUnit?.toString?.() ?? formValues.OrganizationUnit}
              onChange={(e, option) => {
                handleInputChange('OrganizationUnit', option?.key || '');
                setDeliveryUnitData([]);
                setDeliveryTeamData([]);
              }}
              styles={dropdownStyles}
            />
          </Stack>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>Delivery Unit</Label>
            <Dropdown
              placeholder="Select Delivery Unit"
              options={deliveryUnitData.map((du) => ({ key: du.resourcePoolID?.toString(), text: du.resourcePoolName }))}
              selectedKey={formValues.DeliveryUnit?.toString?.() ?? formValues.DeliveryUnit}
              onChange={(e, option) => {
                handleInputChange('DeliveryUnit', option?.key || '');
                setDeliveryTeamData([]);
              }}
              styles={dropdownStyles}
            />
          </Stack>
          <Stack style={{ flex: 1 }}>
            <Label styles={labelStyles}>Delivery Team</Label>
            <Dropdown
              placeholder="Select Delivery Team"
              options={deliveryTeamData.map((dt) => ({ key: dt.groupID?.toString(), text: dt.groupName }))}
              selectedKey={formValues.DeliveryTeam?.toString?.() ?? formValues.DeliveryTeam}
              onChange={(e, option) => handleInputChange('DeliveryTeam', option?.key || '')}
              styles={dropdownStyles}
            />
          </Stack>
        </Stack>

      </div>

      {/* Freeze Drawer */}
      {drawerOpen && (
        <FreezeDrawer 
          open={drawerOpen} 
          onClose={handleDrawerClose} 
          programId={programId}
          IsFreezed={IsFreezed}
          setRefresh={fetchDetails}
        />
      )}
    </div>
  );
};

export default ProgramInfoTab;