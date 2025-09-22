import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './BusinessImpactConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import DetailsContentForm from "app/hooks/CRUD/detailsContentForm";
import ConfigHistoryTable from "app/hooks/CRUD/ConfigHistoryTable";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg"; // Assuming you have a red search icon for active filters
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Gauri for Role Access on 01 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const BusinessImpact = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;
  // For Filter Section 
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Added by Gauri for Role Access on 01 Sep 2025
  const tagId = tagMappings["Business  Impact"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
  // Function to check if any filters are currently applied
  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  // For Pagination Previous and next Arrow
  const handlePreviousPage = () => {
    const newPage = Math.max(currentPage - 1, 1);
    setCurrentPage(newPage);
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
  };

  const handleEdit = (row) => {
    // setSelectedRow(row);
    setSelectedRow({
      ...row,
      // businessImpact: row.description, // map details to businessImpact field
    });
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setShowDeleteModal(false);
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";

    try {
      const params = {
        BuisnessImpactID: itemToDelete.buisnessImpactID,
        UserName: userName,
      };

      const response = await AxiosInstance1.delete(config.api.delete, { params });
      console.log("Delete API full response:", response);

      // Check both possibilities
      const resultMessage =
        response?.data?.Result?.[0]?.result ||
        response?.data?.data?.Result?.[0]?.result;

      console.log("Parsed result message:", resultMessage);

      if (resultMessage?.toLowerCase().includes("checklist item has been created")) {
        toast.error("Business Impact cannot be deleted, since Checklist Item has been created for it.");
      } else if (response && (response.status === 200 || response.status === 204)) {
        toast.success("Business Impact deleted successfully.");
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadBusinessImpacts(); // Refresh the list
      } else {
        toast.error("Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error('Error deleting record');
    } finally {
      setLoading(false);
    }
  };


  // Filter section Added By Madhuri.K
  const loadBusinessImpacts = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNumber: page, UserName: userName, ...filters };
      const res = await AxiosInstance1.get(config.api.list, { params });
      // const res = await AxiosInstance1.get(config.api.list, {
      //   params: { PageNumber: page, UserName: userName, ...filters }
      // });

      const businessImpacts = res.data?.data?.buisnessImpacts || [];
      const mapped = businessImpacts.map(item => ({
        description: item.description,
        businessImpact: item.details,
        action: (
          <>
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
            </Tooltip>
            {/* Added by Gauri for Role Access on 01 Sep 2025 */}
            {canDelete && (
              <Tooltip title="Delete">
                <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
              </Tooltip>
            )}
          </>
        ),
        ...item,
      }));
      setData(mapped);

      const pageInfo = res.data?.paginationEntities?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5,
      });

    } catch (error) {
      console.error("Error loading business impacts", error);
      setData([]);
    }
  };

  const handleSave = async (formData) => {
    // Validation: Check if Business Impact is empty
    if (!formData.businessImpact || formData.businessImpact.trim() === '') {
      toast.error('Business Impact should not be left blank');
      return; // Stop execution if validation fails
    }

    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    console.log("Form Data received:", formData);
    console.log("Selected Row:", selectedRow);

    try {
      let response;
      if (selectedRow && selectedRow.buisnessImpactID) {
        // Edit - Use PUT endpoint with query parameters
        const params = {
          BuisnessImpactID: selectedRow.buisnessImpactID,
          Description: formData.businessImpact,
          Details: formData.description,
          UserName: userName,
        };
        console.log("PUT params for edit:", params);
        response = await AxiosInstance1.put(config.api.edit, null, {
          params: params
        });
        console.log("PUT response:", response);
      } else {
        // Add - Use POST endpoint with query parameters
        const params = {
          Description: formData.businessImpact,
          Details: formData.description,
          UserName: userName,
        };
        console.log("POST params for add:", params);
        response = await AxiosInstance1.post(config.api.add, null, {
          params: params
        });
        console.log("POST response:", response);
      }

      // Handle response - Check for successful response
      console.log("Full response object:", response);

      // if (response && (response.status === 200 || response.status === 201)) {
      //   // Check if the response contains validation errors
      //   const result = response.data?.data?.Result?.[0]?.result;
      //   console.log("API Result:", result);

      //   if (result) {
      //     // Check for success messages
      //     if (result.toLowerCase().includes('success')) {
      //       console.log("API call successful");
      //       toast.success(result); // Show the actual success message from API
      //       setDrawerOpen(false);
      //       setSelectedRow(null);
      //       await loadBusinessImpacts();
      //     } else {
      //       // Handle validation errors from API
      //       console.log("Validation error:", result);
      //       toast.error(result); // Show the actual error message from API
      //     }
      //   } else {
      //     console.log("Unknown response format");
      //     toast.error('Unknown response from server');
      //   }
      // } 
      if (response && (response.status === 200 || response.status === 201)) {
        const resultMessage = response.data?.data?.Result?.[0]?.result;

        if (resultMessage && resultMessage.includes("already exists")) {
          toast.error("Business Impact already exists.");
        } else {
          toast.success(selectedRow ? 'Business Impact Updated Successfully' : 'Business Impact Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadBusinessImpacts();
        }
      }
      else {
        console.log("Unexpected response status:", response?.status);
        toast.error('Unexpected response from server');
      }
    } catch (error) {
      console.error("Error saving data:", error);
      console.error("Error response:", error.response);
      console.error("Error message:", error.message);

      // More detailed error handling
      if (error.response) {
        // Server responded with error status
        console.error("Error response data:", error.response.data);
        toast.error(`Server Error: ${error.response.status} - ${error.response.data?.title || 'Validation error'}`);
      } else if (error.request) {
        // Request was made but no response received
        toast.error('Network Error: No response from server');
      } else {
        // Something else happened
        toast.error(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // useEffect(() => {
  //   loadBusinessImpacts();
  // }, [currentPage]);

  useEffect(() => {
    if (getViewOptions) {
      loadBusinessImpacts();
    }
    // eslint-disable-next-line
  }, [currentPage, getViewOptions]);

  return (
    <div className="p-3">
      {/* Added by Gauri for Role Access on 01 Sep 2025 */}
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
            {/* <h4>{config.title}</h4> */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <div><Typography variant="h4">{config.title}</Typography></div>
              {/* Show SearchIcon when no filters are applied, SearchRedIcon when filters are active */}
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                {!hasActiveFilters() ? (
                  <Tooltip title="Search">
                    <img
                      src={SearchIcon}
                      alt="Search"
                      onClick={() => setShowSearchForm(prev => !prev)}
                      style={{ cursor: 'pointer' }}
                    />
                  </Tooltip>
                ) : (
                  <Tooltip title="Applied Filter">
                    <img
                      src={SearchRedIcon}
                      alt="Active Search"
                      onClick={() => setShowSearchForm(prev => !prev)}
                      style={{ cursor: 'pointer' }}
                    />
                  </Tooltip>
                )}
                {/* Added by Gauri for Role Access on 01 Sep 2025 */}
                {canAdd && (
                  <PrimaryButton color="primary" onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
                    Add
                  </PrimaryButton>
                )}
              </div>
            </Box>

            {showSearchForm && (
              <ConfigSearchAdvanceForm
                fields={[
                  { name: "description", label: "Business Impact", placeholder: "Enter Business Impact" },
                  { name: "details", label: "Description", type: "textarea", placeholder: "Enter Description" }
                ]}
                // Convert PascalCase keys from searchFilters to match form keys
                searchFilters={{
                  description: searchFilters.Description || '',
                  details: searchFilters.Details || ''
                }}
                onSearch={(filters) => {
                  const apiFilters = {
                    Description: filters.description,
                    Details: filters.details,
                  };
                  setSearchFilters(apiFilters);
                  setCurrentPage(1);
                  loadBusinessImpacts(1, apiFilters);
                }}
                onClearFilters={() => {
                  setSearchFilters({});
                  setCurrentPage(1);
                  loadBusinessImpacts(1, {});
                }}
                onClose={() => setShowSearchForm(false)}
              />
            )}

            {/* Filter Section Start here */}
            {/* Table Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
            {getViewOptions && (
              <ConfigCrudTable columns={config.tableColumns} data={data} />
            )}
            {/* Table Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
            {/* DrawerForm Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
            <DrawerForm
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              // title={selectedRow ? "Edit Business Impact" : "Add Business Impact"}
              title={
                <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: 16 }}>
                    Business Impact Details
                  </Typography>
                  <Tooltip title="Close">
                    <IconButton
                      onClick={() => setDrawerOpen(false)}
                      sx={{ position: "absolute", top: 8, right: 8 }}
                    >
                      <CloseIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              }
              detailsContent={
                <DetailsContentForm
                  fields={[
                    {
                      name: "businessImpact",
                      //  label: "Business Impact",
                      label: (
                        <span>
                          Business Impact <span style={{ color: "red" }}>*</span>
                        </span>
                      ), placeholder: "Enter Business Impact",
                      maxLength: 200,
                      onInput: (e) => {
                        if (e.target.value.length > 200) {
                          e.target.value = e.target.value.slice(0, 200);
                        }
                      }
                    },
                    {
                      name: "description", label: "Description", type: "textarea", placeholder: "Enter Description",
                      maxLength: 1000,
                      onInput: (e) => {
                        if (e.target.value.length > 1000) {
                          e.target.value = e.target.value.slice(0, 1000);
                        }
                      }
                    }
                  ]}
                  initialValues={{
                    businessImpact: selectedRow?.description || '',  // API's description field
                    description: selectedRow?.details || '',         // API's details field  
                    buisnessImpactID: selectedRow?.buisnessImpactID
                  }}
                  onSubmit={handleSave}
                  loading={loading}
                  submitLabel="Save"
                  isEdit={!!selectedRow}    // Added by Gauri for Role Access on 01 Sep 2025
                  canAdd={canAdd}       // Added by Gauri for Role Access on 01 Sep 2025
                  canEdit={canEdit}     // Added by Gauri for Role Access on 01 Sep 2025
                />
              }
              historyContent={
                selectedRow ? (
                  <ConfigHistoryTable
                    auditType="Impact"
                    refId={selectedRow?.buisnessImpactID}
                  />
                ) : null
              }
            />
            {/* DrawerForm Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
            {/* Pagination Section Start Here Comment Added By Madhuri.K On 24-07-2025 */}
            <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
              <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>Page {currentPage}</Typography>
              <IconButton
                onClick={handleNextPage}
                disabled={currentPage >= pagination.totalPages}
              >
                <ArrowForwardIcon />
              </IconButton>
            </Box>
            {/* Pagination Section End Here Comment Added By Madhuri.K On 24-07-2025 */}
            {/* Delete Confirmation Dialog start here */}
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
                <PrimaryButton text="Yes" onClick={confirmDelete} />
                <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
              </DialogFooter>
            </Dialog>
            {/* DeleteConfirmation Dialog End here */}
          </div>
        </>
      )}
    </div>
  );
};

export default BusinessImpact;