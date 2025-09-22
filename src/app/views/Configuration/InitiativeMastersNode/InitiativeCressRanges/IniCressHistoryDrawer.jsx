import React, { useState, useEffect } from 'react'
import { Dropdown, Label, Text } from '@fluentui/react'
import { Box, Drawer, IconButton, Typography, Grid, Tooltip } from '@mui/material'
import CloseIcon from "@mui/icons-material/Close";
import { Table } from 'react-bootstrap';
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const IniCressHistoryDrawer = ({ refID, open, onClose }) => {
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);
  const [historyData, setHistoryData] = useState([]);
  const [HisCurrentPage, setHisCurrentPage] = useState(1);
  const [selectedField, setSelectedField] = useState(""); // State for Modified Field
  const [selectedBy, setSelectedBy] = useState("");
  const [modifiedFieldOptions, setModifiedFieldOptions] = useState([]);
  const [modifiedByOptions, setModifiedByOptions] = useState([]);

  // const fetchDropdownOptions = async () => {
  //   debugger
  //   const auditType = "CRESS";
  //   // const refID = "1"; // assuming this is already in your state/props
  //   const pageNo = HisCurrentPage;
  //   const modifiedField = selectedField || ""; // Use selectedField or default
  //   const modifiedBy = selectedBy || ""; 

  //   try {
  //     const url = `/api/InitiativeMaster/GetInitiativeMasterAuditHistory`;
  //     const params = {
  //       auditType: auditType,
  //       refId: refID[0]?.sqerT_Range_ID,
  //       // columnName: modifiedField || undefined,
  //       // modifiedBy: modifiedBy || undefined,
  //       pageNumber: pageNo,
  //       pageSize: totalCount,
  //     }

  //     const response = await AxiosInstance1.get(url, {params});

  //     const allData = response.data?.data?.InitiativeMasterHistoryEntity || [];

  //     // Extract unique Modified Fields
  //     const uniqueFields = [...new Set(allData.map(item => item.columnName).filter(Boolean))];
  //     const modFieldOption = uniqueFields.map((field) => ({
  //       key: field,
  //       text: field
  //     }));

  //     setModifiedFieldOptions([
  //       { key: "", text: "Select Modified Field" },
  //       ...modFieldOption
  //     ]);

  //     // Extract unique Modified By
  //     const uniqueBy = [...new Set(allData.map(item => item.modifiedBy).filter(Boolean))];
  //     const modByOption = uniqueBy.map((by) => ({
  //       key: by,
  //       text: by
  //     }));

  //     setModifiedByOptions([
  //       { key: "", text: "Select Modified By" },
  //       ...modByOption
  //     ]);
  //   } catch (error) {
  //     console.error("Error fetching dropdown options:", error);
  //   }
  // };

  const fetchDropdownOptions = async () => {
    const auditType = "CRESS";

    try {
      const url = `/api/InitiativeMaster/GetInitiativeMasterAuditHistory`;

      // Always fetch from page 1 with totalCount as pageSize
      const response = await AxiosInstance1.get(url, {
        params: {
          auditType: auditType,
          refId: refID[0]?.sqerT_Range_ID,
          pageNumber: 1,                // always page 1
          pageSize: 9999, // use totalCount when available
        }
      });

      const allData = response.data?.data?.InitiativeMasterHistoryEntity || [];

      // Unique Modified Fields
      const uniqueFields = [...new Set(allData.map(item => item.columnName).filter(Boolean))];
      setModifiedFieldOptions([
        { key: "", text: "Select Modified Field" },
        ...uniqueFields.map(field => ({ key: field, text: field }))
      ]);

      // Unique Modified By
      const uniqueBy = [...new Set(allData.map(item => item.modifiedBy).filter(Boolean))];
      setModifiedByOptions([
        { key: "", text: "Select Modified By" },
        ...uniqueBy.map(by => ({ key: by, text: by }))
      ]);

    } catch (error) {
      console.error("Error fetching dropdown options:", error);
    }
  };

  useEffect(() => {
    if (totalCount) {
      fetchDropdownOptions();
    }
  }, [totalCount, refID]);

  // History List view data fetch
  const IniCressHistoryList = async () => {
    // Map your existing filters to API parameters
    const auditType = "CRESS";
    // const refID = "1"; // assuming this is already in your state/props
    const pageNo = HisCurrentPage;
    const modifiedField = selectedField || ""; // Use selectedField or default
    const modifiedBy = selectedBy || ""; // Use selectedBy or default

    const url = `/api/InitiativeMaster/GetInitiativeMasterAuditHistory`;
    const params = {
      auditType : auditType,
      refId : refID[0]?.sqerT_Range_ID,
      columnName: modifiedField || undefined,
      modifiedBy: modifiedBy || undefined,
      pageNumber: pageNo,
      // pageSize: itemsPerPage,
    }

    try {
      const response = await AxiosInstance1.get(url, {params});

      const data = response.data;
      setHistoryData(data?.data?.InitiativeMasterHistoryEntity || []); // adjust based on actual API shape

      const totalCountFromAPI = response?.data?.data?.PaginationEntity?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);
    } catch (error) {
      console.error("Error fetching history data:", error);
    }
  };

  useEffect(() => {
    IniCressHistoryList();
  }, [selectedField, selectedBy, HisCurrentPage]); // Re-fetch data when dropdown values change

  const rowsPerPage = 5;
  console.log("cress historyData", historyData)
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

          <Box mt={2}>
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

            <Table size="small" striped bordered responsive>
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
                      <td>{row.columnName}</td>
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
          </Box>
        </Box>
      </Drawer>
    </>
  );
}

export default IniCressHistoryDrawer