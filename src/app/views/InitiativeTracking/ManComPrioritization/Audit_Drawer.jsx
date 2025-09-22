import React, { useState, useEffect } from 'react';
import { Dropdown, Label, Pivot, PivotItem, PrimaryButton, Stack, Text, TextField } from '@fluentui/react';
import { Box, Drawer, IconButton, Typography, Button, Tooltip } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import { Table } from 'react-bootstrap';
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const Audit_Drawer = ({ open, onClose, record, history }) => {
  const initialState = {
    ChecklistItem: "",
    itemcode: "",
    notes: "",
  };

  const [formValues, setFormValues] = useState(initialState);
  const [selectedKey, setSelectedKey] = useState("projGroupDetls");
  const [historyData, setHistoryData] = useState([]);
  const [page, setPage] = useState(1);
  const [tableData, setTableData] = useState([]);
const [modifiedFieldOptions, setModifiedFieldOptions] = useState([]);
const [modifiedByOptions, setModifiedByOptions] = useState([]);
const [selectedField, setSelectedField] = useState("");
const [selectedBy, setSelectedBy] = useState("");

useEffect(() => {
  if (!history || history.length === 0) {
    // When no history data, still show the default options
    setModifiedFieldOptions([
      { key: "", text: "Select Modified Field" }
    ]);
    setModifiedByOptions([
      { key: "", text: "Select Modified By" }
    ]);
    return;
  }

  const uniqueFields = [...new Set(history.map(item => item.modifiedField))];
  const uniqueBy = [...new Set(history.map(item => item.modifiedBy))];

  setModifiedFieldOptions([
    { key: "", text: "Select Modified Field" },
    ...uniqueFields.map(field => ({ key: field, text: field }))
  ]);

  setModifiedByOptions([
    { key: "", text: "Select Modified By" },
    ...uniqueBy.map(by => ({ key: by, text: by }))
  ]);
  
  // Reset selected values when new history data comes in
  setSelectedField("");
  setSelectedBy("");
}, [history]);

useEffect(() => {
  const processedHistory = (history || []).map(item => ({
    ModifiedField: item.modifiedField,
    ModifiedBy: item.modifiedBy,
    ModifiedDate: new Date(item.modifiedDate).toLocaleString(),
    OldValue: item.oldValue,
    NewValue: item.newValue,
  }));

  setHistoryData(processedHistory);
  // Reset to page 1 when new data comes in
  setPage(1);
}, [history]);

useEffect(() => {
  const itemsPerPage = 5;

  const filtered = historyData.filter(item =>
    (selectedField ? item.ModifiedField === selectedField : true) &&
    (selectedBy ? item.ModifiedBy === selectedBy : true)
  );

  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filtered.slice(startIndex, endIndex);

  setTableData(paginatedData);
}, [historyData, page, selectedField, selectedBy]);


useEffect(() => {
  // Whenever filter changes, reset to page 1
  setPage(1);
}, [selectedField, selectedBy]);

  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;

    setFormValues((prevValues) => ({
      ...prevValues,
      [fieldId]: value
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
  // Pagination code
  const handlePreviousPage = () => {
    setPage((prevPage) => Math.max(prevPage - 1, 1));
  };

  const handleNextPage = () => {
    setPage((prevPage) => prevPage + 1);
  };

  const handlePivotChange = (item) => {
    setSelectedKey(item.props.itemKey);
  };

  // useEffect(() => {
  //   setHistoryData(historyDataMock);
  // }, []);

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: 800, padding: 2, position: "relative" }}>
          <Tooltip title="Close">
            <IconButton onClick={onClose} sx={{ position: "absolute", top: 20, right: 20 }}>
              <CloseIcon />
            </IconButton>
          </Tooltip>

          <Typography
            variant="h6"
            gutterBottom
            style={{ background: "#E7EDF0", width: "100%", padding: "8px", fontSize: 16 }}>
            History Details
          </Typography>


            <div onLinkClick={handlePivotChange} selectedKey={selectedKey}> 
              <div class="mt-3">

                <div class="row">
                  <div class="col-sm-6 mb-1">
                    <div class="row ">
                      <div class="col-sm-5 text-end">
                        <label class="Reso_txt_Blue">Initiative Title : </label>
                      </div>
                      <div class="col-sm-7 text-start">
                        {/* <label class="Reso_txt_Blue">DEF</label> */}
                        <label class="Reso_txt_Blue">{record?.initiativeTitle || "N/A"}</label>

                      </div>
                    </div>
                  </div>
                  <div class="col-sm-6 mb-1">
                    <div class="row ">
                      <div class="col-sm-5 text-end">
                        <label class="Reso_txt_Blue">Initiative Code : </label>
                      </div>
                      <div class="col-sm-7 text-start">
                        {/* <label class="Reso_txt_Blue">20211268</label> */}
                        <label class="Reso_txt_Blue">{record?.initiativeCode || "N/A"}</label>
                      </div>
                    </div>
                  </div>
                  <div class="col-sm-6 mb-1">
                    <div class="row ">
                      <div class="col-sm-5 text-end">
                        <label class="Reso_txt_Blue">Business Benefits : </label>
                      </div>
                      <div class="col-sm-7 text-start">
                        {/* <label class="Reso_txt_Blue">StartUp Application Processing StartUp Applic</label> */}
                        <label class="Reso_txt_Blue">{record?.businessBenefits || "N/A"}</label>
                      </div>
                    </div>
                  </div>

                  <div class="col-sm-6 mb-1">
                    <div class="row ">
                      <div class="col-sm-5 text-end">
                        <label class="Reso_txt_Blue">Organization Unit : </label>
                      </div>
                      <div class="col-sm-7 text-start">
                        {/* <label class="Reso_txt_Blue">High</label> */}
                        <label class="Reso_txt_Blue">{record?.organizationUnit || "N/A"}</label>
                      </div>
                    </div>
                  </div>
                  <div class="col-sm-6 mb-1">
                    <div class="row ">
                      <div class="col-sm-5 text-end">
                        <label class="Reso_txt_Blue">Size : </label>
                      </div>
                      <div class="col-sm-7 text-start">
                        {/* <label class="Reso_txt_Blue">High</label> */}
                        <label class="Reso_txt_Blue">{record?.size || "N/A"}</label>
                      </div>
                    </div>
                  </div>

                  <div class="col-sm-6 mb-1">
                    <div class="row ">
                      <div class="col-sm-5 text-end">
                        <label class="Reso_txt_Blue">Department Rating : </label>
                      </div>
                      <div class="col-sm-7 text-start">
                        {/* <label class="Reso_txt_Blue">5</label> */}
                        <label class="Reso_txt_Blue">{record?.departmentRating || "0"}</label>
                      </div>
                    </div>
                  </div>
                  <div class="col-sm-6 mb-1">
                    <div class="row ">
                      <div class="col-sm-5 text-end">
                        <label class="Reso_txt_Blue">Man-Com Priority : </label>
                      </div>
                      <div class="col-sm-7 text-start">
                        {/* <label class="Reso_txt_Blue">9</label> */}
                        <label class="Reso_txt_Blue">{record?.manComPriority || "0"}</label>
                      </div>
                    </div>
                  </div>
                </div>
                <hr></hr>
              </div>
              <div className="row my-2">
                <div className="col-sm-4">
                  <Label className="">Modified Field</Label>
                  <Dropdown
                    placeholder="Select Modified Field"
                    options={modifiedFieldOptions}
                    selectedKey={selectedField || ""} // Ensure empty string when no selection
                    onChange={(_, option) => setSelectedField(option?.key || "")}
                    styles={{ dropdown: { width: "100%" } }}
                  />
                </div>
                <div className="col-sm-4">
                  <Label className="">Modified By</Label>
                  <Dropdown
                    placeholder="Select Modified By"
                    options={modifiedByOptions}
                    selectedKey={selectedBy || ""} // Ensure empty string when no selection
                    onChange={(_, option) => setSelectedBy(option?.key || "")}
                    styles={{ dropdown: { width: "100%" } }}
                  />
                </div>
              </div>
              <Table striped responsive>
                <thead>
                  <tr>
                    <th>Modified Field</th>
                    <th>Modified Date</th>
                    <th>Old Value</th>
                    <th>New Value</th>
                    <th>Modified By</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", color: "#666" }}>
                        There are no items to show in this view.
                      </td>
                    </tr>
                  ) : (
                    tableData.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.ModifiedField || "N/A"}</td>
                        <td>
                          {item.ModifiedDate
                            ? new Date(item.ModifiedDate).toLocaleDateString("en-GB")
                            : "N/A"}
                        </td>

                        <td>{item.OldValue || "0"}</td>
                        <td>{item.NewValue || "0"}</td>
                        <td>{item.ModifiedBy || "N/A"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
              <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
                <IconButton onClick={handlePreviousPage} disabled={page === 1}>
                  <ArrowBackIcon />
                </IconButton>
                <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>Page {page}</Typography>
                <IconButton
                  onClick={handleNextPage}
                  disabled={tableData.length < 5} // Disable if less than 5 entries
                >
                  <ArrowForwardIcon />
                </IconButton>
              </Box>          
</div>
        </Box>
      </Drawer>
    </>
  );
};

export default Audit_Drawer;
