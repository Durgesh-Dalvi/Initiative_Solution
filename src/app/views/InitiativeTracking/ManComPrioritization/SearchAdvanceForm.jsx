import React, { useState, useEffect } from "react";
import {
  Label,
  Dropdown,
  TextField,
  Stack,
  DefaultButton,
  getTheme,
  mergeStyles
} from "@fluentui/react";
import fetchFilters from "../../../hooks/SearchFilters/filters";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SearchAdvanceForm = ({ onClose, onSearch, searchFilters = {}, onClearFilters, hasActiveFilters }) => {
  // Define initial state with only necessary fields
  const initialState = {
    organizationUnitId: "",
    businessBenefits: "",
    departmentRating: "",
    initiativeTitle: "",
    initiativeCode: "",
    manComPriority: "",
    SIZE: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);
  const [sizeOptions, setSizeOptions] = useState([]);

  // Load current search filters when component mounts or searchFilters change
  useEffect(() => {
    if (searchFilters && Object.keys(searchFilters).length > 0) {
      // Merge current searchFilters with initialState to ensure all fields are present
      setFormValues(prevValues => ({
        ...initialState,
        ...searchFilters
      }));
    } else {
      setFormValues(initialState);
    }
  }, [searchFilters]);

  useEffect(() => {
    sessionStorage.removeItem("formValues"); // Clears sessionStorage on page refresh
  }, []);

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  const handleInputChange = (e, option) => {
    const fieldId = e?.target?.id || e?.target?.name || "";
    const value = option?.key ?? e?.target?.value;

    setFormValues(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      // 🔹 Fetch Size options using Axios
      const sizeUrl = `api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=SIZE&EmpID=${employeeId}`;
      const natureResponse = await AxiosInstance1.get(sizeUrl);

      const SIZE = natureResponse.data;
      
      if (SIZE?.data?.listInitiativeDetailDropDownEntity?.length > 0) {
        const dropdownItems = SIZE.data.listInitiativeDetailDropDownEntity
          .filter(item => item.name) // avoid null/undefined values
          .map(item => ({
            key: item.id,
            text: item.name
          }));

        setSizeOptions(dropdownItems);
      } else {
        console.error("No SIZE options received or invalid format");
        setSizeOptions([]); // fallback to empty
      }

      // 🔹 Fetch Organization Unit options using Axios
      const orgUnitUrl = `api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=organizationunitid&EmpID=${employeeId}`;
      const orgUnitResponse = await AxiosInstance1.get(orgUnitUrl);

      const orgUnits = orgUnitResponse.data;
      setOrganizationUnitOptions(
        orgUnits.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );

    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  const handleClearSearch = () => {
    setFormValues(initialState);
    // Use the onClearFilters function if provided, otherwise fallback to onSearch
    if (onClearFilters) {
      onClearFilters();
    } else if (onSearch) {
      onSearch(initialState);
    }
    sessionStorage.removeItem("formValues");
  };

  const handleSearchClick = () => {
    const filteredFormValues = Object.fromEntries(
      Object.entries(formValues).filter(([key, value]) => value !== "" && value !== null && value !== undefined)
    );

    if (onSearch) {
      onSearch(filteredFormValues); // Send actual search values
    }
  };

  // Define styles for the box
  const boxStyle = mergeStyles({
    border: `1px solid ${getTheme().palette.neutralLight}`,
    padding: "20px",
    borderRadius: "5px",
    marginBottom: "20px"
  });
  
  const fieldStyle = { width: "300px" }; 

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px"
    }
  };

  return (
    <div className={boxStyle}>
      <Stack tokens={{ childrenGap: 15 }}>
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="businessBenefits">Business Benefits</Label>
            <TextField
              id="businessBenefits"
              name="businessBenefits"
              placeholder="Enter Business Benefits"
              value={formValues.businessBenefits}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>

          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="departmentRating">Department Rating</Label>
            <TextField
              id="departmentRating"
              name="departmentRating"
              placeholder="Enter Department Rating"
              value={formValues.departmentRating}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>

          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="initiativeCode">Initiative Code</Label>
            <TextField
              id="initiativeCode"
              name="initiativeCode"
              placeholder="Enter Initiative Code"
              value={formValues.initiativeCode}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="initiativeTitle">Initiative Title</Label>
            <TextField
              id="initiativeTitle"
              name="initiativeTitle"
              placeholder="Enter Initiative Title"
              value={formValues.initiativeTitle}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="manComPriority">Man-Com Priority</Label>
            <TextField
              id="manComPriority"
              name="manComPriority"
              placeholder="Enter Man-Com Priority"
              value={formValues.manComPriority}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="organizationUnitId">Organization Unit</Label>
            <Dropdown
              id="organizationUnitId"
              placeholder="Select Organization Unit"
              options={organizationUnitOptions}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
              selectedKey={formValues.organizationUnitId}
            />
          </Stack.Item>
        </Stack>
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>      
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="SIZE">Size</Label>
            <Dropdown
              id="SIZE"
              placeholder="Select Size"
              options={sizeOptions}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
              selectedKey={formValues.SIZE}
            />
          </Stack.Item>
        </Stack>
        <Stack horizontal horizontalAlign="end" tokens={{ childrenGap: 10 }}>
          <DefaultButton text="Close" onClick={onClose} />
          <DefaultButton text="Clear Search" onClick={handleClearSearch} />
          <DefaultButton text="Search" primary onClick={handleSearchClick} />
        </Stack>
      </Stack>
    </div>
  );
};

export default SearchAdvanceForm;

