import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  IconButton,
  Paper,
  Tooltip
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { Table } from "react-bootstrap";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import EditDeliveryTeamModal from "./EditDeliveryTeamModal";
import { Dialog, DialogFooter, DialogType, PrimaryButton } from '@fluentui/react'

const DeliveryTeamsTab = ({ DU_ID, AssDT_Permission }) => {
  const [page, setPage] = useState(1);
  const [DeliveryTeamData, setDeliveryTeamData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [editMode, setEditMode] = useState(false);
  const [selectedDTData, setSelectedDTData] = useState(null);
  const [DT_DeleteID, setDT_DeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  // Added by Gauri for Role Access on 05 Sep 2025
  const {
    a: canAdd = false,
    e: canEdit = false,
    d: canDelete = false,
    v: canView = false,
  } = AssDT_Permission || {};

  const fetchDeliveryTeamData = async (pageNumber = 1) => {
    try {
      const url = `/api/OrganizationMasters/GetDeliveryTeam?DeliveryUnitID=${DU_ID}&PageNo=${pageNumber}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const DT_List = result?.data || [];
      setDeliveryTeamData(DT_List);

      const totalCountFromAPI = result?.pagination?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchDeliveryTeamData(currentPage);
  }, [currentPage, itemsPerPage]);
  
  const rowsPerPage = 5;
  const paginatedData = DeliveryTeamData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

   // Delete function for Delivery Team
  const handleDT_Delete = async (DelUnitID) => {
    try {
      const url = `/api/OrganizationMasters/DeleteDeliveryTeam?GroupID=${DelUnitID}`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
        const resultMsg = response.data.data.ResultModel[0].result;

        if (resultMsg === "Deleted") {
          toast.success("Delivery Team Deleted Successfully");   // success toast
          setShowDeleteModal(false);
          fetchDeliveryTeamData(currentPage); // refresh list
        } else {
          toast.error(resultMsg);     // error toast
          setShowDeleteModal(false);
        }
      } else {
        toast.error("Failed to delete Delivery Team.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred while deleting Delivery Team.");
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
                setSelectedDTData(null);
                setEditMode(false);
              }}
            />
          )}
        </Box>
      )}
      {modalVisible && (
        <EditDeliveryTeamModal
          DU_ID={DU_ID}
          open={modalVisible}
          selectedDTData={selectedDTData}
          onClose={() => setModalVisible(false)}
          setRefresh={() => fetchDeliveryTeamData(currentPage)}
          editMode={editMode}
          canAdd={canAdd}   // Added by Gauri for Role Access on 02 Sep 2025
          canEdit={canEdit}   // Added by Gauri for Role Access on 02 Sep 2025
        />
      )}

      {/* Table */}
      <Paper elevation={1}>
        <Table hover style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Delivery Team Name</th>
              <th>Delivery Team Code</th>
              <th>Delivery Team Head</th>
              <th>Actions</th>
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
                  <td> {row.groupName} </td>
                  <td> {row.groupCode} </td>
                  <td> {row.resourceHeadName} </td>
                  <td className="text-center">
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        className="icon-button"
                        onClick={() => {
                          setModalVisible(true);
                          setEditMode(true);
                          setSelectedDTData(row);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {/* Added by Gauri for Role Access on 05 Sep 2025 */}
                    {canDelete && (
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setDT_DeleteID(row.groupID); // <-- set the ID to delete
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
                <td colSpan="3" className="text-center">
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
            onClick={() => handleDT_Delete(DT_DeleteID)}
            text="Yes"
          />
          <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
        </DialogFooter>
      </Dialog>
    </>
  );
};

export default DeliveryTeamsTab;
