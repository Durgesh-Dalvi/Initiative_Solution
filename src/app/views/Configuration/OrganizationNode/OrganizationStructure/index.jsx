import React, { useState, useEffect } from "react";
import {
  Box,
  Tooltip,
  Typography,
  IconButton,
  Paper
} from "@mui/material";
import { Dialog, DialogFooter, DialogType, PrimaryButton } from "@fluentui/react";
import { toast } from "react-toastify";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
// Added references by Gauri
import "../../../../style_custom.css";
import SearchAdvanceForm from "./SearchAdvanceForm";
import OrgStructureDrawer from "./OrgStructureDrawer";
import { Table } from "react-bootstrap";
// End of Added references by Gauri

// Added by Gauri for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const OrganizationStructure = () => {
  const [page, setPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [refresh, setRefresh] = useState(false);
  const [orgData, setOrgData] = useState([]); // State for fetched data
  const [showForm, setShowForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [selectedBUID, setSelectedBUID] = useState(null);
  const [drawerMode, setDrawerMode] = useState("add"); // or "edit"
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [BU_DeleteID, setBU_DeleteID] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  // Added by Gauri for Role Access on 02 Sep 2025
  const tagId = tagMappings["Organization Structure"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Added by Gauri for Role Access on 24 Apr 2025
  const AssOU_Permission = getViewOptions?.[1] || {};
  console.log("AssOU_Permission", AssOU_Permission);

  const initialState = {
    BusinessGroupID: "",
    BusinessGroupName: "",
    BusinessGroupCode: ""
  };
  const [formValues, setFormValues] = useState(initialState);

  const fetchOrgListData = async (pageNumber = 1) => {
    try {
      // Build query params
      const params = {
        PageNo: pageNumber,
        PageSize: itemsPerPage,
        ...searchFilters // Spread your filters here
      };
      
      const url = `/api/OrganizationMasters/GetBusinessGroup`;
      const response = await AxiosInstance1.get(url, { params });

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const orgList = result?.data || [];
      setOrgData(orgList);

      const totalCountFromAPI = result?.pagination?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchOrgListData(currentPage);
  }, [currentPage, itemsPerPage, refresh, searchFilters]);

  const openDrawer = (mode) => {
    setDrawerMode(mode);
    setDrawerOpen(true); 
  };

  // Helper function to check if any filters are applied - MOVED INSIDE COMPONENT
  const hasActiveFilters = () => {
    return Object.values(searchFilters).some(value => value !== "" && value !== null && value !== undefined);
  };

  const handleShowForm = () => {
    setShowForm(!showForm);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const rowsPerPage = 5;
  const paginatedData = orgData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  // Delete function for Milestone
  const handleBU_Delete = async (businessGroupID) => {
    try {
      const url = `/api/OrganizationMasters/DeleteBusinessGroup?BusinessGroupID=${businessGroupID}`;
      const response = await AxiosInstance1.delete(url);

      if (response.status === 200 && response.data?.data?.ResultModel?.length > 0) {
        const resultMsg = response.data.data.ResultModel[0].result;

        if (resultMsg.toLowerCase().includes("deleted successfully")) {
          toast.success(resultMsg);   // success toast
          setShowDeleteModal(false);
          setRefresh(prev => !prev);  // refresh list
        } else {
          toast.error(resultMsg);     // error toast
          setShowDeleteModal(false);
        }
      } else {
        toast.error("Failed to delete Business Group.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred while deleting Business Group.");
    }
  };

  return (
    <div className="p-3">
      {/* Added by Gauri for Role Access on 02 Sep 2025 */}
      {!hasAnyPermission ? (
        <div
          className="text-center mt-4 py-2"
          style={{ backgroundColor: "#F1F1F1" }}
        >
          You are not authorized to view this page.
        </div>
      ) : (
        <>
          <div className="container mt-2">
            <div className="d-flex justify-content-end align-items-center gap-1 mb-2">
              {/* <div className="title_name"> Initiative Stage </div> */}

              <div className="" onClick={handleShowForm}>
                {!hasActiveFilters() ? (
                  <Tooltip title="Search">
                    <img
                      src={SearchIcon}
                      alt="Search"
                      onClick={handleShowForm}
                      style={{ cursor: "pointer" }}
                    />
                  </Tooltip>
                ) : (
                  <Tooltip title="Applied Filter">
                    <img
                      src={SearchRedIcon}
                      alt="Active Search"
                      onClick={handleShowForm}
                      style={{ cursor: "pointer" }}
                    />
                  </Tooltip>
                )}
              </div>
              {/* Added by Gauri for Role Access on 02 Sep 2025 */ }
              {canAdd && (
                <PrimaryButton PrimaryButton className="ms-2" onClick={() => openDrawer("add")}>
                  Add{" "}
                </PrimaryButton>
              )}
            </div>

            {showForm && (
              <SearchAdvanceForm
                onClose={handleCloseForm}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  console.log("Search triggered", filters);
                  // setPage(1);
                  setCurrentPage(1); 
                  setSearchFilters(filters);
                }}
              />
            )}

            {/* Table */}
            <Paper elevation={1}>
              <Table hover>
                <thead>
                  <tr>
                    <th style={{ paddingLeft: "10px" }}>Group Code</th>
                    <th>Business Group</th>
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
                        <td style={{ paddingLeft: "10px" }}>
                          {row.businessGroupCode}
                        </td>

                        <td> {row.businessGroup} </td>
                        <td className="text-center">
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              className="icon-button"
                              onClick={() => {
                                openDrawer("edit");
                                setSelectedBUID(row.businessGroupID);
                                setFormValues({
                                  BusinessGroupID: row.businessGroupID,
                                  BusinessGroupName: row.businessGroup,
                                  BusinessGroupCode: row.businessGroupCode,
                                });
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {/* Added by Gauri for Role Access on 02 Sep 2025 */}
                          {canDelete && (
                            <Tooltip title="Delete">
                              {/* <span style={{ cursor: "no-drop" }}> */}
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setBU_DeleteID(row.businessGroupID); // <-- set the ID to delete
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
                      <td colSpan="3" style={{ textAlign: "center" }}>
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

            {/* Drawer for adding/editing organization structure */}
            {drawerOpen && (
              <OrgStructureDrawer
                open={drawerOpen}
                onClose={handleDrawerClose}
                BusinessGroupID={selectedBUID}
                formValues={formValues}
                setRefresh={setRefresh}
                mode={drawerMode}
                detailsViewPermission={detailsViewPermission}  // Added by Gauri for Role Access on 02 Sep 2025
                AssOU_Permission={AssOU_Permission}    // Added by Gauri for Role Access on 02 Sep 2025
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
                  onClick={() => handleBU_Delete(BU_DeleteID)}
                  text="Yes"
                />
                <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
              </DialogFooter>
            </Dialog>
          </div>
        </>
      )}
    </div>
  );
};

export default OrganizationStructure;
