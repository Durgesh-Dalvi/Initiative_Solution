import React, { useState, useEffect } from "react";
import {
  Label,
  Dropdown,
  TextField,
  Stack,
  DefaultButton,
  getTheme,
  mergeStyles,
  DatePicker // Import DatePicker component
} from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
// searchFilters Added By Madhuri.K On 29-05-2025
const SearchAdvanceForm = ({ onClose, onSearch, searchFilters }) => {
  const initialState = {
    auditTypeID: "",
    title: "",
    plannedStartDate: "",
    plannedEndDate: "",
    actualFromDate: "",
    actualToDate: "",
    duration: "",
    checklistId: "",
    status: ""
  };

  const [formValues, setFormValues] = useState(initialState);
  const [auditTypeOptions, setAuditTypeOptions] = useState([]);
  const [checklistOptions, setChecklistOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
// Added By Madhuri.K On 29-05-2025
  // Initialize form with existing search filters
  useEffect(() => {
    if (searchFilters) {
      setFormValues({
        auditTypeID: searchFilters.auditTypeID || "",
        title: searchFilters.title || "",
        plannedStartDate: searchFilters.plannedStartDate || "",
        plannedEndDate: searchFilters.plannedEndDate || "",
        actualFromDate: searchFilters.actualFromDate || "",
        actualToDate: searchFilters.actualToDate || "",
        duration: searchFilters.duration || "",
        checklistId: searchFilters.checklistId || "",
        status: searchFilters.status || ""
      });
    }
  }, [searchFilters]);

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const initiativesID = 1;

      const fetchOptions = async (fieldName) => {
        const auditTypeResponse = await AxiosInstance1.get(
          `/api/InitiativeDetail/GetDropDownDetails?IdeaId=${initiativesID}&userID=${employeeId}&FieldName=${fieldName}`,
          // {
          //   method: "GET",
          //   headers: {
          //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
          //   }
          // }
        );
        // if (!auditTypeResponse.ok) throw new Error(`Failed to fetch ${fieldName} options`);
        const data = auditTypeResponse.data;
        return data.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }));
      };

      setAuditTypeOptions([
        { key: "", text: "Select Audit Type" },
        ...(await fetchOptions("AuditType"))
      ]);

       // Fetch Status By options
       const StatusResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?&userID=${employeeId}&FieldName=ExternalAuditstatus`,
        // {
        //   method: "GET",
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
        //   }
        // }
      );

      // if (!StatusResponse.ok) {
      //   throw new Error("Failed to fetch Status To options");
      // }

      const StatusData = StatusResponse.data;
      setStatusOptions(
        StatusData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: item.id,
          text: item.name
        }))
      );
       // Fetch Checklist By options
       const ChecklistResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?&userID=${employeeId}&FieldName=AuditChecklist`,
        // {
        //   method: "GET",
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
        //   }
        // }
      );

      // if (!ChecklistResponse.ok) {
      //   throw new Error("Failed to fetch Checklist To options");
      // }

      const ChecklistData = ChecklistResponse.data;
      setChecklistOptions(
        ChecklistData.data.listInitiativeDetailDropDownEntity.map((item) => ({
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

    setFormValues((prevValues) => ({
      ...prevValues,
      [fieldId]: value
    }));
  };

  const handleDateChange = (date, id) => {
    if (!date) {
      setFormValues((prevValues) => ({
        ...prevValues,
        [id]: "", // Set empty string instead of null
      }));
      return;
    }
  
    // Convert to "YYYY-MM-DD" format
    const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    console.log("Formatted Date:", formattedDate);
  
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: formattedDate, // Store formatted date
    }));
  };
  
  const parseDateFromString = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date;
  };

  const handleClearSearch = () => {
    setFormValues(initialState);
    onSearch(initialState); // This will clear all filters
  };

  const handleSearchClick = () => {
    const filteredFormValues = Object.fromEntries(
      Object.entries(formValues).filter(([_, value]) => value !== "" && value !== null && value !== undefined)
    );
  
    console.log("Filtered Search Values:", filteredFormValues);
  
    if (onSearch) {
      onSearch(formValues); // Send all form values, let parent handle filtering
    }
  };
  
  const boxStyle = mergeStyles({
    border: `1px solid ${getTheme().palette.neutralLight}`,
    padding: "20px",
    borderRadius: "5px",
    marginBottom: "20px"
  });

  const fieldWidth = { width: "300px" };

  return (
    <div className={boxStyle}>
      <Stack tokens={{ childrenGap: 15 }}>
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item>
            <Label htmlFor="auditTypeID">Audit Type</Label>
            <Dropdown
              id="auditTypeID"
              placeholder="Select Audit Type"
              options={auditTypeOptions}
              onChange={handleInputChange}
              selectedKey={formValues.auditTypeID || ""}
              styles={{ dropdown: fieldWidth }}
            />
          
          </Stack.Item>
          <Stack.Item>
            <Label htmlFor="title">Title</Label>
            <TextField
              id="title"
              name="title"
              placeholder="Enter Title"
              value={formValues.title}
              onChange={handleInputChange}
              styles={{ field: fieldWidth }}
            />
          </Stack.Item>
          <Stack.Item>
            <Label htmlFor="plannedStartDate">Planned Start Date</Label>
            <DatePicker
              id="plannedStartDate"
              placeholder="Select Planned Start Date"
              value={parseDateFromString(formValues.plannedStartDate)}
              onSelectDate={(date) => handleDateChange(date, "plannedStartDate")}
              styles={{ textField: fieldWidth }}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item>
            <Label htmlFor="plannedEndDate">Planned End Date</Label>
            <DatePicker
              id="plannedEndDate"
              placeholder="Select Planned End Date"
              value={parseDateFromString(formValues.plannedEndDate)}
              onSelectDate={(date) => handleDateChange(date, "plannedEndDate")}
              styles={{ textField: fieldWidth }}
            />
          </Stack.Item>
          <Stack.Item>
            <Label htmlFor="actualFromDate">Actual From Date</Label>
            <DatePicker
              id="actualFromDate"
              placeholder="Select Actual From Date"
              value={parseDateFromString(formValues.actualFromDate)}
              onSelectDate={(date) => handleDateChange(date, "actualFromDate")}
              styles={{ textField: fieldWidth }}
            />
          </Stack.Item>
          <Stack.Item>
            <Label htmlFor="actualToDate">Actual To Date</Label>
            <DatePicker
              id="actualToDate"
              placeholder="Select Actual To Date"
              value={parseDateFromString(formValues.actualToDate)}
              onSelectDate={(date) => handleDateChange(date, "actualToDate")}
              styles={{ textField: fieldWidth }}
            />

          </Stack.Item>
        </Stack>
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item>
            <Label htmlFor="duration">Duration</Label>
            <TextField
              id="duration"
              name="duration"
              placeholder="Enter Duration"
              value={formValues.duration}
              onChange={handleInputChange}
              styles={{ field: fieldWidth }}
            />
          </Stack.Item>

          <Stack.Item>
            <Label htmlFor="checklistId">Checklist</Label>
            <Dropdown
              id="checklistId"
              placeholder="Select Checklist"
              options={checklistOptions}
              onChange={handleInputChange}
              selectedKey={formValues.checklistId} // Bind selected value to form state
              styles={{ dropdown: fieldWidth }}
            />
          </Stack.Item>

          <Stack.Item>
            <Label htmlFor="status">Status</Label>
            <Dropdown
              id="status"
              placeholder="Select Status"
              options={statusOptions}
              onChange={handleInputChange}
              selectedKey={formValues.status} // Bind selected value to form state
              styles={{ dropdown: fieldWidth }}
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
