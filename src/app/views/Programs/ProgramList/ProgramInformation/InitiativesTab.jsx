import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Typography,
  Stack
} from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import SelectInitiativeDrawer from "./SelectInitiativeDrawer";
import { Dialog, DialogFooter, DialogType, PrimaryButton } from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { toast } from "react-toastify";

const InitiativesTab = ({ programId, setIsEditing, onBack }) => {
  const [page, setPage] = useState(1);
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [totalCount, setTotalCount] = useState(null);
  const [InitiativeTabData, setInitiativeTabData] = useState([]);
  const [deleteID, setDeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemsPerPage] = useState(5);

  const fetchInitiativeData = async (pageNumber = 1) => {
    try {
      const params = {
        ProgramID: programId,
        PageNumber: pageNumber,
        PageSize: itemsPerPage,
      };

      const url = `/api/Program/GetInitiativesList`;
      const response = await AxiosInstance1.get(url, { params });
      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      const dataList = result?.data?.initiatives || [];   // ✅ FIXED

      setInitiativeTabData(Array.isArray(dataList) ? dataList : []);

      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);
    } catch (error) {
      console.error("Fetch Initiatives error:", error?.message || error);
    }
  };

  useEffect(() => {
    fetchInitiativeData(currentPage);
  }, [currentPage]);

  const rowsPerPage = 5;
  const paginatedData = InitiativeTabData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  const handleDrawerOpen = () => {
    setDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const handleGoBack = () => {
    if (typeof onBack === "function") {
      onBack();
    } else if (typeof setIsEditing === "function") {
      setIsEditing(false);
    }
  };

  const handleAddInitiatives = (selectedInitiatives) => {
    // Add selected initiatives to the current data
    const newInitiatives = selectedInitiatives.map((initiative, index) => ({
      id: data.length + index + 1,
      title: initiative.natureOfIni,
      code: `CR-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      businessGroup: initiative.businessGroup,
      vendor: "Admin"
    }));

    setData(prevData => [...prevData, ...newInitiatives]);
    setDrawerOpen(false);
  };

  // Handle delete API
  const handleInitiativeDelete = async (programIdeaID) => {
    try {
      const url = `/api/Program/DeleteProgramInitiative?ProgramIdeaID=${programIdeaID}`;
      const response = await AxiosInstance1.delete(url);

      if (response?.status === 200) {
        toast.success("Initiative deleted successfully");
        setShowDeleteModal(false);
        fetchInitiativeData(currentPage); // refresh list
      } else {
        toast.error("Failed to delete initiative");
      }
    } catch (error) {
      toast.error("Error while deleting initiative");
      console.error("Delete API error:", error);
    }
  };

  return (
    <>
      {/* <Stack className="mb-2" tokens={{ childrenGap: 10 }} horizontal horizontalAlign="end"> */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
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

      <Box sx={{ p: 3 }}>
        {/* Table */}
        <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                  <TableCell
                    sx={{ fontWeight: 600, color: '#333', py: 2, paddingLeft: "10px", width: "40%" }}
                  >
                    Title
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#333', py: 2, width: "20%" }}>
                    Initiative code
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#333', py: 2, width: "20%" }}>
                    Business group
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#333', py: 2, width: "15%" }}>
                    Vendor
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 600, color: '#333', py: 2, width: "5%", textAlign: "center" }}
                  >
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((item, index) => (
                    <TableRow
                      key={item.id}
                      sx={{
                        '&:hover': {
                          backgroundColor: '#f5f5f5'
                        },
                        borderBottom: '1px solid #e0e0e0'
                      }}
                    >
                      <TableCell sx={{ py: 2, paddingLeft: "10px" }}>
                        <Typography
                          sx={{
                            color: '#1976d2',
                            textDecoration: 'none',
                            '&:hover': {
                              textDecoration: 'underline',
                              cursor: 'pointer'
                            }
                          }}
                        >
                          {item.title || "N/A"}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 2 }}>
                        {item.demandCode || "N/A"}
                      </TableCell>
                      <TableCell sx={{ py: 2 }}>
                        {item.businessGroup || "N/A"}
                      </TableCell>
                      <TableCell sx={{ py: 2 }}>
                        {item.vendorName || "N/A"}
                      </TableCell>
                      <TableCell sx={{ py: 2 }}>
                        <IconButton
                          onClick={() => {
                            setDeleteID(item.programIdeaID);
                            setShowDeleteModal(true);
                          }}
                          size="small"
                          sx={{
                            color: '#f44336',
                            '&:hover': {
                              backgroundColor: 'rgba(244, 67, 54, 0.04)'
                            }
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "10px" }}>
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

        {/* Select Initiative Drawer */}
        {drawerOpen && (
          <SelectInitiativeDrawer
            open={drawerOpen}
            onClose={handleDrawerClose}
            onSave={handleAddInitiatives}
          />
        )}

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
    </>
  );
};

export default InitiativesTab;