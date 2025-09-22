import React, { useState, useEffect } from 'react';
import { Box, Drawer, IconButton, Typography, Button, Checkbox, FormControlLabel, Select, MenuItem, InputLabel, FormControl, Tooltip, Paper } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from '@mui/icons-material/Edit';
import { toast } from 'react-toastify';
import { Label, PrimaryButton, Stack, TextField, Dropdown } from '@fluentui/react'
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './CorporateSettingsConfig';
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Table } from 'react-bootstrap';

const DefineTemplatesDrawer = ({ isOpen, onClose, companyInfoID }) => {
  const [page, setPage] = useState(1);
  const [moduleId, setModuleId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [codeTemplates, setCodeTemplates] = useState([]);
  const [codeTemplatesDetails, setCodeTemplatesDetails] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [modalVisible, setModalVisible] = useState(false);
  const [FieldsOptions, setFieldsOptions] = useState([]);
  const [SeparatorOptions, setSeparatorOptions] = useState([]);

  useEffect(() => {
    if(isOpen){
      setModalVisible(false);
    }
  }, [isOpen]);

  const [formValues, setFormValues] = useState({
    codePrefix: "",
    fields: null,
    separator: null,
    codeTemplate: ""
  });

  const fetchDropdownOptions = async (selectedModuleId) => {
    console.log("Fetching dropdown options for moduleId:", selectedModuleId);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      // const FieldUrl = `/api/InitiativeDetail/GetDropDownDetails?pIdeaID=${moduleId}&userID=${employeeId}&FieldName=CodeTemplateFields`;
      const FieldUrl = `/api/InitiativeDetail/GetDropDownDetails?userID=${selectedModuleId}&FieldName=CodeTemplateFields`;
      const FieldResponse = await AxiosInstance1.get(FieldUrl);

      const FieldData = FieldResponse.data;
      setFieldsOptions([
        { key: "", text: "Select Fields" },
        ...FieldData.data.listInitiativeDetailDropDownEntity.map((item) => ({
          key: Number(item.id),
          text: item.name
        }))
      ]);

      // const SeparatorUrl = `/api/InitiativeDetail/GetDropDownDetails?pIdeaID=${moduleId}&userID=${employeeId}&FieldName=TemplateSeparators`;
      const SeparatorUrl = `/api/InitiativeDetail/GetDropDownDetails?userID=${selectedModuleId}&FieldName=TemplateSeparators`;
      const SeparatorResponse = await AxiosInstance1.get(SeparatorUrl);

      const SeparatorData = SeparatorResponse.data;
      setSeparatorOptions([
        { key: "", text: "Select Separator" },
        ...SeparatorData.data.listInitiativeDetailDropDownEntity.map((item) => ({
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

  const handleAppendField = () => {
    if (!formValues.fields) {
      toast.error("Please select field name to append.");
      return;
    }

    if (formValues.fields) {
      // find the selected option object by key
      const selected = FieldsOptions.find(opt => opt.key === formValues.fields);
      if (selected) {
        setFormValues(prev => ({
          ...prev,
          codeTemplate: (prev.codeTemplate || "") + selected.text
        }));
      }
    }
  };

  const handleAppendWithSeparator = () => {
    if (!formValues.fields) {
      toast.error("Please select 'Field Name' to append.");
      return;
    }

    if (!formValues.separator) {
      toast.error("Please select any seperator to append.");
      return;
    }

    const selectedField = FieldsOptions.find(opt => opt.key === formValues.fields);
    const selectedSeparator = SeparatorOptions.find(opt => opt.key === formValues.separator);

    if (selectedField && selectedSeparator) {
      setFormValues(prev => ({
        ...prev,
        codeTemplate: (prev.codeTemplate || "") + selectedField.text + selectedSeparator.text
      }));
    }

    // if (formValues.separator) {
    //   // find the selected option object by key
    //   const selected = SeparatorOptions.find(opt => opt.key === formValues.separator);
    //   if (selected) {
    //     setFormValues(prev => ({
    //       ...prev,
    //       codeTemplate: (prev.codeTemplate || "") + selected.text
    //     }));
    //   }
    // }
  };

  const handleClearTemplate = () => {
    setFormValues(prev => ({
      ...prev,
      codeTemplate: "",
    }));
    // setSeparatorOptions([]);
  };

  const fetchCodeTemplates = async (pageNumber = 1) => {
    try {
      const url = `/api/CorporateSettings/GetCodeTemplates?pageNumber=${pageNumber}&pageSize=${itemsPerPage}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("Code Templates API Raw Response:", result);

      // Assuming API returns list in result.data
      const templateList = result?.data || [];
      setCodeTemplates(templateList);

      // If API has pagination info like your BG_Managers API
      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch CodeTemplates error:", error.message);
    }
  };

  useEffect(() => {
    fetchCodeTemplates(currentPage);
  }, [currentPage, itemsPerPage]);

  const rowsPerPage = 5;
  const paginatedData = codeTemplates.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prevPage) => prevPage - 1);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    if (currentPage < totalPages) {
      setCurrentPage((prevPage) => prevPage + 1);
    }
  };

  const fetchCodeTemplatesDetails = async (moduleID) => {
    try {
      const url = `/api/CorporateSettings/GetCodeTemplatesWithCompany?moduleID=${moduleID}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("Code Templates Details API:", result);

      setCodeTemplatesDetails(result);

      // populate form directly
      setFormValues(prev => ({
        ...prev,
        codePrefix: result?.companyName?.[0]?.shortCompanyName || "",
        moduleID: result?.data?.[0]?.moduleID || null,
        codeTemplate: result?.data?.[0]?.codeTemplate || "",
        fields: null,        // reset dropdown so user must select explicitly
        separator: null
      }));

    } catch (error) {
      console.error("Error fetching CodeTemplatesDetails:", error.message);
    }
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setSelectedTemplate(template);
    setFormValues({
      moduleID: template.moduleID,
      moduleName: template.moduleName,
      codeTemplate: template.codeTemplate
    });
    setShowForm(true);
  };

  const handleRowSelect = (template) => {
    setSelectedTemplate(template);
    setFormValues({
      moduleID: template.moduleID,
      moduleName: template.moduleName,
      codeTemplate: template.codeTemplate
    });
  };

  // const handleSaveTemplate = async () => {
  //   if (!formValues.moduleName.trim()) {
  //     toast.error("Module Name should not be left blank");
  //     return;
  //   }
  //   if (!formValues.codeTemplate.trim()) {
  //     toast.error("Code Template should not be left blank");
  //     return;
  //   }

  //   try {
  //     setLoading(true);
  //     const params = {
  //       moduleID: formValues.moduleID,
  //       codeTemplate: formValues.codeTemplate
  //     };

  //     const response = await AxiosInstance1.put(config.api.updCodeTemplates, null, { params });

  //     if (response && (response.status === 200 || response.status === 201)) {
  //       toast.success("Template updated successfully");
  //       setShowForm(false);
  //       setEditingTemplate(null);
  //       setFormValues({ moduleID: '', moduleName: '', codeTemplate: '' });
  //       fetchCodeTemplates(); // Reload templates
  //     } else {
  //       toast.error("Failed to update template");
  //     }
  //   } catch (error) {
  //     console.error("Error saving template:", error);
  //     toast.error("Error updating template: " + (error.response?.data?.message || error.message));
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSaveTemplate = async () => {
    if (!formValues.codeTemplate.trim()) {
      toast.error("'Code Template' should not be left blank.");
      return;
    }

    try {
      setLoading(true);

      const url = `/api/CorporateSettings/UpdCodeTemplates`;
      const params = {
        // moduleID: formValues.fields || 0,   // or selected moduleID if available
        moduleID: moduleId,   // or selected moduleID if available
        codeTemplate: formValues.codeTemplate
      };

      const response = await AxiosInstance1.put(url, null, { params });

      if (response && (response.status === 200 || response.status === 201)) {
        toast.success("Template updated successfully");

        // refresh list
        fetchCodeTemplates(currentPage);

        // close form
        setModalVisible(false);
        setFormValues({
          codePrefix: "",
          fields: null,
          separator: null,
          codeTemplate: ""
        });
      } else {
        toast.error("Failed to update template");
      }
    } catch (error) {
      console.error("Error saving template:", error);
      toast.error("Error updating template: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setModalVisible(false);
    setEditingTemplate(null);
    setFormValues({ moduleID: '', moduleName: '', codeTemplate: '' });
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingTemplate(null);
    setFormValues({ moduleID: '', moduleName: '', codeTemplate: '' });
    onClose();
  };

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "300px"
    }
  };

  const textAreaStyle = {
    root: {
      flexGrow: 1,
      minWidth: "500px",
      maxWidth: "600px"
    }
  };

  const fieldStyle = {
    width: "100%",
    minHeight: "36px"
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{ sx: { width: "70vw", minWidth: "600px" } }}
    >
      <Box p={3}>
        {/* Header Section */}
        <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
          <div className="d-flex justify-content-between align-items-center">
            <Typography variant="h6">Define Templates</Typography>
            <IconButton onClick={onClose}>
              <Tooltip title="Close">
                <CloseIcon />
              </Tooltip>
            </IconButton>
          </div>
        </Box>

        {/* Form Section */}
        {/* {modalVisible && (
          <Box mb={3} p={2} border="1px solid #e0e0e0" borderRadius={1} bgcolor="#f9f9f9">
            <Typography variant="h6" gutterBottom>
              Template Details
            </Typography>
            
            <Box display="flex" gap={2} alignItems="center" mb={2}>
              <Button 
                variant="contained" 
                onClick={handleSaveTemplate}
                disabled={loading}
                sx={{ bgcolor: '#1976d2' }}
              >
                {loading ? "Saving..." : "Save"}
              </Button>
              
              <Button 
                variant="outlined" 
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </Box>
            
            <Typography variant="caption" color="textSecondary" sx={{ mb: 2, display: 'block' }}>
              (* Mandatory)
            </Typography>
            
            <Box display="flex" gap={2} alignItems="center" mb={2}>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Module Name *</InputLabel>
                <Select
                  value={formValues.moduleName}
                  onChange={(e) => setFormValues({...formValues, moduleName: e.target.value})}
                  label="Module Name *"
                >
                  <MenuItem value="Project Management">Project Management</MenuItem>
                  <MenuItem value="Resource Management">Resource Management</MenuItem>
                  <MenuItem value="Financial Management">Financial Management</MenuItem>
                  <MenuItem value="Risk Management">Risk Management</MenuItem>
                  <MenuItem value="Quality Management">Quality Management</MenuItem>
                </Select>
              </FormControl>
            </Box>
            
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Code Template *"
              value={formValues.codeTemplate}
              onChange={(e) => setFormValues({...formValues, codeTemplate: e.target.value})}
              placeholder="Enter code template..."
              variant="outlined"
              size="small"
            />
          </Box>
        )} */}

        {modalVisible && (
          <Stack tokens={{ childrenGap: 15 }} styles={{ root: { border: "1px solid #e0e0e0", padding: 16, borderRadius: 4, background: "#f9f9f9", margin: "18px 0" } }}>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" gap={1}>
              <Label styles={{ root: { fontSize: 16, fontWeight: 600, marginBottom: 8 } }}>
                Code Templates
              </Label>
              {/* Buttons */}
              <Stack horizontal tokens={{ childrenGap: 10 }}>
                <PrimaryButton
                  text={loading ? "Saving..." : "Save"}
                  onClick={handleSaveTemplate}
                  disabled={loading}
                  styles={{ root: { background: "#1976d2", borderColor: "#1976d2" } }}
                />
                <PrimaryButton
                  text="Cancel"
                  onClick={handleCancel}
                />
              </Stack>
            </Box>

            {/* Mandatory indicator */}
            <div className="col-sm-12 text-end form-group">
              <label className="form-label IM_label">
                (<span style={{ color: "red" }}>*</span> Mandatory)
              </label>
            </div>

            {/* Module Name Dropdown */}
            {/* <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
              <Stack.Item grow styles={stackItemStyle}>
                <Label htmlFor="moduleName" className="required">
                  Module Name
                </Label>
                <Dropdown
                  id="moduleName"
                  placeholder="Select Module"
                  options={[
                    { key: "Project Management", text: "Project Management" },
                    { key: "Resource Management", text: "Resource Management" },
                    { key: "Financial Management", text: "Financial Management" },
                    { key: "Risk Management", text: "Risk Management" },
                    { key: "Quality Management", text: "Quality Management" },
                  ]}
                  selectedKey={formValues.moduleName}
                  styles={fieldStyle}
                  onChange={(e, option) =>
                    setFormValues(prev => ({
                      ...prev,
                      moduleName: option?.key || ""
                    }))
                  }
                />
              </Stack.Item>
            </Stack> */}

            {/* Code Template Textarea */}
            {/* <Stack.Item grow styles={stackItemStyle}>
              <Label htmlFor="codeTemplate" className="required">
                Code Template
              </Label>
              <TextField
                id="codeTemplate"
                name="codeTemplate"
                multiline
                rows={4}
                placeholder="Enter code template..."
                value={formValues.codeTemplate}
                onChange={(e, newValue) =>
                  setFormValues({
                    ...formValues,
                    codeTemplate: newValue || ""
                  })
                }
                styles={fieldStyle}
              />
            </Stack.Item> */}

            <Stack tokens={{ childrenGap: 15 }}>
              {/* Row 1: Code Prefix */}
              <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
                <Stack.Item grow styles={stackItemStyle}>
                  <Label htmlFor="codePrefix">Code Prefix</Label>
                  <TextField
                    id="codePrefix"
                    name="codePrefix"
                    placeholder="Enter Code Prefix"
                    value={formValues.codePrefix}
                    onChange={(e, newValue) =>
                      setFormValues(prev => ({
                        ...prev,
                        codePrefix: newValue || ""
                      }))
                    }
                    styles={fieldStyle}
                    maxLength={100}
                  />
                </Stack.Item>
              </Stack>

              {/* Row 2: Fields Dropdown + Append */}
              <Stack horizontal tokens={{ childrenGap: 10 }} wrap verticalAlign="end">
                <Stack.Item  styles={{ root: { minWidth: "250px", maxWidth: "300px" } }}>
                  <Label htmlFor="fields">Fields</Label>
                  <Dropdown
                    id="fields"
                    placeholder="Select Field"
                    options={FieldsOptions} // define fieldOptions = [{key:'1',text:'Field1'}]
                    selectedKey={formValues.fields}
                    onChange={(e, option) =>
                      setFormValues(prev => ({
                        ...prev,
                        fields: option?.key || null
                      }))
                    }
                    styles={stackItemStyle}
                  />
                </Stack.Item>
                <Stack.Item>
                  <a 
                    href="javascript:;" style={{ fontWeight: "bold", textDecoration: "underline" }}
                    onClick={(e) => { e.preventDefault(); handleAppendField(); }}
                  >
                    Append
                  </a>
                </Stack.Item>
              </Stack>

              {/* Row 3: Separator Dropdown + Actions */}
              <Stack horizontal tokens={{ childrenGap: 10 }} wrap verticalAlign="end">
                <Stack.Item  styles={{ root: { minWidth: "250px", maxWidth: "300px" } }}>
                  <Label htmlFor="separator">Separator</Label>
                  <Dropdown
                    id="separator"
                    placeholder="Select Separator"
                    options={SeparatorOptions} // define separatorOptions = [{key:',', text:','}]
                    selectedKey={formValues.separator}
                    onChange={(e, option) =>
                      setFormValues(prev => ({
                        ...prev,
                        separator: option?.key || null
                      }))
                    }
                    styles={stackItemStyle}
                  />
                </Stack.Item>
                <Stack.Item>
                  <a href="javascript:;" style={{ fontWeight: "bold", textDecoration: "underline" }}
                    onClick={(e) => { e.preventDefault(); handleAppendWithSeparator(); }}
                  >
                    Append With Separator
                  </a>
                  {" | "}
                  <a href="javascript:;" style={{ fontWeight: "bold", textDecoration: "underline" }} 
                    onClick={(e) => { e.preventDefault(); handleClearTemplate(); }}
                  >
                    Clear
                  </a>
                </Stack.Item>
              </Stack>

              {/* Row 4: Code Template */}
              <Stack.Item grow styles={stackItemStyle}>
                <Label htmlFor="codeTemplate" className="required">Code Template</Label>
                <TextField
                  id="codeTemplate"
                  name="codeTemplate"
                  multiline
                  rows={5}
                  placeholder="Enter Code Template..."
                  value={formValues.codeTemplate}
                  onChange={(e, newValue) =>
                    setFormValues(prev => ({
                      ...prev,
                      codeTemplate: newValue || ""
                    }))
                  }
                  styles={textAreaStyle}
                />
              </Stack.Item>
            </Stack>
          </Stack>
        )}

        {/* Table Section */}
        <Box mt={2}>
          {codeTemplates.length === 0 ? (
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="textSecondary" gutterBottom>
                No Templates Found
              </Typography>
              <Typography variant="body2" color="textSecondary">
                There are no code templates available for any module.
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                Please check if templates exist in the system or contact your administrator.
              </Typography>
            </Box>
          ) : (
            // <ConfigCrudTable 
            //   columns={config.tableColumns} 
            //   data={codeTemplates}
            //   emptyMessage="No templates found"
            //   onRowClick={handleRowSelect}
            // />
            <>
              {/* Table */}
              <Paper elevation={1}>
                <Table hover style={{ marginTop: "10px" }}>
                  <thead>
                    <tr>
                      <th>Module Name</th>
                      <th>Code Template</th>
                      <th className="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.length > 0 ? (
                      paginatedData.map((row, index) => (
                        <tr
                          key={row.id}
                          style={{
                            backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                          }}
                        >
                          <td> {row.moduleName} </td>
                          <td> {row.codeTemplate} </td>
                          <td className="text-center">
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                className="icon-button"
                                onClick={() => {
                                  setModalVisible(true);
                                  setModuleId(row.moduleID);
                                  fetchDropdownOptions(row.moduleID);
                                  fetchCodeTemplatesDetails(row.moduleID);
                                  // setSelectedBGManagersData(row);
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="text-center">
                          There are no items to show in this view.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </Paper>

              {/* Pagination controls */}
              <Box
                sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}
              >
                <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
                  <ArrowBackIcon />
                </IconButton>
                <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                  Page {currentPage}
                </Typography>
                <IconButton
                  onClick={handleNextPage}
                  disabled={currentPage * itemsPerPage >= totalCount}
                >
                  <ArrowForwardIcon />
                </IconButton>
              </Box>
            </>
          )}
        </Box>

      </Box>
    </Drawer>
  );
};

export default DefineTemplatesDrawer;
