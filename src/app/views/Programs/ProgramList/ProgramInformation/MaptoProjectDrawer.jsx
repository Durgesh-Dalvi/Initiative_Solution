import React, { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Typography,
  Tooltip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Drawer,
  Chip,
  // IconButton,
  Autocomplete,
  TextField,
  CircularProgress,
} from "@mui/material";
import { PrimaryButton } from "@fluentui/react/lib/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
// import Table from "react-bootstrap/Table";
import { Stack, Text } from '@fluentui/react';
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import RefreshIcon from "@mui/icons-material/Refresh";
import { toast } from "react-toastify";

const MaptoProjectDrawer = ({ open, onClose, programId, setRefresh }) => {
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [projectData, setProjectData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectAllChecked, setSelectAllChecked] = useState(false);
  const [projectOptions, setProjectOptions] = useState([]);
  const [projectFilter, setProjectFilter] = useState(null);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage] = useState(5);

  const userdata = JSON.parse(sessionStorage.getItem("user"));

  // Fetch Associated Projects list
  const fetchAssociatedProjects = async (pageNumber = 1) => {
    try {
      const params = {
        ProjectName: projectFilter || "", // filter value
        PageNumber: pageNumber,
        PageSize: rowsPerPage,
        // ProgramID: programId || 0   // pass ProgramID if required
      };

      const url = `/api/Program/GetAssociatedProjectsList`;
      // const url = `/api/Program/GetProgramProjectsList`;
      const response = await AxiosInstance1.get(url, { params });

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      const projects = result?.data?.projects || [];
      setProjectData(Array.isArray(projects) ? projects : []);

      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

      // reset selection on page/filter change
      // setSelectedRows([]);
      // setSelectAllChecked(false);
    } catch (error) {
      console.error("Fetch Associated Projects error:", error?.message || error);
      setProjectData([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  // ---------- Build unique Project options from list view (all pages) ----------
  const buildProjectOptions = async () => {
    setLoadingOptions(true);
    try {
      const url = `/api/Program/GetAssociatedProjectsList`;
      const pageSizeForNames = 100; // pull names in chunks
      let page = 1;
      let totalPages = 1;
      const names = new Set();

      do {
        const res = await AxiosInstance1.get(url, {
          params: {
            ProjectName: "", // no filter → full list
            PageNumber: page,
            PageSize: pageSizeForNames,
          },
        });
        const list = res?.data?.data?.projects || [];
        list.forEach((p) => p?.projectName && names.add(p.projectName));

        const total =
          res?.data?.paginationEntities?.[0]?.totalRecords ||
          res?.data?.data?.totalCount ||
          list.length;
        totalPages = Math.max(1, Math.ceil(total / pageSizeForNames));
        page += 1;
      } while (page <= totalPages);

      setProjectOptions(Array.from(names).sort((a, b) => a.localeCompare(b)));
    } catch (e) {
      console.error("Project options load error:", e);
      setProjectOptions([]);
    } finally {
      setLoadingOptions(false);
    }
  };

  // open/refresh effects
  useEffect(() => {
    if (!open) return;
    // load options once per open
    buildProjectOptions();
    // load first page
    setCurrentPage(1);
    fetchAssociatedProjects(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // when page or filter changes, refetch
  useEffect(() => {
    if (!open) return;
    fetchAssociatedProjects(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, projectFilter]);

  // selection helpers
  const toggleRowSelection = (rowIndex) => {
    setSelectedRows((prev) =>
      prev.includes(rowIndex)
        ? prev.filter((i) => i !== rowIndex)
        : [...prev, rowIndex]
    );
  };

  useEffect(() => {
    setSelectAllChecked(
      selectedRows.length === projectData.length && projectData.length > 0
    );
  }, [selectedRows, projectData]);

  const rowsPerPage = 5;
  const paginatedData = projectData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  const toggleSelectAll = () => {
    if (selectAllChecked) {
      setSelectedRows([]);
    } else {
      setSelectedRows(projectData.map((_, idx) => idx));
    }
    setSelectAllChecked((v) => !v);
  };

  // Post API call
  const handleSave = async () => {
    if (selectedRows.length === 0) {
      toast.error("Please select at least one project");
      return;
    }
    try {
      const selectedIdsCsv = selectedRows
        .map((i) => projectData[i]?.projectID || projectData[i]?.id)
        .filter(Boolean)
        .join(",");

      const payload = {
        programID: programId,
        projectID: selectedIdsCsv, // comma-separated projectIDs
        createdBy: userdata?.userName || "",
      };

      const response = await AxiosInstance1.post(
        `/api/Program/PostProgramProject`,
        payload
      );
      const apiMessage = response?.data?.message;

      if (response?.status === 200 && apiMessage === "Project linked to Program successfully") {
        toast.success(apiMessage);
        setRefresh((prev) => !prev);
        onClose();
      } else {
        toast.error(apiMessage || "Failed to map projects");
      }
    } catch (error) {
      toast.error("Error while mapping projects");
      console.error("PostProgramProject API error:", error);
    }
  };

  // const getStatusChip = (status) => {
  //   const isCompleted = status === "Completed";
  //   return (
  //     <Chip
  //       label={status}
  //       size="small"
  //       style={{
  //         backgroundColor: isCompleted ? '#4caf50' : '#ff9800',
  //         color: 'white',
  //         fontSize: '11px',
  //         height: '20px'
  //       }}
  //     />
  //   );
  // };

  const getStatusChip = (status) => {
    let chipProps = {
      label: status,
      size: "small",
      sx: { fontSize: "11px", height: "20px", color: "white" },
    };
    switch (status) {
      case "Initiated":
        chipProps.sx.backgroundColor = "#2196f3";
        break;
      case "In Progress":
        chipProps.sx.backgroundColor = "#ff9800";
        break;
      case "Re open":
        chipProps.sx.backgroundColor = "#9c27b0";
        break;
      case "Completed":
        chipProps.sx.backgroundColor = "#4caf50";
        break;
      case "NA":
        chipProps = {
          ...chipProps,
          variant: "outlined",
          sx: { fontSize: "11px", height: "20px", color: "inherit" },
        };
        break;
      default:
        chipProps.sx.backgroundColor = "#9e9e9e";
    }
    return <Chip {...chipProps} />;
  };

  const noteStyle = {
    backgroundColor: "#f8f9fa",
    padding: "8px 12px",
    borderRadius: "4px",
    border: "1px solid #e3e3e3",
    marginBottom: "16px",
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 1100, p: 2, position: "relative" }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
            background: "#E7EDF0",
            p: "12px 16px",
            borderRadius: "4px",
          }}
        >
          <Typography variant="h6" sx={{ fontSize: 16, fontWeight: 600, m: 0 }}>
            Map To : Project
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            <IconButton onClick={onClose} size="small" sx={{ ml: 1 }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Actions row */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            mb: 2,
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Project filter */}
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flex: 1 }}>
            <Autocomplete
              value={projectFilter}
              onChange={(_, v) => {
                setProjectFilter(v || null);
                setCurrentPage(1);
              }}
              options={projectOptions}
              loading={loadingOptions}
              clearOnEscape
              sx={{ width: 360 }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  label="Project"
                  placeholder="Select Project"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingOptions ? (
                          <CircularProgress size={16} sx={{ mr: 1 }} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
            <Tooltip title="Clear filter">
              <span>
                <Button
                  size="small"
                  variant="text"
                  startIcon={<RefreshIcon />}
                  onClick={() => {
                    setProjectFilter(null);
                    setCurrentPage(1);
                  }}
                  disabled={loading}
                >
                  Clear
                </Button>
              </span>
            </Tooltip>
          </Box>

          <PrimaryButton onClick={handleSave} disabled={loading}>
            Save Mapping
          </PrimaryButton>
        </Box>

        {/* Note */}
        <div style={noteStyle}>
          <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
            <EmojiObjectsOutlinedIcon
              sx={{ mr: 1, fontSize: 16, color: "#6e8fef" }}
            />
            Projects shown in{" "}
            <span
              style={{
                color: "#6e8fef",
                textDecoration: "underline",
                margin: "0 4px",
              }}
            >
              BLUE
            </span>{" "}
            color are created in Whizible Initiatives.
          </Typography>
        </div>

        {/* Table */}
        {/* <Table striped responsive style={{ fontSize: '13px' }}>
          <thead style={{ backgroundColor: '#f8f9fa' }}>
            <tr>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Project</th>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Business Group</th>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Organization Unit</th>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Work(hrs)</th>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Start Date</th>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>End Date</th>
              <th style={{ padding: '12px 8px', fontWeight: 600, textAlign: 'center' }}>
                <input
                  type="checkbox"
                  onChange={toggleSelectAll}
                  checked={selectAllChecked}
                  style={{ transform: 'scale(1.1)' }}
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((item, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '12px 8px' }}>{item.projectName}</td>
                  <td style={{ padding: '12px 8px' }}>
                    {getStatusChip(item.projectStatus)}
                  </td>
                  <td style={{ padding: '12px 8px' }}>{item.businessGroup}</td>
                  <td style={{ padding: '12px 8px' }}>{item.location}</td>
                  <td style={{ padding: '12px 8px' }}>{item.estimatedEfforts}</td>
                  <td style={{ padding: '12px 8px' }}>
                    {item.expectedStartDate ? new Date(item.expectedStartDate).toLocaleDateString() : 'N/A'}
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    {item.expectedEndDate ? new Date(item.expectedEndDate).toLocaleDateString() : 'N/A'}
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(index)}
                      onChange={() => toggleRowSelection(index)}
                      style={{ transform: 'scale(1.1)' }}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: "center", padding: "10px" }}>
                  There are no items to show in this view.
                </td>
              </tr>
            )}
          </tbody>
        </Table> */}

        {/* Table */}
        <Paper
          elevation={0}
          sx={{ border: "1px solid #e0e0e0", borderRadius: "8px", overflow: "hidden" }}
        >
          <TableContainer sx={{ maxHeight: "calc(100vh - 260px)" }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
                  <TableCell sx={{ fontWeight: 600, py: 2, pl: "10px", width: "30%" }}>
                    Project
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, py: 2, width: "10%" }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, py: 2, width: "15%" }}>Business Group</TableCell>
                  <TableCell sx={{ fontWeight: 600, py: 2, width: "15%" }}>Organization Unit</TableCell>
                  <TableCell sx={{ fontWeight: 600, py: 2, width: "10%" }}>Work(hrs)</TableCell>
                  <TableCell sx={{ fontWeight: 600, py: 2, width: "10%" }}>Start Date</TableCell>
                  <TableCell sx={{ fontWeight: 600, py: 2, width: "10%" }}>End Date</TableCell>
                  <TableCell
                    sx={{ fontWeight: 600, py: 2, textAlign: "center", width: 60 }}
                  >
                    Select
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                      <CircularProgress size={22} />
                    </TableCell>
                  </TableRow>
                ) : projectData.length > 0 ? (
                  projectData.map((item, index) => (
                    <TableRow
                      key={`${item.projectID || item.id || "row"}-${index}`}
                      sx={{
                        "&:hover": { backgroundColor: "#f5f5f5" },
                        borderBottom: "1px solid #e0e0e0",
                        backgroundColor: selectedRows.includes(index) ? "#e3f2fd" : "transparent",
                      }}
                    >
                      <TableCell sx={{ py: 2, pl: "10px" }}>
                        {item.projectName || "N/A"}
                      </TableCell>
                      <TableCell sx={{ py: 2 }}>{getStatusChip(item.projectStatus)}</TableCell>
                      <TableCell sx={{ py: 2 }}>{item.businessGroup || "N/A"}</TableCell>
                      <TableCell sx={{ py: 2 }}>{item.location || "N/A"}</TableCell>
                      <TableCell sx={{ py: 2 }}>{item.estimatedEfforts || "N/A"}</TableCell>
                      <TableCell sx={{ py: 2 }}>
                        {item.expectedStartDate
                          ? new Date(item.expectedStartDate).toLocaleDateString()
                          : "N/A"}
                      </TableCell>
                      <TableCell sx={{ py: 2 }}>
                        {item.expectedEndDate
                          ? new Date(item.expectedEndDate).toLocaleDateString()
                          : "N/A"}
                      </TableCell>
                      <TableCell sx={{ py: 2, textAlign: "center" }}>
                        <Checkbox
                          checked={selectedRows.includes(index)}
                          onChange={() => toggleRowSelection(index)}
                          sx={{
                            transform: "scale(1.1)",
                            color: "#1976d2",
                            "&.Mui-checked": { color: "#1976d2" },
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 2 }}>
                      There are no items to show in this view.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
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
      </Box>
    </Drawer>
  );
}

export default MaptoProjectDrawer