import React, { useEffect, useState } from 'react';
import {
  Drawer,
  Box,
  Typography,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Paper
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";

const SelectInitiativeDrawer = ({ open, onClose, programId }) => {
  const [page, setPage] = useState(1);
  const [initiativeData, setInitiativeData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectAllChecked, setSelectAllChecked] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 5;

  // Fetch pending initiatives
  const fetchPendingInitiatives = async (pageNumber = 1) => {
    try {
      const params = { PageNumber: pageNumber, PageSize: rowsPerPage };
      const url = `/api/Program/GetPendingInitiativesList`;
      const response = await AxiosInstance1.get(url, { params });

      if (response.status !== 200) return;

      const initiatives = response.data?.data?.initiatives || [];
      setInitiativeData(initiatives);
      const totalCountFromAPI = response?.data?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);
    } catch (error) {
      console.error("Fetch Pending Initiatives error:", error?.message || error);
    }
  };

  useEffect(() => {
    if (open) {
      fetchPendingInitiatives(currentPage);
      setSelectedRows([]);
      setSelectAllChecked(false);
    }
  }, [open, currentPage]);

  const rowsPerPage = 5;
  const paginatedData = initiativeData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(totalCount / itemsPerPage) || 1;
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  // Select / Deselect individual row
  const toggleRowSelection = (id) => {
    if (selectedRows.includes(id)) {
      setSelectedRows(selectedRows.filter((rowId) => rowId !== id));
    } else {
      setSelectedRows([...selectedRows, id]);
    }
  };

  // Select / Deselect all
  const toggleSelectAll = () => {
    if (selectAllChecked) {
      setSelectedRows([]);
    } else {
      const allIds = paginatedData.map((item) => item.ideaID);
      setSelectedRows(allIds);
    }
    setSelectAllChecked(!selectAllChecked);
  };

  useEffect(() => {
    setSelectAllChecked(
      selectedRows.length > 0 &&
      paginatedData.length > 0 &&
      selectedRows.length === paginatedData.length
    );
  }, [selectedRows, paginatedData]);

  // Save API (POST)
  const handleSave = async () => {
    if (selectedRows.length === 0) {
      toast.error("Please select at least one initiative");
      return;
    }
    try {
      const payload = {
        ideaIDList: selectedRows.join(","), // comma separated IDs
        programID: programId,
      };

      const response = await AxiosInstance1.post(
        `/api/Program/PostProgramInitiatives`,
        payload
      );

      if (response?.status === 200) {
        toast.success("Initiatives mapped successfully");
        onClose();
      } else {
        toast.error("Failed to map initiatives");
      }
    } catch (error) {
      toast.error("Error while mapping initiatives");
      console.error("Save API error:", error);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { width: 800, boxShadow: "0 4px 20px rgba(0,0,0,0.15)" },
      }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <Box
          sx={{
            position: "relative",
            backgroundColor: "#E7EDF0",
            py: 2,
            px: 3,
            borderBottom: "1px solid #e0e0e0",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600, color: "#333" }}>
            Select Initiative
          </Typography>
          <IconButton
            onClick={onClose}
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              "&:hover": { backgroundColor: "rgba(0,0,0,0.04)" },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Content Area */}
        <Box sx={{ flex: 1, p: 3, display: "flex", flexDirection: "column" }}>
          {/* Save Button */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
            <Button
              variant="contained"
              onClick={handleSave}
              // disabled={selectedRows.length === 0}
              sx={{
                backgroundColor: "#1976d2",
                textTransform: "none",
                fontWeight: 500,
                px: 3,
                "&:disabled": { backgroundColor: "#ccc" },
              }}
            >
              Save
            </Button>
          </Box>

          {/* Table */}
          <Paper
            elevation={0}
            sx={{
              border: "1px solid #e0e0e0",
              borderRadius: "8px",
              flex: 1,
              overflow: "hidden",
            }}
          >
            <TableContainer sx={{ maxHeight: "calc(100vh - 200px)" }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
                    <TableCell sx={{ fontWeight: 600, py: 2, pl: "10px" }}>
                      Nature of Initiative
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, py: 2 }}>
                      Business Group
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, py: 2 }}>
                      Organization Unit
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, py: 2, width: 60 }}>
                      Select
                      {/* <Checkbox
                        checked={selectAllChecked}
                        indeterminate={
                          selectedRows.length > 0 &&
                          selectedRows.length < paginatedData.length
                        }
                        onChange={toggleSelectAll}
                        sx={{
                          color: "#1976d2",
                          "&.Mui-checked": { color: "#1976d2" },
                        }}
                      /> */}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedData.length > 0 ? (
                    paginatedData.map((item) => (
                      <TableRow
                        key={item.ideaID}
                        sx={{
                          "&:hover": { backgroundColor: "#f5f5f5" },
                          borderBottom: "1px solid #e0e0e0",
                          backgroundColor: selectedRows.includes(item.ideaID)
                            ? "#e3f2fd"
                            : "transparent",
                        }}
                      >
                        <TableCell sx={{ py: 2, pl: "10px" }}>
                          {item.title || "N/A"}
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          {item.businessGroup || "N/A"}
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          {item.organizationUnit || "N/A"}
                        </TableCell>
                        <TableCell sx={{ py: 2 }}>
                          <Checkbox
                            checked={selectedRows.includes(item.ideaID)}
                            onChange={() => toggleRowSelection(item.ideaID)}
                            sx={{
                              color: "#1976d2",
                              "&.Mui-checked": { color: "#1976d2" },
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 2 }}>
                        No initiatives available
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

          {/* Selection Info */}
          {selectedRows.length > 0 && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                backgroundColor: "#e3f2fd",
                borderRadius: "4px",
              }}
            >
              <Typography variant="body2" sx={{ color: "#1976d2", fontWeight: 500 }}>
                {selectedRows.length} initiative
                {selectedRows.length !== 1 ? "s" : ""} selected
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Drawer>
  );
};

export default SelectInitiativeDrawer;
