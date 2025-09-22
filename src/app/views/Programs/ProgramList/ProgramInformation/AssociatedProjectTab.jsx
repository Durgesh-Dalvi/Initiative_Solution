import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Typography,
  IconButton,
  Tooltip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from "@mui/material";
import { Dialog, DialogFooter, DialogType, PrimaryButton } from "@fluentui/react";
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import MaptoProjectDrawer from "./MaptoProjectDrawer";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";

const AssociatedProjectTab = ({ programId, programData, setIsEditing, onBack }) => {
  const [page, setPage] = useState(1);
  const [AssData, setAssData] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage] = useState(5);
  const [deleteID, setDeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [refresh, setRefresh] = useState(false);

  // Fetch Associated Projects list
  const fetchAssociatedProjects = async (pageNumber = 1) => {
    try {
      const params = {
        ProgramID: programId,
        PageNumber: pageNumber,
        PageSize: rowsPerPage,
        // ProgramID: programId || 0   // pass ProgramID if required
      };

      // const url = `/api/Program/GetAssociatedProjectsList`;
      const url = `/api/Program/GetProgramProjectsList`;
      const response = await AxiosInstance1.get(url, { params });

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      const projects = result?.data?.projects || [];
      setAssData(Array.isArray(projects) ? projects : []);

      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);
    } catch (error) {
      console.error("Fetch Associated Projects error:", error?.message || error);
    }
  };

  useEffect(() => {
    fetchAssociatedProjects(currentPage);
  }, [currentPage, refresh]);

  const rowsPerPage = 5;
  const paginatedData = AssData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  const handleDrawerOpen = () => setDrawerOpen(true);
  const handleDrawerClose = () => setDrawerOpen(false);

  const handleGoBack = () => {
    if (typeof onBack === "function") onBack();
    else if (typeof setIsEditing === "function") setIsEditing(false);
  };

  // Handle delete API
  const handleInitiativeDelete = async (projectID) => {
    try {
      const url = `/api/Program/DeleteAssociatedProject?ProgramProjectID=${projectID}`;
      const response = await AxiosInstance1.delete(url);

      // if (response?.status === 200) {
      //   toast.success("Initiative deleted successfully");
      //   setShowDeleteModal(false);
      //   fetchAssociatedProjects(currentPage); // refresh list
      // } else {
      //   toast.error("Failed to delete initiative");
      // }
      if (response.status === 200 && response?.data?.message?.length > 0) {
        const resultMsg = response?.data?.message;

        if (resultMsg.toLowerCase().includes("deleted successfully")) {
          toast.success(resultMsg);   // success toast
          setShowDeleteModal(false);
          setRefresh(prev => !prev);  // refresh list
        } else {
          toast.error(resultMsg);     // error toast
          setShowDeleteModal(false);
        }
      } else {
        toast.error("Failed to delete initiative.");
      }
    } catch (error) {
      toast.error("Error while deleting initiative");
      console.error("Delete API error:", error);
    }
  };

  return (
    <Box>
      {/* Action Buttons */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mb: 2 }}>
        <Button
          variant="contained"
          onClick={handleDrawerOpen}
          sx={{ textTransform: "none", fontWeight: 500 }}
        >
          Add
        </Button>
        <Button
          variant="outlined"
          onClick={handleGoBack}
          sx={{ textTransform: "none", fontWeight: 500 }}
        >
          Back
        </Button>
      </Box>

      {drawerOpen && 
        <MaptoProjectDrawer 
          programId={programId} 
          open={drawerOpen} 
          onClose={handleDrawerClose} 
          setRefresh={setRefresh}
        />
      }

      {/* Note */}
      <Box
        sx={{
          backgroundColor: "#f8f9fa",
          p: 1.5,
          borderRadius: "6px",
          border: "1px solid #e3e3e3",
          mb: 2,
          display: "flex",
          alignItems: "center",
        }}
      >
        <EmojiObjectsOutlinedIcon sx={{ mr: 1, fontSize: "18px", color: "#1976d2" }} />
        <Typography variant="body2">
          Projects shown in
          <span style={{ color: "#1976d2", textDecoration: "underline", margin: "0 4px" }}> BLUE </span>
          color are created in Whizible Initiatives.
        </Typography>
      </Box>

      {/* Table */}
      <Paper elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: "8px" }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
                <TableCell sx={{ fontWeight: 600, color: "#333", paddingLeft: "10px", width: "40%" }}>
                  Project
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#333", width: "25%" }}>Start Date</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#333", width: "25%" }}>End Date</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#333", width: "10%" }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <TableRow
                    key={index}
                    sx={{
                      "&:hover": { backgroundColor: "#f5f5f5" },
                      borderBottom: "1px solid #e0e0e0",
                    }}
                  >
                    <TableCell sx={{ py: 2, paddingLeft: "10px" }}>
                      <Typography
                        sx={{
                          color: row.isPPMLinking ? "#1976d2" : "#000",
                          textDecoration: row.isPPMLinking ? "underline" : "none",
                          cursor: row.isPPMLinking ? "pointer" : "default",
                        }}
                      >
                        {row.projectName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {row.expectedStartDate ? new Date(row.expectedStartDate).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      {row.expectedEndDate ? new Date(row.expectedEndDate).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Tooltip title="Delete">
                          <IconButton size="small" sx={{ color: "#d32f2f" }} onClick={() => {
                            setDeleteID(row.programProjectID);
                            setShowDeleteModal(true);
                          }}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {/* <Typography
                        sx={{
                          color: "#1976d2",
                          textDecoration: "underline",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                        onClick={() => console.log("Map to project clicked for", row.project)}
                      >
                        Map To Project
                      </Typography> */}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", padding: "10px" }}>
                    There are no items to show in this view.
                  </td>
                </tr>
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
            onClick={() => handleInitiativeDelete(deleteID)}
            text="Yes"
          />
          <PrimaryButton
            onClick={() => setShowDeleteModal(false)}
            text="No"
          />
        </DialogFooter>
      </Dialog>
    </Box>
  );
};

export default AssociatedProjectTab;
