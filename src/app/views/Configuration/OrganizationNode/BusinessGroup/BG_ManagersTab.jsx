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
import EditBG_ManagersTabModal from "./EditBG_ManagersTabModal";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";
import { Table } from "react-bootstrap";

const BG_ManagersTab = ({ BusinessGroupID, ManagerTabPermission }) => {
  const [page, setPage] = useState(1);
  const [BGManagersData, setBGManagersData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [ManagerDeleteID, setManagerDeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBGManagersData, setSelectedBGManagersData] = useState(null);

  // Added by Gauri for Role Access on 02 Sep 2025
  const {
    a: canAdd = false,
    e: canEdit = false,
    d: canDelete = false,
    v: canView = false,
  } = ManagerTabPermission || {};

  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  // Business Group Manager List View
  const fetchBG_ManagersData = async (pageNumber = 1) => {
    try {
      const url = `/api/OrganizationMasters/GetBusinessGroupManagers?BusinessGroupID=${BusinessGroupID}&PageNO=${pageNumber}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const orgList = result?.data || [];
      setBGManagersData(orgList);

      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchBG_ManagersData(currentPage);
  }, [currentPage, itemsPerPage]);
  
  const rowsPerPage = 5;
  const paginatedData = BGManagersData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  // Delete function for Business Group Managers
  const handleManagerDelete = async (managerID) => {
    try {
      const url = `/api/OrganizationMasters/DeleteBusinessGroupManager?UniqueID=${managerID}`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200) {
        toast.success("Business Group Manager Deleted Successfully");
        setShowDeleteModal(false);
        fetchBG_ManagersData(); // refresh list
      } else {
        toast.error("Failed to delete Business Group Manager.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred while deleting Business Group Manager.");
    }
  };

  return (
    <>
      {!modalVisible && (
        <Box display="flex" justifyContent="flex-end" gap={1}>
          {/* Added by Gauri for Role Access on 02 Sep 2025 */}
          {canAdd && (
            <PrimaryButton text="Add" 
              onClick={() => {
                setModalVisible(true);
                setEditMode(false);
                setSelectedBGManagersData(null);
              }}
            />
          )}
        </Box>
      )}
      
      {modalVisible && (
        <EditBG_ManagersTabModal
          open={modalVisible}
          onClose={() => setModalVisible(false)}
          editMode={editMode}  
          BusinessGroupID={BusinessGroupID}
          BGManagersData={selectedBGManagersData}
          setRefresh={() => fetchBG_ManagersData(currentPage)}
          canAdd={canAdd}   // Added by Gauri for Role Access on 02 Sep 2025
          canEdit={canEdit}   // Added by Gauri for Role Access on 02 Sep 2025
        />
      )}

      {/* Table */}
      <Paper elevation={1}>
        <Table hover style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Manager</th>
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
                  <td> {row.manager} </td>
                  <td className="text-center">
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        className="icon-button"
                        onClick={() => {
                          setModalVisible(true);
                          setEditMode(true);
                          setSelectedBGManagersData(row);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {/* Added by Gauri for Role Access on 02 Sep 2025 */}
                    {canDelete && (
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setManagerDeleteID(row.uniqueID); // <-- set the ID to delete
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
            onClick={() => handleManagerDelete(ManagerDeleteID)}
            text="Yes"
          />
          <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
        </DialogFooter>
      </Dialog>
    </>
  );
};

export default BG_ManagersTab;
