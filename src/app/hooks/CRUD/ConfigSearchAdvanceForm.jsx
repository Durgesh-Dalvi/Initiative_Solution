import React, { useState, useEffect } from "react";
import {
  Label,
  Dropdown,
  TextField,
  Stack,
  DefaultButton,
  getTheme,
  mergeStyles,
  Checkbox,
  DatePicker
} from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const ConfigSearchAdvanceForm = ({ onClose, onSearch, searchFilters = {}, onClearFilters, fields = [] }) => {
  // Build initial state from fields
  const initialState = fields.reduce((acc, field) => {
    if (field.type === "checkbox") {
      acc[field.name] = false;
    } else if (field.type === "date") {
      acc[field.name] = null;
    } else {
      acc[field.name] = field.defaultValue || "";
    }
    return acc;
  }, {});

  const [formValues, setFormValues] = useState(initialState);

  useEffect(() => {
    if (searchFilters && Object.keys(searchFilters).length > 0) {
      // Map API filter keys back to form field names
      const mappedFilters = {};
      Object.entries(searchFilters).forEach(([key, value]) => {
        if (key === 'Details') {
          mappedFilters.businessValue = value;
        } else if (key === 'Description') {
          mappedFilters.description = value;
        } else {
          mappedFilters[key] = value;
        }
      });
      
      setFormValues(prevValues => ({
        ...initialState,
        ...mappedFilters
      }));
    } else {
      setFormValues(initialState);
    }
  }, [searchFilters, fields]);

  useEffect(() => {
    sessionStorage.removeItem("formValues"); // Clears sessionStorage on page refresh
  }, []);

  const handleInputChange = (e, option) => {
    let fieldName = "";
    let value = "";

    if (option && option.key !== undefined) {
      // For dropdowns - get field name from the event target or use a different approach
      fieldName = e.target?.id || e.target?.name || "";
      // If we can't get the field name from the event, try to find it from the fields array
      if (!fieldName) {
        const field = fields.find(f => f.options === e.target?.options);
        fieldName = field?.name || "";
      }
      value = option.key;
    } else if (e && e.target) {
      // For text inputs, textareas, and checkboxes
      fieldName = e.target.name || e.target.id || "";
      value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    }

    if (fieldName) {
      setFormValues(prev => ({
        ...prev,
        [fieldName]: value
      }));
    }
  };

  const handleDateChange = (date, fieldName) => {
    setFormValues(prev => ({
      ...prev,
      [fieldName]: date
    }));
  };

  const handleClearSearch = () => {
    setFormValues(initialState);
    if (onClearFilters) {
      onClearFilters();
    } else if (onSearch) {
      onSearch(initialState);
    }
    sessionStorage.removeItem("formValues");
  };

  const handleSearchClick = () => {
    const filteredFormValues = Object.fromEntries(
      Object.entries(formValues).filter(([key, value]) => {
        // For checkboxes, include if they are true
        // For other fields, include if they have a value
        return value !== "" && value !== null && value !== undefined;
      })
    );
    if (onSearch) {
      onSearch(filteredFormValues);
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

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
          {fields.map((field) => (
            <Stack.Item key={field.name} grow styles={stackItemStyle}>
              <Label htmlFor={field.name}>{field.label}</Label>
              {field.type === "dropdown" ? (
                <Dropdown
                  id={field.name}
                  placeholder={field.placeholder}
                  options={field.options || []}
                  onChange={(e, option) => {
                    setFormValues(prev => ({
                      ...prev,
                      [field.name]: option?.key || ""
                    }));
                  }}
                  styles={{ dropdown: fieldStyle }}
                  selectedKey={formValues[field.name]}
                />
              ) : field.type === "date" ? (
                <DatePicker
                  id={field.name}
                  placeholder={field.placeholder}
                  value={formValues[field.name]}
                  onSelectDate={(date) => handleDateChange(date, field.name)}
                  styles={{ root: fieldStyle }}
                />
              ) : field.type === "textarea" ? (
                <TextField
                  id={field.name}
                  name={field.name}
                  multiline
                  placeholder={field.placeholder}
                  value={formValues[field.name] || ""}
                  onChange={handleInputChange}
                  styles={{ field: fieldStyle }}
                />
              ) : field.type === "checkbox" ? (
                <Checkbox
                  id={field.name}
                  name={field.name}
                  checked={formValues[field.name] || false}
                  onChange={handleInputChange}
                  label=""
                />
              ) : (
                <TextField
                  id={field.name}
                  name={field.name}
                  placeholder={field.placeholder}
                  value={formValues[field.name] || ""}
                  onChange={handleInputChange}
                  styles={{ field: fieldStyle }}
                />
              )}
            </Stack.Item>
          ))}
        </Stack>
        <Stack horizontal horizontalAlign="end" tokens={{ childrenGap: 10 }}>
          <DefaultButton text="Close" onClick={handleClose} />
          <DefaultButton text="Clear Search" onClick={handleClearSearch} />
          <DefaultButton text="Search" primary onClick={handleSearchClick} />
        </Stack>
      </Stack>
    </div>
  );
};

export default ConfigSearchAdvanceForm;