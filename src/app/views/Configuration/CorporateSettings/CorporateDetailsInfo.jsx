import React, { useState, useEffect } from "react";
import { Label, Dropdown, TextField, Stack, DefaultButton, DatePicker } from "@fluentui/react";
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Tooltip } from "@mui/material";

const CorporateDetailsInfo = ({ searchFilters }) => {
    const initialState = {
      MaxItemsList: "",
      RowsPerPage: "",
      PasswordLinks: null,
      SMTPServerPort: null,
      SMTPServer: "",
      DeleteAttachment: "",
      CDBGraphElements: "",
      CDBGraphHeight: "",
      DateFormat: "",
      InputDateFormat: "1",
      CompDetlsDefPage: "",
      AllowEditing: "",
      AutoActivateIni: "4.0",
      MetricCalcStartDate: "",
      AdhocIniDays: "",
      WhizibleIntegration: "",
      CListMakerFcnality: ""
    };

    const [formValues, setFormValues] = useState(initialState);

    // Retrieve saved state on mount
    useEffect(() => {
      const savedState = sessionStorage.getItem("searchFormState");
      if (savedState) {
        setFormValues(JSON.parse(savedState));
      }
    }, []);

    // Update sessionStorage whenever formValues change
    useEffect(() => {
      sessionStorage.setItem("searchFormState", JSON.stringify(formValues));
    }, [formValues]);

    const handleInputChange = (e, option) => {
      const fieldId = e.target.id || e.target.name;
      const value = option?.key || e.target.value;

      setFormValues((prevValues) => ({
        ...prevValues,
        [fieldId]: value
      }));
    };

    const handleDateChange = (date, id) => {
      setFormValues((prevValues) => ({
        ...prevValues,
        [id]: date
      }));
    };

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

    const alignRight = {
      root: {
        flexGrow: 1,
        minWidth: "200px",
        maxWidth: "300px",
        alignSelf: "flex-end"
      }
    };

    const alignCenter = {
      root: {
        flexGrow: 1,
        minWidth: "200px",
        maxWidth: "300px",
        alignSelf: "center"
      }
    };

    const DateFormatOption = [
        { key: "1", text:"DD/MM/YYYY" },
        { key: "2", text:"MM/DD/YYYY" }
    ]

    const AllowedLoginsOptions = [
        { key: "Login1", text:"Admin" },
        { key: "Login2", text:"Developer" }
    ]

    return (
      <div className="above-form-container">
        <Stack tokens={{ childrenGap: 15 }}>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="MaxItemsList" className="required">
                Maximum Items to Show in List
              </Label>
              <TextField
                id="MaxItemsList"
                name="MaxItemsList"
                placeholder="Enter Items"
                value={formValues.amount}
                onChange={handleInputChange}
                type="number"
                min={0}
                // step="0.01"
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="RowsPerPage" className="required">
                Rows Per Page for Query Output
              </Label>
              <TextField
                id="RowsPerPage"
                name="RowsPerPage"
                placeholder="Enter Rows Per Page"
                value={formValues.RowsPerPage}
                onChange={handleInputChange}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item horizontal grow styles={stackItemStyle} className="pt-4">
              <Label htmlFor="PasswordLinks" className="d-inline">
                Show Password Links
              </Label>
              {/* <TextField
                id="RowsPerPage"
                name="RowsPerPage"
                placeholder="Enter Rows per page for Query output"
                value={formValues.RowsPerPage}
                onChange={handleInputChange}
                styles={fieldStyle}
              /> */}
              <input id="PasswordLinks" type="checkbox" className="ms-2" />
            </Stack.Item>
          </Stack>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="SMTPServerPort">SMTP Server Port</Label>
              <TextField
                id="SMTPServerPort"
                name="SMTPServerPort"
                placeholder="Enter Port"
                value={formValues.SMTPServerPort}
                onChange={handleInputChange}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={alignCenter}>
              <Label htmlFor="SMTPServer">SMTP Server</Label>
              <TextField
                id="SMTPServer"
                name="SMTPServer"
                placeholder="Enter SMTP Server"
                value={formValues.SMTPServer}
                onChange={handleInputChange}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={alignRight} className="">
              <Label htmlFor="DeleteAttachment" className="d-inline">Delete Attachment Physically</Label>
              <input id="DeleteAttachment" type="checkbox" className="ms-2" />
            </Stack.Item>
          </Stack>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="CDBGraphElements">Number of CDB Graph Elements</Label>
              <TextField
                id="CDBGraphElements"
                name="CDBGraphElements"
                placeholder="Enter CDB Graph Elements"
                value={formValues.CDBGraphElements}
                onChange={handleInputChange}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={alignCenter}>
              <Label htmlFor="CDBGraphHeight">CDB Graph Height</Label>
              <TextField
                id="CDBGraphHeight"
                name="CDBGraphHeight"
                placeholder="Enter CDB Graph Height"
                value={formValues.CDBGraphHeight}
                onChange={handleInputChange}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={alignRight}>
              <Label htmlFor="DateFormat" className="required">
                Date Format
              </Label>
              <Dropdown
                id="DateFormat"
                placeholder="Select Date Format"
                options={DateFormatOption}
                styles={fieldStyle}
              />
            </Stack.Item>
          </Stack>

          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="InputDateFormat" className="">
                Input Date Format
              </Label>
              <Dropdown
                id="InputDateFormat"
                placeholder="Select Date Format"
                options={DateFormatOption}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="CompDetlsDefPage" className="">
                Company Details for Default Page
              </Label>
              <TextField
                id="CompDetlsDefPage"
                name="CompDetlsDefPage"
                multiline
                placeholder="Enter Details"
                value={formValues.CompDetlsDefPage}
                onChange={handleInputChange}
                styles={fieldStyle}
              />
            </Stack.Item>
          </Stack>

          <hr />

          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={alignCenter}>
              <Label htmlFor="AllowEditing" className="d-inline">Allow Editing in Watchlist</Label>
              <input id="AllowEditing" type="checkbox" className="ms-2" /> 
              <Tooltip title="[Allow to update initiative data even if pending with other stakeholders for action]">
                <InfoOutlinedIcon style={{ fontSize: 13, color: "#f98e4d", marginLeft: 5, marginBottom: 5 }} />
              </Tooltip>
            </Stack.Item>
            <Stack.Item grow styles={alignCenter}>
              <Label htmlFor="AutoActivateIni" className="d-inline">Auto Activate Initiative</Label>
              <input id="AutoActivateIni" type="checkbox" className="ms-2" />
              <Tooltip title="[It will activate initiative automatically after the number of days set for initiative ">
                <InfoOutlinedIcon style={{ fontSize: 13, color: "#f98e4d", marginLeft: 5, marginBottom: 5 }} />
              </Tooltip>
            </Stack.Item>
          </Stack>

          <hr />

          <p style={{fontWeight: 600}}>Metric Settings</p>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="MetricCalcStartDate" className="required">
                Metric Calculation Start Date
              </Label>
              <DatePicker
                id="MetricCalcStartDate"
                placeholder="Select Start Date"
                ariaLabel="Select Start Date"
                value={formValues.MetricCalcStartDate}
                onSelectDate={(date) => handleDateChange(date, "MetricCalcStartDate")}
                styles={fieldStyle}
              />
            </Stack.Item>
          </Stack>

          <hr />

          <p style={{fontWeight: 600}}>Initiative Settings</p>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="AdhocIniDays" className="">
                Ad-hoc Initiative Days
              </Label>
              <TextField
                id="AdhocIniDays"
                name="AdhocIniDays"
                placeholder="Enter Days"
                value={formValues.AdhocIniDays}
                onChange={handleInputChange}
                styles={fieldStyle}
              />
            </Stack.Item>
            <Stack.Item grow styles={alignCenter} className="pt-4">
              <Label htmlFor="WhizibleIntegration" className="d-inline">Enable Whizible Integration</Label>
              <input id="WhizibleIntegration" type="checkbox" className="ms-2" />
              <Tooltip title="[When checked enables Initiative conversion and linking to Whizible Project/Module/Milestone/Deliverable.]">
                <InfoOutlinedIcon style={{ fontSize: 13, color: "#f98e4d", marginLeft: 5, marginBottom: 5 }} />
              </Tooltip>
            </Stack.Item>
          </Stack>

          <hr />

          <p style={{fontWeight: 600}}>CheckList Settings</p>
          <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
            <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="CListMakerFcnality">Enable Checklist Maker Functionality</Label>
              <Dropdown
                id="LDateFormat"
                placeholder="Select Date Format"
                options={DateFormatOption}
                styles={fieldStyle}
              />
            </Stack.Item>
          </Stack>
        </Stack>
      </div>
    );
}

export default CorporateDetailsInfo
