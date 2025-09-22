import React, { useState, useEffect } from "react";
import {
  Box,
  Tooltip,
  Typography,
  IconButton,
  Paper
} from "@mui/material";
import { Dialog, DialogFooter, DialogType, PrimaryButton } from "@fluentui/react";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Button } from "@fluentui/react-components";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";
import { Table } from "react-bootstrap";
import ProjAccessDrawer from "./ProjAccessDrawer";
import SelectResourcesDrawer from "./SelectResourcesDrawer";

const MiddleLevelResTab = ({ DU_ID, MidLevelResPermission }) => {
  const [page, setPage] = useState(1);
  const [MidLevelResData, setMidLevelResData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [DeleteID, setDeleteID] = useState(null);
  const [DU_EmployeeID, setDU_EmployeeID] = useState(null);
  const [ProjAccessDrawerOpen, setProjAccessDrawerOpen] = useState(null);
  const [resourcesDrawerOpen, setResourcesDrawerOpen] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  // Added by Gauri for Role Access on 05 Sep 2025
  const {
    a: canAdd = false,
    e: canEdit = false,
    d: canDelete = false,
    v: canView = false,
  } = MidLevelResPermission || {}; 

  const fetchMidLevelResourceData = async (pageNumber = 1) => {
    try {
      // const url = `/api/OrganizationMasters/GetMiddleLevelResources?BusinessGroupID=${DU_ID}&PageNO=${pageNumber}`;
      const url = `/api/OrganizationMasters/GetMiddleLevelResourcesDU?ResourcePoolID=${DU_ID}&PageNO=${pageNumber}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const ListData = result?.data || [];
      setMidLevelResData(ListData);

      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);
    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchMidLevelResourceData(currentPage);
  }, [currentPage, itemsPerPage]);
  
  const rowsPerPage = 5;
  const paginatedData = MidLevelResData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  // Delete function for Middle Level Resources
  const handleMidLevelResDelete = async (midLevlResID) => {
    try {
      const url = `/api/OrganizationMasters/DeleteMiddleLevelResource?Flag=DU&BusinessGroupEmployeeID=${midLevlResID}`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200) {
        toast.success("Middle Level Resource Deleted Successfully");
        setShowDeleteModal(false);
        fetchMidLevelResourceData(); // refresh list
      } else {
        toast.error("Failed to delete Middle Level Resource.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred while deleting Middle Level Resource.");
    }
  };

  return (
    <>
      <Box display="flex" justifyContent="flex-end" gap={1}>
        {/* Added by Gauri for Role Access on 05 Sep 2025 */}
        {canAdd && (
          <a
            href="javascript:void(0);"
            onClick={() => {
              setResourcesDrawerOpen(true)
            }}
            style={{ textDecoration: "underline" }}
            onMouseEnter={(e) => (e.target.style.color = "#1976d2")}
            onMouseLeave={(e) => (e.target.style.color = "inherit")}
          >
            Select Resources
          </a>
        )}
      </Box>

      {/* Table */}
      <Paper elevation={1}>
        <Table hover style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Employee Name</th>
              <th>Role</th>
              <th>Email ID</th>
              <th className="text-center">Project Access</th>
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
                  <td> {row.employeeName} </td>
                  <td> {row.roleDescription} </td>
                  <td> {row.emailID} </td>
                  <td className="text-center">
                    <a
                      href="javascript:void(0);"
                      onClick={() => {
                        setProjAccessDrawerOpen(true);
                        setDU_EmployeeID(row.resourcePoolEmployeeID);
                      }}
                      style={{ textDecoration: "underline", color: "#1976d2" }}>
                      Project Access
                    </a>
                  </td>
                  <td className="text-center">
                    {/* Added by Gauri for Role Access on 05 Sep 2025 */}
                    {canDelete && (
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setDeleteID(row.resourcePoolEmployeeID); // <-- set the ID to delete
                            setShowDeleteModal(true);
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center">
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

      {ProjAccessDrawerOpen && (
        <ProjAccessDrawer
          open={ProjAccessDrawerOpen}
          onClose={() => setProjAccessDrawerOpen(false)}
          DU_ID={DU_ID}
          DU_EmployeeID={DU_EmployeeID}
          // setRefresh={setRefresh}
          setRefresh={() => fetchMidLevelResourceData(currentPage)}
        />
      )}

      {resourcesDrawerOpen && (
        <SelectResourcesDrawer
          DU_ID={DU_ID}
          open={resourcesDrawerOpen}
          onClose={() => setResourcesDrawerOpen(false)}
          setRefresh={() => fetchMidLevelResourceData(currentPage)}
          canEdit={canEdit}   // Added by Gauri for Role Access on 05 Sep 2025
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
            onClick={() => handleMidLevelResDelete(DeleteID)}
            text="Yes"
          />
          <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
        </DialogFooter>
      </Dialog>
    </>
  );
};

export default MiddleLevelResTab;
