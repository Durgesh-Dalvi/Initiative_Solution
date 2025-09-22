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
import fetchFilters from "../../hooks/SearchFilters/filters";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SearchAdvanceForm = ({ onClose, onSearch, searchFilters, onClearSearch }) => {
  const initialState = {
    natureOfInitiativeId: "",
    ChecklistID: "",
    StageApprover: "",
    stageOfApprovalId: "",
    businessGroupId: "",
    StatusId: "",
    organizationUnitId: "",
    DemandCode: "",
    initiativeTitle: ""
  };

  const [formValues, setFormValues] = useState(initialState);
  const [natureOfInitiativeOptions, setNatureOfInitiativeOptions] = useState([]);
  const [businessGroupOptions, setBusinessGroupOptions] = useState([]);
  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);
  const [stageOfApprovalOptions, setStageOfApprovalOptions] = useState([]);
  const [StatusOption, setStatusOption] = useState([]);
  const [selectedBusinessGroup, setSelectedBusinessGroup] = useState(null);

  // Initialize form values from searchFilters prop
  useEffect(() => {
    if (searchFilters && Object.keys(searchFilters).length > 0) {
      setFormValues(prevValues => ({
        ...prevValues,
        ...searchFilters
      }));
      setSelectedBusinessGroup(searchFilters.businessGroupId || null);
    } else {
      // Load from sessionStorage if no searchFilters passed
      const savedFormValues = JSON.parse(sessionStorage.getItem("searchAdvanceFormValues"));
      if (savedFormValues) {
        setFormValues(savedFormValues);
        setSelectedBusinessGroup(savedFormValues.businessGroupId || null);
      }
    }
  }, [searchFilters]);

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  useEffect(() => {
    // Update organization unit options based on the selected business group
    if (selectedBusinessGroup) {
      const businessGroup = businessGroupOptions.find((bg) => bg.key === selectedBusinessGroup);
      if (businessGroup) {
        setOrganizationUnitOptions(
          businessGroup.initiativeLocationFilter.map((location) => ({
            key: location.locationID,
            text: location.location
          }))
        );
      } else {
        setOrganizationUnitOptions([]);
      }
    } else {
      setOrganizationUnitOptions([]);
    }
  }, [selectedBusinessGroup, businessGroupOptions]);

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const initiativesID = 1;
      
      // Fetch Nature of Initiative options
      const natureResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?IdeaId=${initiativesID}&userID=${employeeId}&FieldName=noi`,
        // {
        //   method: "GET",
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
        //   }
        // }
      );

      // if (!natureResponse.ok) {
      if (natureResponse.status !== 200) {
        throw new Error("Failed to fetch Nature of Initiative options");
      }

      const natureData = natureResponse?.data;
      setNatureOfInitiativeOptions(
        natureData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );

      // Fetch Business Group options
      const data = await fetchFilters();
      console.log("Filters", data);
      setBusinessGroupOptions(
        data?.initiativeBusinessGroupFilter?.map((group) => ({
          key: group.businessGroupID,
          text: group.businessGroup,
          initiativeLocationFilter: group.initiativeLocationFilter
        }))
      );

      // Fetch Current Stage options
      const CompletedToResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?IdeaId=${initiativesID}&userID=${employeeId}&FieldName=WListStage`,
        // {
        //   method: "GET",
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
        //   }
        // }
      );

      if (CompletedToResponse.status !== 200) {
        throw new Error("Failed to fetch Current Stage options");
      }

      const CompletedToData = CompletedToResponse?.data;
      setStageOfApprovalOptions(
        CompletedToData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );

      // Fetch Status options
      const StagesResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?&userID=${employeeId}&FieldName=WListStatus`,
        // {
        //   method: "GET",
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
        //   }
        // }
      );

      if (StagesResponse.status !== 200) {
        throw new Error("Failed to fetch Stages options");
      }

      const StagesData = StagesResponse?.data;
      setStatusOption(
        StagesData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;

    const updatedFormValues = {
      ...formValues,
      [fieldId]: value
    };
    
    if (fieldId === "businessGroupId") {
      updatedFormValues.organizationUnitId = "";
      setSelectedBusinessGroup(value);
    }
    
    setFormValues(updatedFormValues);
    
    // Save updated form values to sessionStorage
    sessionStorage.setItem("searchAdvanceFormValues", JSON.stringify(updatedFormValues));
  };

  const handleClearSearch = () => {
    setFormValues(initialState);
    setSelectedBusinessGroup(null);
    setOrganizationUnitOptions([]);
    
    // Clear saved form values from sessionStorage
    sessionStorage.removeItem("searchAdvanceFormValues");
    
    // Call parent's clear search handler
    if (onClearSearch) {
      onClearSearch();
    }
    
    // Also call onSearch with empty values to update the parent
    if (onSearch) {
      onSearch(initialState);
    }
  };

  const handleSearchClick = () => {
    const filteredFormValues = Object.fromEntries(
      Object.entries(formValues).filter(([_, value]) => value !== "")
    );
  
    if (onSearch) {
      onSearch(filteredFormValues);
    }
  };
  
  const boxStyle = mergeStyles({
    border: `1px solid ${getTheme().palette.neutralLight}`,
    padding: "20px",
    borderRadius: "5px",
    marginBottom: "20px"
  });
  
  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "230px",
      maxWidth: "330px"
    }
  };

  return (
    <div className={boxStyle}>
      <Stack tokens={{ childrenGap: 15 }}>
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="natureOfInitiativeId">Nature of Initiative</Label>
            <Dropdown
              id="natureOfInitiativeId"
              placeholder="Select Nature of Initiative"
              options={natureOfInitiativeOptions}
              onChange={handleInputChange}
              selectedKey={formValues.natureOfInitiativeId}
              styles={{ dropdown: { width: "100%" } }}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="stageOfApprovalId">Current Stage</Label>
            <Dropdown
              id="stageOfApprovalId"
              placeholder="Select Current Stage"
              options={stageOfApprovalOptions}
              onChange={handleInputChange}
              selectedKey={formValues.stageOfApprovalId}
              styles={{ dropdown: { width: "100%" } }}
            />
          </Stack.Item>

          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="StageApprover">Current Stage Approver</Label>
            <TextField
              id="StageApprover"
              name="StageApprover"
              placeholder="Enter Current Stage Approver"
              value={formValues.StageApprover}
              onChange={handleInputChange}
              styles={stackItemStyle}
            />
          </Stack.Item>
        </Stack>
        
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="StatusId">Status</Label>
            <Dropdown
              id="StatusId"
              placeholder="Select Status"
              options={StatusOption}
              selectedKey={formValues.StatusId}
              onChange={handleInputChange}
              styles={{ dropdown: { width: "100%" } }}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="businessGroupId">Business Group</Label>
            <Dropdown
              id="businessGroupId"
              placeholder="Select Business Group"
              options={businessGroupOptions}
              selectedKey={formValues.businessGroupId}
              onChange={handleInputChange}
              styles={{ dropdown: { width: "100%" } }}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="organizationUnitId">Organization Unit</Label>
            <Dropdown
              id="organizationUnitId"
              placeholder="Select Organization Unit"
              options={organizationUnitOptions}
              selectedKey={formValues.organizationUnitId}
              onChange={handleInputChange}
              styles={{ dropdown: { width: "100%" } }}
              disabled={!selectedBusinessGroup}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="DemandCode">Initiative Code</Label>
            <TextField
              id="DemandCode"
              name="DemandCode"
              placeholder="Enter Initiative Code"
              value={formValues.DemandCode}
              onChange={handleInputChange}
              styles={stackItemStyle}
            />
          </Stack.Item>

          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="initiativeTitle">Initiative Title</Label>
            <TextField
              id="initiativeTitle"
              name="initiativeTitle"
              placeholder="Enter Initiative Title"
              value={formValues.initiativeTitle}
              onChange={handleInputChange}
              styles={stackItemStyle}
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