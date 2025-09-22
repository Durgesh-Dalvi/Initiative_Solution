import React, { useState, useEffect } from "react";
import {
  Grid,
  Box,
  Typography,
  IconButton,
  Drawer,
  Tooltip
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Dropdown } from "@fluentui/react";
import Table from "react-bootstrap/Table";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const ShowHistoryDrawer = ({ open, onClose }) => {
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);
  const [historyData, setHistoryData] = useState([]);
  const [HisCurrentPage, setHisCurrentPage] = useState(1);
  const [selectedField, setSelectedField] = useState(""); // State for Modified Field
  const [selectedBy, setSelectedBy] = useState("");
  const [modifiedFieldOptions, setModifiedFieldOptions] = useState([]);
  const [modifiedByOptions, setModifiedByOptions] = useState([]);

  const fetchDropdownOptions = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;

    try {
      // Fetch Modified Field options
      const modifiedFieldResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=modifiedfield_pwdmgmt`,
      );

      const modifiedFieldData = modifiedFieldResponse.data;
      const modFieldOption = modifiedFieldData.data.listInitiativeDetailDropDownEntity.map((item) => ({
        key: item.id,
        text: item.name
      }));

      // Added Text by Gauri on 27 Feb 2025
      setModifiedFieldOptions([
        { key: "", text: "Select Modified Field" },
        ...modFieldOption
      ]);

      // Fetch Modified By options
      const modifiedByResponse = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=modifiedby_pwdmgmt`,
      );

      const modifiedByData = modifiedByResponse.data;
      const modByOption = modifiedByData.data.listInitiativeDetailDropDownEntity.map((item) => ({
        key: item.id,
        text: item.name
      }))

      // Added Text by Gauri on 27 Feb 2025
      setModifiedByOptions([
        { key: "", text: "Select Modified By" },
        ...modByOption
      ]);
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  // History List view data fetch
  const fetchHistoryData = async () => {
    // Map your existing filters to API parameters
    const auditType = "PwdMgt";
    const refID = 1;
    const pageNo = HisCurrentPage;
    const modifiedField = selectedField || ""; // Use selectedField or default
    const modifiedBy = selectedBy || ""; // Use selectedBy or default

    const url = `/api/SecurityMasters/GetPasswordMgtHistory?AuditType=${auditType}&RefID=${refID}&FieldName=${modifiedField}&ModifiedBy=${modifiedBy}&PageNumber=${pageNo}`;

    try {
      const response = await AxiosInstance1.get(url);

      const data = response.data;
      setHistoryData(data?.data || []); // adjust based on actual API shape

      const totalCountFromAPI = response?.data?.pagination?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);
    } catch (error) {
      console.error("Error fetching history data:", error);
    }
  };

  useEffect(() => {
    fetchHistoryData();
  }, [selectedField, selectedBy, HisCurrentPage]); // Re-fetch data when dropdown values change

  const rowsPerPage = 5;
  const paginatedData = historyData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  // Handlers for dropdown changes
  const handleFieldChange = (event, option) => {
    setSelectedField(option?.key || "");
    setHisCurrentPage(1);
  };

  const handleByChange = (event, option) => {
    setSelectedBy(option?.key || "");
    setHisCurrentPage(1);
  };

  const handlePreviousPage = () => {
    if (HisCurrentPage > 1) {
      setHisCurrentPage((prevPage) => prevPage - 1);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    if (HisCurrentPage < totalPages) {
      setHisCurrentPage((prevPage) => prevPage + 1);
    }
  };

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: 800, padding: 2, position: "relative" }}>
          {/* Header Section */}
          <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
            <div className="d-flex justify-content-between align-items-center">
              <Typography variant="h6">Show History</Typography>
              <IconButton onClick={onClose}>
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
          </Box>

          <div className="mt-3">
            <Grid container spacing={2} alignItems="center" style={{ marginBottom: 10 }}>
              <Grid item xs={6}>
                <Typography variant="subtitle1" sx={{ fontSize: "0.775rem" }}>Modified Field</Typography>
                <Dropdown
                  placeholder="Select Modified Field"
                  options={modifiedFieldOptions}
                  selectedKey={selectedField || null}
                  // onChange={(event, option) => {
                  //     handleInputChange("modifiedField")(option.key)
                  // }}
                  onChange={handleFieldChange}
                  styles={{ dropdown: { width: 200 } }}
                />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle1" sx={{ fontSize: "0.775rem" }}>Modified By</Typography>
                <Dropdown
                  placeholder="Select Modified By"
                  options={modifiedByOptions}
                  selectedKey={selectedBy || null}
                  // onChange={(event, option) => {
                  //     handleInputChange("modifiedBy")(option.key)
                  // }}
                  onChange={handleByChange}
                  styles={{ dropdown: { width: 200 } }}
                />
              </Grid>
            </Grid>

            <Table size="small" hover bordered responsive>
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
                {paginatedData.length > 0 ? (
                  paginatedData.map((row, index) => (
                    <tr key={index}>
                      <td>{row.modifiedField}</td>
                      <td>
                        {row.modifiedDate
                          ? new Date(row.modifiedDate).toLocaleDateString("en-GB")
                          : "N/A"}
                      </td>
                      <td>{row.oldValue || "N/A"}</td>
                      <td>{row.newValue || "N/A"}</td>
                      <td>{row.modifiedBy}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center" }}>
                      There are no items to show in this view.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>

            {/* Pagination controls */}
            <Box
              sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}
            >
              <IconButton onClick={handlePreviousPage} disabled={HisCurrentPage === 1}>
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
                Page {HisCurrentPage}
              </Typography>
              <IconButton
                onClick={handleNextPage}
                disabled={HisCurrentPage * itemsPerPage >= totalCount}
              >
                <ArrowForwardIcon />
              </IconButton>
            </Box>
          </div>
        </Box>
      </Drawer>
    </>
  );
}

export default ShowHistoryDrawer