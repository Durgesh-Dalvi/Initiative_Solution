import React, { useState } from "react";
import { Label, TextField, Stack, DefaultButton, mergeStyles, getTheme } from "@fluentui/react";

const SearchAdvanceForm = ({ onClose, onSearch }) => {
  const initialState = {
    BusinessGroupCode: "",
    BusinessGroupName: "",
  };

  const [formValues, setFormValues] = useState(initialState);

  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;

    setFormValues((prevValues) => ({
      ...prevValues,
      [fieldId]: value
    }));
  };

  const handleClearSearch = () => {
    setFormValues(initialState);

    // Clear saved form values from sessionStorage
    sessionStorage.removeItem("formValues");
    
    // Call onSearch with empty filters to clear the search
    if (onSearch) {
      onSearch(initialState);
    }
  };

  const handleSearchClick = () => {
    // Trim leading/trailing spaces from all string fields
    const trimmedValues = Object.fromEntries(
      Object.entries(formValues).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : value
      ])
    );

    // Filter out empty/null values
    const filteredFormValues = Object.fromEntries(
      Object.entries(trimmedValues).filter(([key, value]) => value !== "" && value !== null)
    );

    // Save to sessionStorage
    sessionStorage.setItem("formValues", JSON.stringify(filteredFormValues));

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

  return (
    <div className={boxStyle}>
      <Stack tokens={{ childrenGap: 15 }}>
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="BusinessGroupCode"> Group Code </Label>
            <TextField
              id="BusinessGroupCode"
              name="BusinessGroupCode"
              placeholder="Enter Group Code"
              value={formValues.BusinessGroupCode}
              // onChange={handleInputChange}
              onChange={(e) =>
                setFormValues({ ...formValues, BusinessGroupCode: e.target.value.slice(0, 10) })
              }
              styles={fieldStyle}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="BusinessGroupName"> Business Group </Label>
            <TextField
              id="BusinessGroupName"
              name="BusinessGroupName"
              placeholder="Enter Business Group"
              value={formValues.BusinessGroupName}
              // onChange={handleInputChange}
              onChange={(e) =>
                setFormValues({ ...formValues, BusinessGroupName: e.target.value.slice(0, 50) })
              }
              styles={fieldStyle}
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
