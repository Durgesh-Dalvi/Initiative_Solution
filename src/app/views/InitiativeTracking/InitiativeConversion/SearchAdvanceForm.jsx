import React, { useState, useEffect } from "react";
import {
  Label,
  Dropdown,
  TextField,
  Stack,
  DefaultButton,
  getTheme,
  mergeStyles,
  DatePicker
} from "@fluentui/react";
import fetchFilters from "../../../hooks/SearchFilters/filters";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SearchAdvanceForm = ({ onClose, onSearch, initialValues }) => {
  // Define initial state with only necessary fields
  const initialState = {
    initiativeTitle: "",
    noi: "",
    initiativeCode: "",
    startDate: null,
    endDate: null,
    CovertAsCompleted: "",
  };

  // const [formValues, setFormValues] = useState(initialState);
  const [formValues, setFormValues] = useState(initialValues || initialState);

  const [organizationUnitOptions, setOrganizationUnitOptions] = useState([]);
  const [NOIOption, setNOIOption] = useState([]);
  const [AsCompletedOption, setAsCompletedOption] = useState([]);
 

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
    // 🔹 Fetch Size options
    const natureResponse = await AxiosInstance1.get(
      `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=noi`,
      // {
      //   method: "GET",
      //   headers: {
      //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
      //   }
      // }
    );

    if (natureResponse.status !== 200) {
      throw new Error("Failed to fetch Size options");
    }

    const noi = natureResponse?.data;
    setNOIOption(
      noi.data.listInitiativeDetailDropDownEntity.map((item) => ({
        key: item.id,
        text: item.name
      }))
    );
     try {
  const completedUrl = `api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=CovertAsCompleted&EmpID=${employeeId}`;
  const completedResponse = await AxiosInstance1.get(completedUrl, {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
    }
  });

  const completedData = completedResponse.data;

  if (completedData?.data?.listInitiativeDetailDropDownEntity?.length > 0) {
    const dropdownItems = completedData.data.listInitiativeDetailDropDownEntity
      .filter(item => item.name) // Optional: filter null/undefined
      .map(item => ({
        key: item.id,
        text: item.name
      }));

    setAsCompletedOption(dropdownItems); //  Set your dropdown options
  } else {
    console.error("No CovertAsCompleted options received or invalid format");
    setAsCompletedOption([]); // fallback
  }
} catch (error) {
  console.error("Error fetching CovertAsCompleted dropdown:", error);
  setAsCompletedOption([]); // fallback
}

    // 🔹 Fetch Organization Unit options
    const orgUnitResponse = await AxiosInstance1.get(
      `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=organizationunitid&EmpID=${employeeId}`,
      // {
      //   method: "GET",
      //   headers: {
      //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
      //   }
      // }
    );

    if (orgUnitResponse.status !== 200) {
      throw new Error("Failed to fetch Organization Unit options");
    }

    const orgUnits = orgUnitResponse?.data;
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
  if (onSearch) {
    onSearch(initialState);
  }
  // Do not clear dropdown options; this prevents them from working after reset
  sessionStorage.removeItem("formValues");
};

const handleSearchClick = () => {
  const filteredFormValues = Object.fromEntries(
    Object.entries(formValues).filter(([key, value]) => value !== "")
  );

  if (onSearch) {
    onSearch(filteredFormValues); // Send actual search values
  }
};

  const handleDateChange = (date, id) => {
    if (!date) {
      setFormValues((prevValues) => ({
        ...prevValues,
        [id]: null, // Ensure null is set if date is not selected
      }));
      return;
    }
  
    // Convert to "YYYY-MM-DD" format
    // const formattedDate = date.toISOString().split("T")[0];
    const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    console.log("Formatted Date:", formattedDate);
  
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: formattedDate, // Store formatted date
    }));
  };

  // Define styles for the box
  const boxStyle = mergeStyles({
    border: `1px solid ${getTheme().palette.neutralLight}`,
    padding: "20px",
    borderRadius: "5px",
    marginBottom: "20px"
  });
  
  const fieldStyle = { width: "300px" }; 
  const fieldWidth = { width: "300px" };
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
            <Label htmlFor="noi">Nature of Initiative</Label>
            <Dropdown
              id="noi"
              placeholder="Select Nature of Initiative"
              options={NOIOption}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
              selectedKey={formValues.noi}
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
            <Label htmlFor="startDate">Start Date</Label>
           <DatePicker
                       id="startDate"
                       placeholder="Select Start Date"
                       value={formValues.startDate ? new Date(formValues.startDate) : null}
                       onSelectDate={(date) => handleDateChange(date, "startDate")}
                       styles={{ textField: fieldWidth }}
                     />
          </Stack.Item> 
         <Stack.Item>
                     <Label htmlFor="endDate">End Date</Label>
                     <DatePicker
                       id="endDate"
                       placeholder="Select End Date"
                       value={formValues.endDate ? new Date(formValues.endDate) : null}
                       onSelectDate={(date) => handleDateChange(date, "endDate")}
                       styles={{ textField: fieldWidth }}
                     />
         
                   </Stack.Item>
                   
                   <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="CovertAsCompleted">Mark as completed </Label>
            <Dropdown
              id="CovertAsCompleted"
              placeholder="Select Mark as completed"
              options={AsCompletedOption}
              onChange={handleInputChange}
              styles={{ dropdown: fieldStyle }}
              selectedKey={formValues.CovertAsCompleted}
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

