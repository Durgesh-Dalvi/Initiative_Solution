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
import AxiosInstance1 from "../../../hooks/AxiosInstance/AxiosInstance1";
import AxiosInstance from "../../../hooks/AxiosInstance/AxiosInstance";

// const SearchAdvanceForm = ({ onClose, onSearch, searchFilters, natureOfInitiativeOptions, initiativeStatusOptions }) => {
const SearchAdvanceForm = ({ onClose, onSearch, searchFilters, formValues: initialValues }) => {
  // Define initial state with only necessary fields
  const initialState = {
    intNatureOfDemandID: String(1),
    intBusinessGroupID: null,
    intOrganizationUnit: null,
    strTitle: null,
    strDemandCode: null,
    strStatusID: String(6),
    // Command: "Default"
  };

  // const [formValues, setFormValues] = useState(initialState);
  const [formValues, setFormValues] = useState(initialValues || initialState);
  const [natureOfInitiativeOptions, setNatureOfInitiativeOptions] = useState([]);
  const [initiativeStatusOptions, setInitiativeStatusOptions] = useState([]);
  const [businessGroupOptions, setBusinessGroupOptions] = useState([]);
  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);
  const [selectedBusinessGroup, setSelectedBusinessGroup] = useState(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  // useEffect(() => {
  //   sessionStorage.removeItem("formValues"); // Clears sessionStorage on page refresh
  // }, []);

  useEffect(() => {
    // Retrieve saved form values from sessionStorage
    const savedFormValues = JSON.parse(sessionStorage.getItem("formValues"));
    if (savedFormValues) {
      setFormValues(savedFormValues);
      setSelectedBusinessGroup(savedFormValues.intBusinessGroupID || null);
    } else {
      // If no saved values exist, save the initial default values to sessionStorage
      const valuesToSave = initialValues || initialState;
      sessionStorage.setItem("formValues", JSON.stringify(valuesToSave));
      setFormValues(valuesToSave);
    }

    fetchDropdownOptions();
  }, []);

  useEffect(() => {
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
      // Fetch Nature of Initiative options
      const NOI_Url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=noi&EmpID=${employeeId}`;
      const natureResponse = await AxiosInstance1.get(NOI_Url);

      // if (!natureResponse.ok) {
      if (natureResponse.status !== 200) {
        throw new Error("Failed to fetch Nature of Initiative options");
      }

      const natureData = natureResponse.data;
      setNatureOfInitiativeOptions(
        natureData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );

      // Fetch Initiative Status options
      const url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=initiativestatus&EmpID=${employeeId}`;
      const iniStatusResponse = await AxiosInstance1.get(url);

      // if (!iniStatusResponse.ok) {
      if (iniStatusResponse.status !== 200) {
        throw new Error("Failed to fetch Nature of Initiative options");
      }

      const iniStatusData = iniStatusResponse.data;
      console.log("iniStatusData", iniStatusData);
      setInitiativeStatusOptions(
        iniStatusData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );

       // Fetch Business Group options
       const data = await fetchFilters();
       setBusinessGroupOptions(
         data?.initiativeBusinessGroupFilter?.map((group) => ({
           key: group.businessGroupID,
           text: group.businessGroup,
           initiativeLocationFilter: group.initiativeLocationFilter
         }))
       );

      // Map and set labels
      // const natureLabel = natureOfInitiativeOptions.find(opt => opt.key == formValues.intNatureOfDemandID)?.text || "";
      // const statusLabel = initiativeStatusOptions.find(opt => opt.key == formValues.strStatusID)?.text || "";

      // setSelectedLabels({
      //   intNatureOfDemandName: natureLabel,
      //   strStatusName: statusLabel,
      // });

    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  // useEffect(() => {
  //   if (natureOfInitiativeOptions.length && initiativeStatusOptions.length) {
  //     const defaultLabels = {
  //       intNatureOfDemandName: natureOfInitiativeOptions.find(opt => opt.key === initialState.intNatureOfDemandID)?.text || "",
  //       strStatusName: initiativeStatusOptions.find(opt => opt.key === initialState.strStatusID)?.text || ""
  //     };
  
  //     onSearch(initialState, defaultLabels);
  //   }
  // }, [natureOfInitiativeOptions, initiativeStatusOptions]);

  useEffect(() => {
    if (
      natureOfInitiativeOptions.length &&
      initiativeStatusOptions.length &&
      !hasInitialized
    ) {
      setHasInitialized(true);

      // Optional: Remove this if not needed
      const defaultLabels = {
        intNatureOfDemandName: natureOfInitiativeOptions.find(
          (opt) => opt.key === initialState.intNatureOfDemandID
        )?.text || "",
        strStatusName: initiativeStatusOptions.find(
          (opt) => opt.key === initialState.strStatusID
        )?.text || "",
      };

      onSearch(formValues, defaultLabels); // Keep existing values instead of resetting to default
    }
  }, [natureOfInitiativeOptions, initiativeStatusOptions]);

  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;

    const updatedFormValues = {
      ...formValues,
      [fieldId]: value
    };
    if (fieldId == "intBusinessGroupID") updatedFormValues.intOrganizationUnit = "";
    setFormValues(updatedFormValues);

    // Save updated form values to sessionStorage
    sessionStorage.setItem("formValues", JSON.stringify(updatedFormValues));

    if (fieldId === "intBusinessGroupID") {
      setSelectedBusinessGroup(value);
    }

    // if (fieldId === "intNatureOfDemandID" || fieldId === "strStatusID") {
    //   setSearchFilters(prev => ({
    //     ...prev,
    //     [fieldId]: value,
    //   }));
  
    //   setSelectedLabels(prev => ({
    //     ...prev,
    //     ...(fieldId === "intNatureOfDemandID" && { intNatureOfDemandName: option?.text }),
    //     ...(fieldId === "strStatusID" && { strStatusName: option?.text }),
    //   }));
    // }
  };

  // const handleInputChange = (e, option) => {
  //   const fieldId = e.target.id || e.target.name;
  //   const value = option?.key || e.target.value;
  //   if (fieldId == "businessGroupId") formValues.intOrganizationUnit = "";
  //   setFormValues((prevValues) => ({
  //     ...prevValues,
  //     [fieldId]: value
  //   }));
  // };

  // const handleClearSearch = () => {
  //   setFormValues(initialState);
  //   setSelectedBusinessGroup(null); // Reset selected business group
  //   setNatureOfInitiativeOptions([]); // Reset options to an empty array
  //   setBusinessGroupOptions([]); // Reset options to an empty array
  //   setOrganizationUnitOptions([]); // Clear organization unit options
  //   // sessionStorage.removeItem("formValues"); // Clear saved data
  //   onSearch(initialState);
  // };

  const handleClearSearch = () => {
    const clearedFormValues = {
      ...initialState,
      Command: "Default"
    };
    
    // setFormValues(initialState);
    setFormValues(clearedFormValues);
    setSelectedBusinessGroup(null);
    setOrganizationUnitOptions([]);
    // onSearch(initialState);
    // onSearch(initialState, {
    onSearch(clearedFormValues, {
      intNatureOfDemandName: natureOfInitiativeOptions.find(opt => opt.key === "1")?.text || "",
      strStatusName: initiativeStatusOptions.find(opt => opt.key === "6")?.text || ""
    });    

    // Clear saved form values from sessionStorage
    // sessionStorage.removeItem("formValues");
    
     // Save the cleared (initial) values back to sessionStorage
    // sessionStorage.setItem("formValues", JSON.stringify(initialState));
    sessionStorage.setItem("formValues", JSON.stringify(clearedFormValues));
  };

  const handleSearchClick = () => {
    // const filteredFormValues = Object.fromEntries(
    //   Object.entries(formValues).filter(([key, value]) => value !== "")
    // );

    const filteredFormValues = {
      ...Object.fromEntries(
        Object.entries(formValues).filter(([key, value]) => value !== "")
      ),
      Command: "Search", // Explicitly set on user search
    };


    // Get labels for selected values
    // const selectedLabels = {
    //   intNatureOfDemandName: natureOfInitiativeOptions.find(opt => opt.key === formValues.intNatureOfDemandID)?.text || "",
    //   strStatusName: initiativeStatusOptions.find(opt => opt.key === formValues.strStatusID)?.text || ""
    // };

    // Call the passed onSearch function with filtered values
    // if (onSearch) {
    //   onSearch(filteredFormValues);
    // }

    if (onSearch) {
      onSearch(filteredFormValues, {
        intNatureOfDemandName: natureOfInitiativeOptions.find(opt => opt.key === formValues.intNatureOfDemandID)?.text || "",
        strStatusName: initiativeStatusOptions.find(opt => opt.key === formValues.strStatusID)?.text || ""
      });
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
            <Label htmlFor="intNatureOfDemandID">Nature of Initiative</Label>
            <Dropdown
              id="intNatureOfDemandID"
              placeholder="Select Nature of Initiative"
              options={natureOfInitiativeOptions}
              onChange={handleInputChange}
              selectedKey={formValues.intNatureOfDemandID}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>

          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="intBusinessGroupID">Business Group</Label>
            <Dropdown
              id="intBusinessGroupID"
              placeholder="Select Business Group"
              options={businessGroupOptions}
              onChange={handleInputChange}
              selectedKey={formValues.intBusinessGroupID}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>

          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="intOrganizationUnit">Organization Unit</Label>
            <Dropdown
              id="intOrganizationUnit"
              placeholder="Select Organization Unit"
              options={organizationUnitOptions}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
              selectedKey={formValues.intOrganizationUnit}
              disabled={!selectedBusinessGroup}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="strTitle">Initiative Title</Label>
            <TextField
              id="strTitle"
              name="strTitle"
              placeholder="Enter Initiative Title"
              value={formValues.strTitle}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>

          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="strDemandCode">Initiative Code</Label>
            <TextField
              id="strDemandCode"
              name="strDemandCode"
              placeholder="Enter Initiative Code"
              value={formValues.strDemandCode}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
            />
          </Stack.Item>

          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="strStatusID">Initiative Status</Label>
            <Dropdown
              id="strStatusID"
              placeholder="Select Initiative Status"
              options={initiativeStatusOptions}
              onChange={handleInputChange}
              selectedKey={formValues.strStatusID}
              styles={{ dropdown: fieldStyle }}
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