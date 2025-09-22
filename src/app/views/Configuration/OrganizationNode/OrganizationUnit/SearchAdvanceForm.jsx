import React, { useEffect, useState } from "react";
import { Label, TextField, Stack, DefaultButton, mergeStyles, getTheme, Dropdown } from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SearchAdvanceForm = ({ onClose, onSearch }) => {
  const initialState = {
    Location: "",
    locationServerName: "",
    LocationCode: "",
    shortCode: "",
    address: "",
    address1: "",
    city: "",
    zip: "",
    state: "",
    CountryID: "",
    Phone1: "",
    Phone2: "",
    fax: "",
    email: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [CountryOptions, setCountryOptions] = useState([]);

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      const params = {
        userID: employeeId,
        FieldName: "countryid",
      };

      const url = `/api/InitiativeDetail/GetDropDownDetails`;
      const countryResponse = await AxiosInstance1.get(url, { params });

      const countryData = countryResponse.data;
      setCountryOptions([
        { key: "", text: "Select Country" },
        ...countryData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: Number(item.id),
          text: item.name
        }))
      ]);
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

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
          <Stack.Item styles={stackItemStyle}>
            <Label htmlFor="Location">Organization Unit</Label>
            <TextField
              id="Location"
              name="Location"
              placeholder="Enter Organization Unit Name"
              value={formValues.Location}
              // onChange={handleInputChange}
              maxLength={50}
              onChange={(e) =>
                setFormValues({ ...formValues, Location: e.target.value })
              }
              styles={stackItemStyle}
            />
          </Stack.Item>
          <Stack.Item styles={stackItemStyle}>
            <Label htmlFor="locationServerName">Organization Unit Server Name</Label>
            <TextField
              id="locationServerName"
              name="locationServerName"
              placeholder="Enter Server Name"
              value={formValues.locationServerName}
              // onChange={handleInputChange}
              maxLength={100}
              onChange={(e) =>
                setFormValues({ ...formValues, locationServerName: e.target.value })
              }
              styles={stackItemStyle}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="LocationCode">Organization Unit Code</Label>
            <TextField
              id="LocationCode"
              name="LocationCode"
              placeholder="Enter Organization Unit Code"
              value={formValues.LocationCode}
              // onChange={handleInputChange}
              maxLength={10}
              onChange={(e) =>
                setFormValues({ ...formValues, LocationCode: e.target.value })
              }
              styles={stackItemStyle}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="shortCode">Short Code</Label>
            <TextField
              id="shortCode"
              name="shortCode"
              placeholder="Enter Short Code"
              value={formValues.shortCode}
              // onChange={handleInputChange}
              maxLength={4}
              onChange={(e) =>
                setFormValues({ ...formValues, shortCode: e.target.value })
              }
              styles={stackItemStyle}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="address">Address 1</Label>
            <TextField
              id="address"
              name="address"
              placeholder="Enter Address 1"
              value={formValues.address}
              // onChange={handleInputChange}
              maxLength={40}
              onChange={(e) =>
                setFormValues({ ...formValues, address: e.target.value })
              }
              styles={stackItemStyle}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="address1">Address 2</Label>
            <TextField
              id="address1"
              name="address1"
              placeholder="Enter Address 2"
              value={formValues.address1}
              // onChange={handleInputChange}
              maxLength={40}
              onChange={(e) =>
                setFormValues({ ...formValues, address1: e.target.value })
              }
              styles={stackItemStyle}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="city">City</Label>
            <TextField
              id="city"
              name="city"
              placeholder="Enter City"
              value={formValues.city}
              // onChange={handleInputChange}
              onChange={(e) =>
                setFormValues({ ...formValues, city: e.target.value })
              }
              maxLength={30}
              styles={stackItemStyle}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="zip">Zip</Label>
            <TextField
              id="zip"
              name="zip"
              placeholder="Enter Zip"
              value={formValues.zip}
              // onChange={handleInputChange}
              maxLength={10}
              onChange={(e) =>
                setFormValues({ ...formValues, zip: e.target.value })
              }
              styles={stackItemStyle}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="state">State</Label>
            <TextField
              id="state"
              name="state"
              placeholder="Enter State"
              value={formValues.state}
              // onChange={handleInputChange}
              onChange={(e) =>
                setFormValues({ ...formValues, state: e.target.value })
              }
              maxLength={20}
              styles={stackItemStyle}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="CountryID">Country</Label>
            <Dropdown
              id="CountryID"
              name="CountryID"
              placeholder="Select Country"
              options={CountryOptions}
              styles={stackItemStyle}
              onChange={handleInputChange}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="Phone1">Phone Number 1</Label>
            <TextField
              id="Phone1"
              name="Phone1"
              placeholder="Enter Phone Number 1"
              value={formValues.Phone1}
              // onChange={handleInputChange}
              onChange={(e) =>
                setFormValues({ ...formValues, Phone1: e.target.value })
              }
              styles={stackItemStyle}
              maxLength={50}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="Phone2">Phone Number 2</Label>
            <TextField
              id="Phone2"
              name="Phone2"
              placeholder="Enter Phone Number 2"
              value={formValues.Phone2}
              // onChange={handleInputChange}
              onChange={(e) =>
                setFormValues({ ...formValues, Phone2: e.target.value })
              }
              styles={stackItemStyle}
              maxLength={50}
            />
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="fax">Fax</Label>
            <TextField
              id="fax"
              name="fax"
              placeholder="Enter Fax"
              value={formValues.fax}
              // onChange={handleInputChange}
              onChange={(e) =>
                setFormValues({ ...formValues, fax: e.target.value })
              }
              maxLength={50}
              styles={stackItemStyle}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="email">Email</Label>
            <TextField
              id="email"
              name="email"
              placeholder="Enter Email"
              value={formValues.email}
              // onChange={handleInputChange}
              onChange={(e) =>
                setFormValues({ ...formValues, email: e.target.value })
              }
              maxLength={50}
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
