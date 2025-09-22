// SearchAdvanceForm.jsx
import React, { useState, useEffect } from "react";
import {
  Label,
  Dropdown,
  TextField,
  Stack,
  DefaultButton,
  DatePicker,
  PrimaryButton,
  Text,
} from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SearchAdvanceForm = ({ onClose, onSearch }) => {
  // === API-aligned state keys ===
  const initialState = {
    AbbrivatedName: "",
    ProgramName: "",
    StartDate: null,        // Date object; will be formatted at search-time
    EndDate: null,          // Date object; will be formatted at search-time
    WorkHrs: "",
    ProgramValue: "",
    Vendor: "",
    BusinessGroupID: "",
    OrganizationUnit: "",
    DeliveryUnit: "",
    Description: "",
    PageNumber: 1,
  };

  const [formValues, setFormValues] = useState(initialState);

  // Options + hierarchy data
  const [vendorOptions, setVendorOptions] = useState([]);
  const [businessUnitData, setBusinessUnitData] = useState([]);
  const [organizationUnitData, setOrganizationUnitData] = useState([]);
  const [deliveryUnitData, setDeliveryUnitData] = useState([]);
  const [deliveryTeamData, setDeliveryTeamData] = useState([]); // not sent to API, but kept for UX

  const user = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = user?.employeeId;

  // Helpers
  const handleInputChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (date, field) => {
    setFormValues((prev) => ({ ...prev, [field]: date }));
  };

  // Format like: 2025-02-22T00:00:00 (no timezone suffix)
  const toLocalApiDateTime = (date) => {
    if (!date) return null;
    const pad = (n) => String(n).padStart(2, "0");
    const y = date.getFullYear();
    const m = pad(date.getMonth() + 1);
    const d = pad(date.getDate());
    const hh = pad(date.getHours() || 0);
    const mm = pad(date.getMinutes() || 0);
    const ss = pad(date.getSeconds() || 0);
    return `${y}-${m}-${d}T${hh}:${mm}:${ss}`;
  };

  // Dropdown data loaders
  const fetchDropdownData = async (fieldName, defaultLabel, setter, employeeIdParam) => {
    try {
      const url = `/api/InitiativeDetail/GetDropDownDetails?FieldName=${fieldName}&UserID=${employeeIdParam}`;
      const response = await AxiosInstance1.get(url);
      const list = response.data?.data?.listInitiativeDetailDropDownEntity || [];
      setter([
        { key: "", text: defaultLabel },
        ...list.map((item) => ({
          key: item.id?.toString?.() ?? String(item.id),
          text: item.name,
        })),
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

  // Cascade population when BG/OU/DU changes
  useEffect(() => {
    if (!formValues.BusinessGroupID || businessUnitData.length === 0) {
      setOrganizationUnitData([]);
      setDeliveryUnitData([]);
      setDeliveryTeamData([]);
      return;
    }

    const selectedBG = businessUnitData.find(
      (bg) => bg.businessGroupID?.toString() === formValues.BusinessGroupID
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
      } else {
        setDeliveryTeamData([]);
      }
    } else {
      setDeliveryUnitData([]);
      setDeliveryTeamData([]);
    }
  }, [
    formValues.BusinessGroupID,
    formValues.OrganizationUnit,
    formValues.DeliveryUnit,
    businessUnitData,
  ]);

  const handleClearSearch = () => {
    setFormValues(initialState);

    // Notify parent that filters are cleared → fetch all results
    if (onSearch) {
      onSearch({});  // empty object = no filters
    }
  };

  const handleSearchClick = () => {
    // Build API-ready params (same keys as state)
    const params = {
      AbbrivatedName: formValues.AbbrivatedName,
      ProgramName: formValues.ProgramName,
      StartDate: toLocalApiDateTime(formValues.StartDate),
      EndDate: toLocalApiDateTime(formValues.EndDate),
      WorkHrs: formValues.WorkHrs,
      ProgramValue: formValues.ProgramValue,
      Vendor: formValues.Vendor,
      BusinessGroupID: formValues.BusinessGroupID,
      OrganizationUnit: formValues.OrganizationUnit,
      DeliveryUnit: formValues.DeliveryUnit,
      Description: formValues.Description,
      PageNumber: formValues.PageNumber || 1,
    };

    const trimmedValues = Object.fromEntries(
      Object.entries(params).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : value
      ])
    );

    // Filter out empty/null values
    const filteredFormValues = Object.fromEntries(
      Object.entries(trimmedValues).filter(([key, value]) => value !== "" && value !== null)
    );

    // Strip empty/null
    // const filtered = Object.fromEntries(
    //   Object.entries(params).filter(([_, v]) => v !== "" && v !== null && v !== undefined)
    // );

    if (onSearch) onSearch(filteredFormValues);
  };

  // --- styles (kept lightweight) ---
  const containerStyles = {
    background: "white",
    borderRadius: 8,
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
    border: "1px solid #e1e5e9",
    overflow: "hidden",
  };
  const headerStyles = {
    background: "#f8f9fa",
    padding: "16px 20px",
    borderBottom: "1px solid #e1e5e9",
    margin: 0,
  };
  const contentStyles = { padding: 24 };
  const labelStyles = {
    root: { fontSize: 14, fontWeight: 600, color: "#0078d4", marginBottom: 6 },
  };
  const fieldStyles = {
    root: { width: "100%" },
    fieldGroup: {
      height: 36,
      borderRadius: 4,
      border: "1px solid #d1d5db",
    },
  };
  const dropdownStyles = { root: { width: "100%" } };
  const textAreaStyles = {
    root: { width: "100%" },
    fieldGroup: { borderRadius: 4, border: "1px solid #d1d5db", minHeight: 80 },
  };
  const buttonBar = {
    padding: "16px 24px",
    background: "#f8f9fa",
    borderTop: "1px solid #e1e5e9",
  };

  return (
    <div style={containerStyles}>
      {/* Header */}
      <div style={headerStyles}>
        <Text variant="mediumPlus" styles={{ root: { fontWeight: 600, color: "#323130" } }}>
          Advanced Search
        </Text>
      </div>

      {/* Content */}
      <div style={contentStyles}>
        <Stack tokens={{ childrenGap: 20 }}>
          {/* Row 1 */}
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Abbreviated Name</Label>
              <TextField
                value={formValues.AbbrivatedName}
                onChange={(_, v) => handleInputChange("AbbrivatedName", v || "")}
                styles={fieldStyles}
                placeholder="Enter Abbreviated Name"
              />
            </Stack>

            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Program</Label>
              <TextField
                value={formValues.ProgramName}
                onChange={(_, v) => handleInputChange("ProgramName", v || "")}
                styles={fieldStyles}
                placeholder="Enter Program"
              />
            </Stack>

            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Start Date</Label>
              <DatePicker
                value={formValues.StartDate}
                onSelectDate={(d) => handleDateChange(d, "StartDate")}
                placeholder="Select Start Date"
                ariaLabel="Select Start Date"
                styles={{ root: { width: "100%" }, textField: { height: 36, borderRadius: 4 } }}
              />
            </Stack>
          </Stack>

          {/* Row 2 */}
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>End Date</Label>
              <DatePicker
                value={formValues.EndDate}
                onSelectDate={(d) => handleDateChange(d, "EndDate")}
                placeholder="Select End Date"
                ariaLabel="Select End Date"
                styles={{ root: { width: "100%" }, textField: { height: 36, borderRadius: 4 } }}
              />
            </Stack>

            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Work (hrs)</Label>
              <TextField
                value={formValues.WorkHrs}
                onChange={(_, v) => handleInputChange("WorkHrs", v || "")}
                styles={fieldStyles}
                placeholder="Enter Work (hrs)"
              />
            </Stack>

            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Program Value</Label>
              <TextField
                value={formValues.ProgramValue}
                onChange={(_, v) => handleInputChange("ProgramValue", v || "")}
                styles={fieldStyles}
                placeholder="Enter Program Value"
              />
            </Stack>
          </Stack>

          {/* Row 3 */}
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Vendor</Label>
              <Dropdown
                placeholder="Select Vendor"
                options={vendorOptions}
                selectedKey={formValues.Vendor}
                onChange={(_, option) => handleInputChange("Vendor", option?.key ?? "")}
                styles={dropdownStyles}
              />
            </Stack>

            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Business Group</Label>
              <Dropdown
                placeholder="Select Business Group"
                options={businessUnitData.map((bg) => ({
                  key: bg.businessGroupID?.toString(),
                  text: bg.businessGroup,
                }))}
                selectedKey={formValues.BusinessGroupID?.toString() ?? ""}
                onChange={(_, option) => {
                  handleInputChange("BusinessGroupID", option?.key ?? "");
                  // reset children
                  setOrganizationUnitData([]);
                  setDeliveryUnitData([]);
                  setDeliveryTeamData([]);
                  handleInputChange("OrganizationUnit", "");
                  handleInputChange("DeliveryUnit", "");
                }}
                styles={dropdownStyles}
              />
            </Stack>

            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Organization Unit</Label>
              <Dropdown
                placeholder="Select Organization Unit"
                options={organizationUnitData.map((ou) => ({
                  key: ou.locationID?.toString(),
                  text: ou.location,
                }))}
                selectedKey={formValues.OrganizationUnit?.toString() ?? ""}
                onChange={(_, option) => {
                  handleInputChange("OrganizationUnit", option?.key ?? "");
                  setDeliveryUnitData([]);
                  setDeliveryTeamData([]);
                  handleInputChange("DeliveryUnit", "");
                }}
                styles={dropdownStyles}
              />
            </Stack>
          </Stack>

          {/* Row 4 */}
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Delivery Unit</Label>
              <Dropdown
                placeholder="Select Delivery Unit"
                options={deliveryUnitData.map((du) => ({
                  key: du.resourcePoolID?.toString(),
                  text: du.resourcePoolName,
                }))}
                selectedKey={formValues.DeliveryUnit?.toString() ?? ""}
                onChange={(_, option) => {
                  handleInputChange("DeliveryUnit", option?.key ?? "");
                  // DT is not used in API — kept for UX only
                  setDeliveryTeamData([]);
                }}
                styles={dropdownStyles}
              />
            </Stack>

            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Delivery Team</Label>
              <Dropdown
                placeholder="Select Delivery Team"
                options={deliveryTeamData.map((dt) => ({
                  key: dt.groupID?.toString(),
                  text: dt.groupName,
                }))}
                // Not part of API — not included in params
                onChange={() => {}}
                styles={dropdownStyles}
              />
            </Stack>

            <Stack style={{ flex: 1, minWidth: 280 }}>
              <Label styles={labelStyles}>Description</Label>
              <TextField
                multiline
                rows={3}
                value={formValues.Description}
                onChange={(_, v) => handleInputChange("Description", v || "")}
                styles={textAreaStyles}
                placeholder="Enter description"
              />
            </Stack>
          </Stack>
        </Stack>
      </div>

      {/* Footer */}
      <div style={buttonBar}>
        <Stack horizontal tokens={{ childrenGap: 12 }} horizontalAlign="end">
          <DefaultButton
            text="Close"
            onClick={onClose}
            styles={{ root: { borderRadius: 4, border: "1px solid #d1d5db", padding: "8px 16px" } }}
          />
          <DefaultButton
            text="Clear Search"
            onClick={handleClearSearch}
            styles={{ root: { borderRadius: 4, border: "1px solid #d1d5db", padding: "8px 16px" } }}
          />
          <PrimaryButton
            text="Search"
            onClick={handleSearchClick}
            styles={{ root: { borderRadius: 4, padding: "8px 16px", background: "#0078d4" } }}
          />
        </Stack>
      </div>
    </div>
  );
};

export default SearchAdvanceForm;
