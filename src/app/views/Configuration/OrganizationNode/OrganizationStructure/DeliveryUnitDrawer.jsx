import React, { useState, useEffect } from 'react'
import { Dialog, DialogFooter, DialogType, PrimaryButton } from '@fluentui/react'
import { Box, Drawer, IconButton, Paper, Tooltip, Typography } from '@mui/material'
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Table } from 'react-bootstrap';
import { toast } from "react-toastify";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import EditDeliveryUnitModal from './EditDeliveryUnitModal';

const DeliveryUnitDrawer = ({ open, onClose, OU_ID, setRefresh, mode }) => {
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeName = userdata?.userName;

  const initialState = {
    DeliveryUnitID: null,
    DeliveryUnitCode: "",
    DeliveryUnitName: "",
    createdBy: employeeName,
    modifiedBy: employeeName,
  };

  const [page, setPage] = useState(1);
  const [DeliveryUnitData, setDeliveryUnitData] = useState([]);
  // const [OU_ID, setOU_ID] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [DU_DeleteID, setDU_DeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDelUnitData, setSelectedDelUnitData] = useState(null);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  const fetchDeliveryUnitData = async (pageNumber = 1) => {
    try {
      const url = `/api/OrganizationMasters/GetDeliveryUnit?OUID=${OU_ID}&PageNo=${pageNumber}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const DU_List = result?.data || [];
      setDeliveryUnitData(DU_List);

      const totalCountFromAPI = result?.pagination?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchDeliveryUnitData(currentPage);
  }, [currentPage, itemsPerPage]);

  const rowsPerPage = 5;
  const paginatedData = DeliveryUnitData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  // Delete function for Delivery Unit
  const handleDU_Delete = async (DelUnitID) => {
    try {
      const url = `/api/OrganizationMasters/DeleteDeliveryUnit?DeliveryUnitID=${DelUnitID}`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
        const resultMsg = response.data.data.ResultModel[0].result;

        if (resultMsg === "Deleted") {
          toast.success("Delivery Unit Deleted Successfully");   // success toast
          setShowDeleteModal(false);
          fetchDeliveryUnitData(currentPage); // refresh list
        } else {
          toast.error(resultMsg);     // error toast
          setShowDeleteModal(false);
        }
      } else {
        toast.error("Failed to delete Delivery Unit.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred while deleting Delivery Unit.");
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: "50vw", padding: 2 }}>
        {/* Header */}
        <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
          <div className="d-flex justify-content-between align-items-center">
            <Typography variant="h6">Delivery Unit Details</Typography>
            <IconButton onClick={onClose}>
              <Tooltip title="Close"><CloseIcon /></Tooltip>
            </IconButton>
          </div>
        </Box>

        {!modalVisible && (
          <Box display="flex" justifyContent="flex-end" gap={1} mt={1}>
            {/* {canEdit && ( */}
            <PrimaryButton text="Add"
              onClick={() => {
                setModalVisible(true);
                setEditMode(false);
                setSelectedDelUnitData(null);
              }}
            />
            {/* )} */}
          </Box>
        )}

        {modalVisible && (
          <EditDeliveryUnitModal
            OU_ID={OU_ID}
            open={modalVisible}
            onClose={() => setModalVisible(false)}
            editMode={editMode}
            DeliveryUnitData={selectedDelUnitData}
            setRefresh={() => fetchDeliveryUnitData(currentPage)}
          />
        )}

        {/* Table */}
        <Paper elevation={1}>
          <Table hover style={{ marginTop: "10px" }}>
            <thead>
              <tr>
                <th>Delivery Unit Code</th>
                <th>Delivery Unit Name</th>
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
                    <td>
                      {row.resourcePoolCode}
                    </td>

                    <td> {row.resourcePoolName} </td>
                    <td className="text-center">
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          className="icon-button"
                          onClick={() => {
                            setModalVisible(true);
                            setEditMode(true);
                            setSelectedDelUnitData(row);
                            // setOU_ID(row.locationID);
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        {/* <span style={{ cursor: "no-drop" }}> */}
                          <IconButton
                            size="small"
                            onClick={() => {
                              setDU_DeleteID(row.resourcePoolID); // <-- set the ID to delete
                              setShowDeleteModal(true);
                            }}
                            // disabled={true}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        {/* </span> */}
                      </Tooltip>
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
              onClick={() => handleDU_Delete(DU_DeleteID)}
              text="Yes"
            />
            <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
          </DialogFooter>
        </Dialog>
      </Box>
    </Drawer>
  );
};

export default DeliveryUnitDrawer