import React, { useState, useEffect } from "react";
import {
  Label,
  Dropdown,
  TextField,
  Stack,
  DefaultButton,
  DatePicker,
  DayOfWeek,
  getTheme,
  mergeStyles
} from "@fluentui/react";
import { format } from "date-fns";
import axios from "axios";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";
// currentFilters Added By Madhuri.K On 30-05-2025
const SearchAdvanceForm = ({ onClose, onSearch, currentFilters, onClearSearch }) => {
  const initialState = {
    initiationDate: null,
    isActive: "",
    natureOfInitiativeId: "",
    initiativeTitle: "",
    demandCode: "",
    StageID: "",
    createdBy: ""
  };
  
  // Initialize form values with current filters if they exist
  const [formValues, setFormValues] = useState(() => {
    if (currentFilters) {
      return {
        ...initialState,
        ...currentFilters
      };
    }
    return initialState;
  });
  
  const [snoozeactive, setsnoozeactive] = useState([]);
  const [natureOfInitiativeOptions, setNatureOfInitiativeOptions] = useState([]);
  const [stageOptions, setstageOptions] = useState([]);
  const [active_snooze_createdby, setSubmittedByOptions] = useState([]);
  
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;

  // Update form values when currentFilters prop changes
  useEffect(() => {
    if (currentFilters) {
      setFormValues(prevValues => ({
        ...prevValues,
        ...currentFilters
      }));
    }
  }, [currentFilters]);

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

const fetchDropdownOptions = async () => {
  const user = JSON.parse(sessionStorage.getItem("user")) || {};
  const employeeId = user.employeeId;
  const initiativesID = 1;            // ← TODO: wire this up dynamically

  try {
    // ▸ Fire all requests at once
    const [
      natureRes,
      activeRes,
      stagesRes,
      createdRes,
    ] = await Promise.all([
      AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
        params: { userID: employeeId, EmpID: employeeId, FieldName: "noi" },
      }),
      AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
        params: { IdeaId: initiativesID, userID: employeeId, FieldName: "snoozeactive" },
      }),
      AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
        params: { EmpID: employeeId, userID: employeeId, FieldName: "wliststage" },
      }),
      AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
        params: { EmpID: employeeId, userID: employeeId, FieldName: "active_snooze_createdby" },
      }),
    ]);

    /* Utility — cope gracefully with an empty or malformed body */
    const pick = (res) =>
      res?.data?.data?.listInitiativeDetailDropDownEntity ?? [];

    // ▸ Populate state
    setNatureOfInitiativeOptions(
      pick(natureRes).map(({ id, name }) => ({ key: id, text: name }))
    );
    setsnoozeactive(
      pick(activeRes).map(({ id, name }) => ({ key: id, text: name }))
    );
    setstageOptions(
      pick(stagesRes).map(({ id, name }) => ({ key: id, text: name }))
    );
    setSubmittedByOptions(
      pick(createdRes).map(({ name }) => ({ key: name, text: name || "Unknown" }))
    );
  } catch (err) {
    console.error("Dropdown fetch failed:", err);
    toast.error("Couldn’t load dropdown data. Please retry.");
  }
};


  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;
  
    updateFormValues(fieldId, value, option);
  };
  
  const updateFormValues = (fieldId, value, option) => {
    setFormValues((prevValues) => {
      const updatedValues = {
        ...prevValues,
        [fieldId]: value,
      };
  
      if (fieldId === "createdBy") {
        if (option) {
          // When selecting from dropdown, show the display name
          updatedValues.createdBy = option.text;  
        } else {
          // When automatically setting the logged-in user, show the ID
          updatedValues.createdBy = userID;
        }
      }
  
      return updatedValues;
    });
  };
  
  const handleDateChange = (date, id) => {
    console.log("Selected Date (Raw):", date);

    if (!date) return;

    const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    console.log("Converted Local Date:", localDate);

    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: localDate,
    }));
  };


  const formatDate = (date) => {
    if (!date) return "";
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date); // Format as '29 Jan 2025'
  };

  const parseDateFromString = (dateString) => {
    const [day, month, year] = dateString.split(" ");
    const monthIndex = new Date(`${month} 1`).getMonth(); // Convert month name to index
    return new Date(year, monthIndex, day);
  };

  const handleClearSearch = () => {
    setFormValues(initialState); // Reset form values
    if (onClearSearch) {
      onClearSearch(); // Call parent's clear search handler
    }
    if (onSearch) {
      onSearch(initialState); // Notify parent about cleared form
    }
  };

  const handleSearchClick = () => {
    const filteredFormValues = { ...formValues };

    // Ensure isActive is a Boolean, otherwise set as empty string
    filteredFormValues.isActive =
      filteredFormValues.isActive === true
        ? true
        : filteredFormValues.isActive === false
          ? false
          : "";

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

  const fieldWidth = "320px";
  const fieldStyle = { width: "100%" };
  
  return (
    <div className={boxStyle}>
      <Stack tokens={{ childrenGap: 15 }}>
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item styles={{ root: { width: fieldWidth } }}>
            <Label htmlFor="isActive">Active</Label>
            <Dropdown
              id="isActive"
              placeholder="Select Active Status"
              options={[
                { key: true, text: "Yes" }, // Send Boolean `true`
                { key: false, text: "No" }, // Send Boolean `false`
              ]}
              selectedKey={formValues.isActive}
              onChange={(e, option) => setFormValues((prev) => ({ ...prev, isActive: option.key }))}
            />
          </Stack.Item>

          <Stack.Item styles={{ root: { width: fieldWidth } }}>
            <Label htmlFor="natureOfInitiativeId">Nature of Initiative</Label>
            <Dropdown
              id="natureOfInitiativeId"
              placeholder="Select Nature of Initiative"
              options={natureOfInitiativeOptions}
              selectedKey={formValues.natureOfInitiativeId}
              onChange={handleInputChange}
            />
          </Stack.Item>

          <Stack.Item styles={{ root: { width: fieldWidth } }}>
            <Label htmlFor="initiativeTitle">Initiative Title</Label>
            <TextField
              id="initiativeTitle"
              name="initiativeTitle"
              placeholder="Enter Initiative Title"
              value={formValues.initiativeTitle}
              onChange={handleInputChange}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item styles={{ root: { width: fieldWidth } }}>
            <Label htmlFor="demandCode">Initiative Code</Label>
            <TextField
              id="demandCode"
              name="demandCode"
              placeholder="Enter Initiative Code"
              value={formValues.demandCode}
              onChange={handleInputChange}
            />
          </Stack.Item>

          <Stack.Item styles={{ root: { width: fieldWidth } }}>
            <Label htmlFor="initiationDate">Initiation Date</Label>
            <DatePicker
              id="initiationDate"
              placeholder="Select Initiation Date"
              ariaLabel="Select Initiation Date"
              value={formValues?.initiationDate}
              onSelectDate={(date) => handleDateChange(date, "initiationDate")}
              styles={fieldStyle}
            />
          </Stack.Item>

          <Stack.Item styles={{ root: { width: fieldWidth } }}>
            <Label htmlFor="StageID">Stage</Label>
            <Dropdown
              id="StageID"
              placeholder="Select Stage"
              options={stageOptions}
              selectedKey={formValues.StageID}
              onChange={handleInputChange}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item styles={{ root: { width: fieldWidth } }}>
            <Label htmlFor="createdBy">Created By</Label>
            <Dropdown
              id="createdBy"
              placeholder="Select Created By"
              options={active_snooze_createdby}
              selectedKey={formValues.createdBy}
              onChange={(e, option) => setFormValues((prev) => ({ ...prev, createdBy: option.key }))}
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
