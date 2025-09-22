import React, { useEffect, useState } from "react";
import { Dialog, DialogFooter, DialogType, PrimaryButton } from "@fluentui/react";
import {
  Tooltip,
  Paper,
  IconButton,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Grid,
  Card,
  CardContent,
  CardActions,
  Divider,
  Stack,
  Chip,
  Button,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import EditIcon from "@mui/icons-material/Edit";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FilterListIcon from "@mui/icons-material/FilterList";
import ViewList from "@mui/icons-material/ViewList";
import ViewModule from "@mui/icons-material/ViewModule";
import "bootstrap/dist/css/bootstrap.min.css";
import "../../../style_custom.css";
import SearchAdvanceForm from "./SearchAdvanceForm";
import ProgramInformation from "./ProgramInformation";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";

const ProgramList = () => {
  const [page, setPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [totalCount, setTotalCount] = useState(0);
  const [refresh, setRefresh] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});

  const [addMode, setAddMode] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedProgramID, setSelectedProgramID] = useState(null);
  const [deleteID, setDeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [programListData, setProgramListData] = useState([]);

  // --- NEW: view toggle ---
  const [isListView, setIsListView] = useState(true);
  const toggleView = () => setIsListView((v) => !v);

  const hasActiveFilters = () =>
    Object.values(searchFilters).some(
      (value) => value !== "" && value !== null && value !== undefined
    );

  const handleShowForm = () => setShowForm(!showForm);
  const handleCloseForm = () => setShowForm(false);

  const fetchProgramData = async (pageNumber = 1) => {
    try {
      const params = {
        PageNumber: pageNumber,
        PageSize: itemsPerPage,
        ...searchFilters,
      };
      const url = `/api/Program/GetProgramList`;
      const response = await AxiosInstance1.get(url, { params });
      if (response.status !== 200) return;

      const result = response.data;
      const dataList = result?.data?.program || [];
      // setProgramListData(Array.isArray(dataList) ? dataList : []);
      setProgramListData(dataList);
      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);
    } catch (error) {
      console.error("Fetch ProgramList error:", error?.message || error);
    }
  };

  useEffect(() => {
    fetchProgramData(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itemsPerPage, searchFilters, refresh]);

  const rowsPerPage = 5;
  const paginatedData = programListData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(totalCount / itemsPerPage) || 1;
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const handleEdit = (programId) => {
    setEditMode(true);
    setSelectedProgramID(programId);
  };

  const fmt = (d) =>
    d
      ? new Date(d).toLocaleDateString(undefined, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      : "N/A";

  // Handle delete API
  const handleProgramDelete = async (programID) => {
    try {
      const url = `/api/Program/DeleteProgram?ProgramID=${programID}`;
      const response = await AxiosInstance1.delete(url);

      if (response?.status === 200) {
        toast.success("Program deleted successfully");
        setShowDeleteModal(false);
        fetchProgramData(currentPage); // refresh list
      } else {
        toast.error("Failed to delete Program");
      }
    } catch (error) {
      toast.error("Error while deleting Program");
      console.error("Delete API error:", error);
    }
  };

  return (
    <div id="initiative-management" className="container bgcolorwhite">
      {addMode || editMode ? (
        <ProgramInformation
          initiativesID={selectedProgramID}
          editMode={editMode}
          setEditMode={setEditMode}
          addMode={addMode}
          setAddMode={setAddMode}
          setRefresh={setRefresh}
        />
      ) : (
        <div className="container-fluid px-4">
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "end",
              alignItems: "center",
              mb: 3,
              pt: 2,
              gap: 1.5,
            }}
          >
            {/* VIEW TOGGLE (your exact snippet) */}
            <Tooltip
              title={!isListView ? "Switch to List view" : "Switch to Card view"}
            >
              <IconButton onClick={toggleView}>
                {isListView ? <ViewModule /> : <ViewList />}
              </IconButton>
            </Tooltip>

            {/* FILTER */}
            <Button
              variant="outlined"
              startIcon={<FilterListIcon />}
              onClick={handleShowForm}
              sx={{
                color: hasActiveFilters() ? "#1976d2" : "#666",
                borderColor: hasActiveFilters() ? "#1976d2" : "#ccc",
                "&:hover": { backgroundColor: "rgba(25,118,210,0.04)" },
              }}
            >
              Search
            </Button>

            {/* ADD PROGRAM */}
            <PrimaryButton
              onClick={() => {
                setAddMode(true);
                setEditMode(false);
                setSelectedProgramID(null);
              }}
              style={{ fontWeight: 500 }}
            >
              + Add Program
            </PrimaryButton>
          </Box>

          {/* Search / Filters */}
          {showForm && (
            <Box sx={{ mb: 3 }}>
              <SearchAdvanceForm
                onClose={handleCloseForm}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  setCurrentPage(1);
                  setSearchFilters(filters);
                }}
              />
            </Box>
          )}

          {/* === LIST VIEW (previous table) === */}
          {isListView ? (
            <Paper
              elevation={0}
              sx={{ border: "1px solid #e0e0e0", borderRadius: "8px" }}
            >
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
                      <TableCell sx={{ fontWeight: 600, color: "#333", pl: 1, width: "40%" }}>
                        Program Name
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#333", width: "20%" }}>
                        Abbreviated Name
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#333", width: "10%" }}>
                        Start Date
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#333", width: "10%" }}>
                        End Date
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: "#333", width: "10%" }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedData.length > 0 ? (
                      paginatedData.map((program, index) => (
                        <TableRow
                          key={program.programID || index}
                          sx={{
                            "&:hover": { backgroundColor: "#f5f5f5" },
                            borderBottom: "1px solid #e0e0e0",
                          }}
                        >
                          <TableCell sx={{ py: 2, pl: 1 }}>
                            {program.programName || "N/A"}
                          </TableCell>
                          <TableCell>
                            <Typography
                              component="span"
                              sx={{
                                color: "#1976d2",
                                textDecoration: "none",
                                "&:hover": {
                                  textDecoration: "underline",
                                  cursor: "pointer",
                                },
                              }}
                            >
                              {program.abbrivatedName || "N/A"}
                            </Typography>
                          </TableCell>
                          <TableCell>{fmt(program.startDate)}</TableCell>
                          <TableCell>{fmt(program.endDate)}</TableCell>
                          <TableCell>
                            <Tooltip title="Edit">
                              <Button
                                size="small"
                                onClick={() => handleEdit(program.programID)}
                                startIcon={<EditOutlinedIcon fontSize="small" />}
                                sx={{
                                  minWidth: "auto",
                                  px: 0.5,
                                  "& .MuiButton-startIcon": { marginRight: 0.4 } // reduce default 8px → 3px
                                }}
                              />
                            </Tooltip>

                            <Tooltip title="Delete">
                              <Button
                                size="small"
                                color="error"
                                onClick={() => {
                                  setDeleteID(program.programID);
                                  setShowDeleteModal(true);
                                }}
                                startIcon={<DeleteOutlineIcon fontSize="small" />}
                                sx={{
                                  minWidth: "auto",
                                  px: 0.5,
                                  ml: 1, // small gap between buttons
                                  "& .MuiButton-startIcon": { marginRight: 0.4 }
                                }}
                              />
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          There are no items to show in this view.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          ) : (
            /* === CARD VIEW (new) === */
            <Paper
              elevation={0}
              sx={{
                border: "1px solid #e0e0e0",
                borderRadius: "10px",
                p: 2,
                backgroundColor: "#fff",
              }}
            >
              {paginatedData.length > 0 ? (
                <Grid container spacing={2}>
                  {paginatedData.map((p, idx) => (
                    <Grid item xs={12} sm={6} lg={4} key={p.programID || idx}>
                      <Card
                        elevation={0}
                        sx={{
                          border: "1px solid #e9ecef",
                          borderRadius: "12px",
                          transition:
                            "transform 120ms ease, box-shadow 120ms ease",
                          "&:hover": {
                            transform: "translateY(-2px)",
                            boxShadow:
                              "0 4px 12px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.05)",
                          },
                        }}
                      >
                        <CardContent sx={{ p: 2.25 }}>
                          <Stack
                            direction="row"
                            alignItems="flex-start"
                            justifyContent="space-between"
                            spacing={1.5}
                          >
                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                variant="subtitle1"
                                sx={{
                                  fontWeight: 700,
                                  color: "#1f2937",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                                title={p.programName || "N/A"}
                              >
                                {p.programName || "N/A"}
                              </Typography>

                              <Typography
                                variant="body2"
                                sx={{
                                  mt: 0.25,
                                  color: "#1976d2",
                                  cursor: "pointer",
                                  textDecoration: "none",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                                title={p.abbrivatedName || "N/A"}
                              >
                                {p.abbrivatedName || "N/A"}
                              </Typography>
                            </Box>

                            {/* <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleEdit(p.programID || p.id)
                                }
                                sx={{
                                  color: "#6b7280",
                                  "&:hover": {
                                    color: "#1976d2",
                                    backgroundColor:
                                      "rgba(25,118,210,0.06)",
                                  },
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip> */}
                            <div>
                            <Tooltip title="Edit">
                              <Button
                                size="small"
                                onClick={() => handleEdit(p.programID)}
                                startIcon={<EditOutlinedIcon fontSize="small" />}
                                sx={{
                                  minWidth: "auto",
                                  px: 0.5,
                                  "& .MuiButton-startIcon": { marginRight: 0.4 } // reduce default 8px → 3px
                                }}
                              />
                            </Tooltip>

                            <Tooltip title="Delete">
                              <Button
                                size="small"
                                color="error"
                                onClick={() => {
                                  setDeleteID(p.programID);
                                  setShowDeleteModal(true);
                                }}
                                startIcon={<DeleteOutlineIcon fontSize="small" />}
                                sx={{
                                  minWidth: "auto",
                                  px: 0.5,
                                  ml: 1, // small gap between buttons
                                  "& .MuiButton-startIcon": { marginRight: 0.4 }
                                }}
                              />
                            </Tooltip>
                            </div>
                          </Stack>

                          <Divider sx={{ my: 1.5 }} />

                          <Stack direction="row" spacing={3} flexWrap="wrap">
                            <Box>
                              <Typography
                                variant="caption"
                                sx={{ color: "#6b7280" }}
                              >
                                Start Date
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600 }}
                              >
                                {fmt(p.startDate)}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography
                                variant="caption"
                                sx={{ color: "#6b7280" }}
                              >
                                End Date
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600 }}
                              >
                                {fmt(p.endDate)}
                              </Typography>
                            </Box>
                          </Stack>
                        </CardContent>

                        <CardActions
                          sx={{
                            px: 2,
                            pb: 2,
                            pt: 0,
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <Chip size="small" label="Program" sx={{ fontWeight: 600 }} />
                          {/* <Button
                            size="small"
                            onClick={() => handleEdit(p.programID || p.id)}
                          >
                            Edit
                          </Button> */}
                        </CardActions>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box
                  sx={{
                    py: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography color="textSecondary">
                    There are no items to show in this view.
                  </Typography>
                </Box>
              )}
            </Paper>
          )}

          {/* Pagination */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              mt: 3,
              gap: 2,
            }}
          >
            <IconButton
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              sx={{ "&:disabled": { color: "#ccc" } }}
            >
              <ArrowBackIcon />
            </IconButton>

            <Typography sx={{ color: "#666", fontSize: "14px" }}>
              Page {currentPage}
            </Typography>

            <IconButton
              onClick={handleNextPage}
              disabled={currentPage * itemsPerPage >= totalCount}
              sx={{ "&:disabled": { color: "#ccc" } }}
            >
              <ArrowForwardIcon />
            </IconButton>
          </Box>

          {/* Delete Confirmation Dialog */}
          <Dialog
            hidden={!showDeleteModal}
            onDismiss={() => setShowDeleteModal(false)}
            dialogContentProps={{
              type: DialogType.normal,
              title: "Confirm Delete",
              subText: "Are you sure you want to delete this record?",
            }}
          >
            <DialogFooter>
              <PrimaryButton
                onClick={() => handleProgramDelete(deleteID)}
                text="Yes"
              />
              <PrimaryButton
                onClick={() => setShowDeleteModal(false)}
                text="No"
              />
            </DialogFooter>
          </Dialog>
        </div>
      )}
    </div>
  );
};

export default ProgramList;
