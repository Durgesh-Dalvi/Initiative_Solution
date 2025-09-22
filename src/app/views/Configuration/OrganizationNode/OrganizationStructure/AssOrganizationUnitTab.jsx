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
import EditAssOrgUnitModal from "./EditAssOrgUnitModal";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";
import DeliveryUnitDrawer from "./DeliveryUnitDrawer";
import { Table } from "react-bootstrap";

const AssOrganizationUnitTab = ({ BusinessGroupID, setRefresh, AssOU_Permission }) => {

  // Added by Gauri for Role Access on 02 Sep 2025
  const { a: canOUAdd, e: canOUEdit, d: canOUDelete, v: canOUView } = AssOU_Permission;
  const hasAssOU_TabPermission = canOUAdd || canOUEdit || canOUDelete || canOUView;

  const [page, setPage] = useState(1);
  const [OrgUnitData, setOrgUnitData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [DU_DrawerOpen, setDU_DrawerOpen] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [modeType, setModeType] = useState(false);
  const [OU_DeleteID, setOU_DeleteID] = useState(null);
  const [OU_ID, setOU_ID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedOrgUnitData, setSelectedOrgUnitData] = useState(null);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  const fetchOrgUnitData = async (pageNumber = 1) => {
    try {
      const url = `/api/OrganizationMasters/GetOrganizationUnit?BusinessGroupID=${BusinessGroupID}&PageNo=${pageNumber}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const orgList = result?.data || [];
      setOrgUnitData(orgList);

      const totalCountFromAPI = result?.pagination?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchOrgUnitData(currentPage);
  }, [currentPage, itemsPerPage]);
  
  const rowsPerPage = 5;
  const paginatedData = OrgUnitData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  // Delete function for Organization Unit
  const handleOU_Delete = async (orgUnitID) => {
    try {
      const url = `/api/OrganizationMasters/DeleteOrganizationUnit?LocationID=${orgUnitID}`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200 && response.data?.message?.ResultModel?.length > 0) {
        const resultMsg = response.data.message.ResultModel[0].result;

        if (resultMsg === "Deleted") {
          toast.success("Organization Unit Deleted Successfully");   // success toast
          setShowDeleteModal(false);
          fetchOrgUnitData(currentPage); // refresh list
        } else {
          toast.error(resultMsg);     // error toast
          setShowDeleteModal(false);
        }
      } else {
        toast.error("Failed to delete Organization Unit.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred while deleting Organization Unit.");
    }
  };

  return (
    <>
      {!modalVisible && (
        <Box display="flex" justifyContent="flex-end" gap={1}>
          {/* Added by Gauri for Role Access on 02 Sep 2025 */}
          {canOUAdd && (
            <>
              <PrimaryButton
                text="Add New"
                onClick={() => {
                  setModalVisible(true);
                  setEditMode(false);
                  setSelectedOrgUnitData(null);
                  setModeType("add");
                }}
              />
              <PrimaryButton
                text="Add Existing"
                onClick={() => {
                  setModalVisible(true);
                  setEditMode(false);
                  setSelectedOrgUnitData(OrgUnitData);
                  setModeType("addExisting");
                }}
              />
            </>
          )}
        </Box>
      )}

      {modalVisible && (
        <EditAssOrgUnitModal
          open={modalVisible}
          onClose={() => setModalVisible(false)}
          editMode={editMode}
          BusinessGroupID={BusinessGroupID}
          orgUnitData={selectedOrgUnitData}
          setRefresh={() => fetchOrgUnitData(currentPage)}
          modeType={modeType}
          AssOU_Permission={AssOU_Permission}
          totalCount={totalCount}
        />
      )}

      {/* Table */}
      <Paper elevation={1}>
        <Table hover style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Unit Code</th>
              <th>Unit Name</th>
              <th className="text-center">Delivery Unit</th>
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
                  <td>{row.organizationUnitCode}</td>

                  <td> {row.organizationUnit} </td>
                  <td className="text-center">
                    <a
                      href="javascript:void(0);"
                      onClick={() => {
                        setDU_DrawerOpen(true);
                        setOU_ID(row.locationID);
                      }}
                      style={{ textDecoration: "underline", color: "#1976d2" }}
                    >
                      Delivery Unit
                    </a>
                  </td>
                  <td className="text-center">
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        className="icon-button"
                        onClick={() => {
                          setModalVisible(true);
                          setEditMode(true);
                          setSelectedOrgUnitData(row);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {/* Added by Gauri for Role Access on 02 Sep 2025 */}
                    {canOUDelete && (
                      <Tooltip title="Delete">
                        {/* <span style={{ cursor: "no-drop" }}> */}
                          <IconButton
                            size="small"
                            onClick={() => {
                              setOU_DeleteID(row.locationID);
                              setShowDeleteModal(true);
                            }}
                            // disabled={true}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        {/* </span> */}
                      </Tooltip>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center">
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

      {DU_DrawerOpen && (
        <DeliveryUnitDrawer
          OU_ID={OU_ID}
          open={DU_DrawerOpen}
          onClose={() => setDU_DrawerOpen(false)}
          setRefresh={setRefresh}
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
            onClick={() => handleOU_Delete(OU_DeleteID)}
            text="Yes"
          />
          <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
        </DialogFooter>
      </Dialog>
    </>
  );
};

export default AssOrganizationUnitTab;
