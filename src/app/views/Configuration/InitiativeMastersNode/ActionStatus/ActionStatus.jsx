import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ActionStatusConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import InitiativeMaster_History from "app/hooks/CRUD/InitiativeMaster_History";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import { Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
import InfoIcon from '@mui/icons-material/Info';
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const ActionStatus = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["Action Status"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
  // NEW: Single checkbox selection state
  const [selectedCheckbox, setSelectedCheckbox] = useState(null);

  // Sync selected checkbox when editing
  useEffect(() => {
    if (selectedRow) {
      if (selectedRow.mapToInitiated) setSelectedCheckbox("mapToInitiated");
      else if (selectedRow.mapToReadyForClosure) setSelectedCheckbox("mapToReadyForClosure");
      else if (selectedRow.mapToReopen) setSelectedCheckbox("mapToReopen");
      else setSelectedCheckbox(null);
    } else {
      setSelectedCheckbox(null); // reset for add
    }
  }, [selectedRow]);

  // For Filter Section 
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  const handlePreviousPage = () => {
    const newPage = Math.max(currentPage - 1, 1);
    setCurrentPage(newPage);
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
  };

  const handleEdit = (row) => {
    setSelectedRow({
      ...row,
      status: row.status,
      orderNo: row.orderNo,
      description: row.description,
    });
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  // const confirmDelete = async () => {
  //   if (!itemToDelete) return;
  //   setLoading(true);
  //   const userdata = JSON.parse(sessionStorage.getItem("user"));
  //   const userName = userdata?.userName || "Admin";

  //   try {
  //     const params = {
  //       StatusID: itemToDelete.statusID,
  //       UserName: userName,
  //     };

  //     const response = await AxiosInstance1.delete(config.api.delete, { params });

  //     if (response && (response.status === 200 || response.status === 204)) {
  //       const resultMessage = response.data?.data?.Result?.[0]?.result;
  //       if (resultMessage) {
  //         toast.error(resultMessage);
  //       } else {
  //         toast.success("Action Status deleted successfully.");
  //       }

  //       setShowDeleteModal(false);
  //       setItemToDelete(null);
  //       await loadActionStatuss();
  //     } else {
  //       toast.error("Failed to delete record");
  //     }
  //   } catch (error) {
  //     console.error("Error deleting record:", error);
  //     toast.error("Error deleting record");
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
  
    try {
      const params = {
        StatusID: itemToDelete.statusID,
        UserName: userName,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
  
      if (response && (response.status === 200 || response.status === 204)) {
        const resultMessage = response.data?.data?.Result?.[0]?.result;
  
        if (resultMessage) {
          // ✅ success only when "deleted Sucessfully" is present
          if (resultMessage.toLowerCase().includes("deleted sucessfully")) {
            toast.success("Action Status deleted successfully.");
          } else {
            toast.error(resultMessage);
          }
        } else {
          toast.error("Unexpected response from server.");
        }
  
        setShowDeleteModal(false);
        setItemToDelete(null);
        await loadActionStatuss();
      } else {
        toast.error("Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error("Error deleting record");
    } finally {
      setLoading(false);
    }
  };
  
  
  
  const loadActionStatuss = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNumber: page, UserName: userName, ...filters };
      const res = await AxiosInstance1.get(config.api.list, { params });

      const priorities = res.data?.data?.ActiveStatusEntity || [];
      let mapped = priorities.map(item => ({
        status: item.status,
        action: (
          <>
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit(item)}><EditIcon fontSize="small" /></IconButton>
            </Tooltip>
               {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
               {canDelete && (
            <Tooltip title="Delete">
              <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
            </Tooltip>
               )}
          </>
        ),
        ...item,
      }));

      if (filters.mapToInitiated === true) {
        mapped = mapped.filter(item => item.mapToInitiated === true);
      }
      if (filters.mapToReadyForClosure === true) {
        mapped = mapped.filter(item => item.mapToReadyForClosure === true);
      }
      if (filters.mapToReopen === true) {
        mapped = mapped.filter(item => item.mapToReopen === true);
      }

      setData(mapped);

      const pageInfo = res.data?.data?.PaginationEntity?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

    } catch (error) {
      console.error("Error loading priorities", error);
      setData([]);
    }
  };

  const handleSave = async (formData) => {
    if (!formData.status || formData.status.trim() === '') {
      toast.error('Action Status should not be left blank');
      return;
    }
    if (!formData.orderNo || formData.orderNo.trim() === '') {
      toast.error('Order Number should not be left blank');
      return;
    }
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";

    try {
      let response;
      if (selectedRow && selectedRow.statusID) {
        const params = {
          StatusID: selectedRow.statusID,
          Status: formData.status,
          OrderNo: formData.orderNo,
          Description: formData.description,
          MapToInitiated: formData.mapToInitiated,
          MapToReadyForClosure: formData.mapToReadyForClosure,
          MapToReopen: formData.mapToReopen,
          UserName: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        const params = {
          Status: formData.status,
          OrderNo: formData.orderNo,
          Description: formData.description,
          MapToInitiated: formData.mapToInitiated,
          MapToReadyForClosure: formData.mapToReadyForClosure,
          MapToReopen: formData.mapToReopen,
          UserName: userName,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }

      // if (response && (response.status === 200 || response.status === 201)) {
      //   const resultMessage = response.data?.data?.Result?.[0]?.result;

      //   if (resultMessage && resultMessage.includes("already exists")) {
      //     toast.error("Action Status already exists.");
      //   } else {
      //     toast.success(selectedRow ? 'Action Status Updated Successfully' : 'Action Status Saved Successfully');
      //     setDrawerOpen(false);
      //     setSelectedRow(null);
      //     await loadActionStatuss();
      //   }
      // }
      if (response && (response.status === 200 || response.status === 201)) {
        const resultMessage = response.data?.data?.Result?.[0]?.result;
      
        if (resultMessage) {
          if (resultMessage.toLowerCase().includes("status name already exists")) {
            toast.error("Action Status already exists.");
          } else if (resultMessage.toLowerCase().includes("order number already exists")) {
            toast.error("Order Number already exists.");
          } else {
            toast.success(
              selectedRow
                ? "Action Status Updated Successfully"
                : "Action Status Saved Successfully"
            );
            setDrawerOpen(false);
            setSelectedRow(null);
            await loadActionStatuss();
          }
        }
      }
      
      
      else {
        toast.error('Unexpected response from server');
      }
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error("Error while saving data");
    } finally {
      setLoading(false);
    }
  };

  // useEffect(() => {
  //   loadActionStatuss();
  // }, [currentPage]);
  useEffect(() => {
    if (getViewOptions) {
      loadActionStatuss();
    }
    // eslint-disable-next-line
  }, [currentPage, getViewOptions]);
  return (
    <div className="p-3">
    {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <div><Typography variant="h4">{config.title}</Typography></div>
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {!hasActiveFilters() ? (
            <Tooltip title="Search">
              <img src={SearchIcon} alt="Search" onClick={() => setShowSearchForm(prev => !prev)} style={{ cursor: 'pointer' }} />
            </Tooltip>
          ) : (
            <Tooltip title="Applied Filter">
              <img src={SearchRedIcon} alt="Active Search" onClick={() => setShowSearchForm(prev => !prev)} style={{ cursor: 'pointer' }} />
            </Tooltip>
          )}
          {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
          {canAdd && (
          <PrimaryButton onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
            Add
          </PrimaryButton>
          )}
        </div>
      </Box>

      {/* {showSearchForm && (
        <ConfigSearchAdvanceForm
          fields={[
            { name: "status", label: "Status", placeholder: "Enter Status" },
            { name: "description", label: "Description", type: "textarea", placeholder: "Enter Description" },
            { name: "orderNo", label: "Order Number", placeholder: "Enter Order Number" },
            { name: "mapToInitiated", label: "Map To Initiated", type: "checkbox" },
            { name: "mapToReadyForClosure", label: "Map To Closure", type: "checkbox" },
            { name: "mapToReopen", label: "Map To Reopen", type: "checkbox" },
          ]}
          searchFilters={searchFilters}
          onSearch={(filters) => {
            setSearchFilters(filters);
            setCurrentPage(1);
            loadActionStatuss(1, filters);
          }}
          onClearFilters={() => {
            setSearchFilters({});
            setCurrentPage(1);
            loadActionStatuss(1, {});
          }}
          onClose={() => setShowSearchForm(false)}
        />
      )} */}

              {showSearchForm && (
                <ConfigSearchAdvanceForm
                  fields={[
                    { name: "status", label: "Status", placeholder: "Enter Status" },
                    { name: "description", label: "Description", type: "textarea", placeholder: "Enter Description" },
                    { name: "orderNo", label: "Order Number", placeholder: "Enter Order Number" },
                    {
                      name: "mapToInitiated",
                      label: "Map To Initiated",
                      type: "dropdown",
                      placeholder: "Select Map To Initiated",
                      options: [
                        { key: "", text: "Select Map To Initiated" },
                        { key: "true", text: "Yes" },
                        { key: "false", text: "No" }
                      ]
                    },
                    {
                      name: "mapToReadyForClosure",
                      label: "Map To Closure",
                      type: "dropdown",
                      placeholder: "Select Map To Closure",
                      options: [
                        { key: "", text: "Select Map To Closure" },
                        { key: "true", text: "Yes" },
                        { key: "false", text: "No" }
                      ]
                    },
                    {
                      name: "mapToReopen",
                      label: "Map To Reopen",
                      type: "dropdown",
                      placeholder: "Select Map To Reopen",
                      options: [
                        { key: "", text: "Select Map To Reopen" },
                        { key: "true", text: "Yes" },
                        { key: "false", text: "No" }
                      ]
                    },
                  ]}
                  searchFilters={searchFilters}
                  onSearch={(filters) => {
                    setSearchFilters(filters);
                    setCurrentPage(1);
                    loadActionStatuss(1, filters);
                  }}
                  onClearFilters={() => {
                    setSearchFilters({});
                    setCurrentPage(1);
                    loadActionStatuss(1, {});
                  }}
                  onClose={() => setShowSearchForm(false)}
                />
              )}

      {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
  {getViewOptions && (
      <ConfigCrudTable columns={config.tableColumns} data={data} />
  )}
      <DrawerForm
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>Action Status Details</Typography>
            <Tooltip title="Close">
              <IconButton onClick={() => setDrawerOpen(false)} sx={{ position: "absolute", top: 8, right: 8 }}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        }
        detailsContent={
          <div style={{ padding: '20px' }}>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = {
                status: e.target.status.value,
                orderNo: e.target.orderNo.value,
                description: e.target.description.value,
                mapToInitiated: selectedCheckbox === "mapToInitiated",
                mapToReadyForClosure: selectedCheckbox === "mapToReadyForClosure",
                mapToReopen: selectedCheckbox === "mapToReopen",
                statusID: selectedRow?.statusID,
              };
              handleSave(formData);
            }}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
                {((!selectedRow && canAdd) || (selectedRow && canEdit)) && (
                <PrimaryButton type="submit" disabled={loading} style={{ padding: "8px 24px" }}>
                  Save
                </PrimaryButton>
                )}
              </div>
              <div className="col-sm-12 text-end form-group" style={{ marginTop: 16 }}>
                <label className="form-label IM_label">
                  (<span style={{ color: "red" }}>*</span> Mandatory)
                </label>
              </div>

              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                {/* Status Field */}
                <div style={{ flex: '1 0 calc(50% - 12px)', maxWidth: 'calc(50% - 12px)' }}>
                  <label>Status <span style={{ color: 'red' }}>*</span></label>
                  <input type="text" name="status" defaultValue={selectedRow?.status || ''} placeholder="Enter Status"
                    maxLength={50}
                    onInput={(e) => {
                      if (e.target.value.length > 50) {
                        e.target.value = e.target.value.slice(0, 50);
                      }
                    }}
                   style={{ width: '100%' }} />
                </div>

                {/* Order Number */}
                <div style={{ flex: '1 0 calc(50% - 12px)', maxWidth: 'calc(50% - 12px)' }}>
                  <label>Order Number <span style={{ color: 'red' }}>*</span></label>
                  <input
                    type="text"
                    name="orderNo"
                    defaultValue={selectedRow?.orderNo || ""}
                    placeholder="Enter Order Number"
                    maxLength={8}
                    onInput={(e) => {
                      let numericValue = e.target.value.replace(/[^0-9]/g, ""); // Only digits
                      numericValue = numericValue.slice(0, 8); // Limit to 8 digits
                  
                      // Prevent only "0" as input
                      if (numericValue === "0") {
                        numericValue = "";
                      }
                  
                      e.target.value = numericValue;
                    }}
                    style={{ width: '100%' }}
                  />

                </div>

                {/* Description */}
                <div style={{ flex: '1 0 calc(50% - 12px)', maxWidth: 'calc(50% - 12px)' }}>
                  <label>Description</label>
                  <textarea name="description" defaultValue={selectedRow?.description || ''} placeholder="Enter Description" 
                  
                  maxLength={1000}
                  onInput={(e) => {
                    if (e.target.value.length > 1000) {
                      e.target.value = e.target.value.slice(0, 1000);
                    }
                  }}
                  style={{ width: '100%', minHeight: 60 }} />
                </div>

                {/* Map To Initiated */}
                <div style={{ flex: '1 0 calc(50% - 12px)', maxWidth: 'calc(50% - 12px)', display: 'flex', justifyContent: 'end' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6,justifyContent: 'end' }}>
                    <label style={{ minWidth: '120px', textAlign: 'end' }}>Map To Initiated</label>
                    <input type="checkbox" name="mapToInitiated" checked={selectedCheckbox === "mapToInitiated"} onChange={() => setSelectedCheckbox("mapToInitiated")} />
                    <Tooltip title="[When checked, status will be selected for new action item.]" placement="top" arrow>
                      <IconButton size="small" sx={{ color: '#1976d2', p: '2px' }}><InfoIcon fontSize="small" /></IconButton>
                    </Tooltip>
                  </div>
                </div>

                {/* Map To Closure */}
                <div style={{ flex: '1 0 calc(50% - 12px)', maxWidth: 'calc(50% - 12px)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6,justifyContent: 'end' }}>
                    <label style={{ minWidth: '120px', textAlign: 'end' }}>Map To Closure</label>
                    <input type="checkbox" name="mapToReadyForClosure" checked={selectedCheckbox === "mapToReadyForClosure"} onChange={() => setSelectedCheckbox("mapToReadyForClosure")} />
                    <Tooltip title="[When checked, status will be selected for closing action items.]" placement="top" arrow>
                      <IconButton size="small" sx={{ color: '#1976d2', p: '2px' }}><InfoIcon fontSize="small" /></IconButton>
                    </Tooltip>
                  </div>
                </div>

                {/* Map To Reopen */}
                <div style={{ flex: '1 0 calc(50% - 12px)', maxWidth: 'calc(50% - 12px)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6,justifyContent: 'end' }}>
                    <label style={{ minWidth: '120px', textAlign: 'end' }}>Map To Reopen</label>
                    <input type="checkbox" name="mapToReopen" checked={selectedCheckbox === "mapToReopen"} onChange={() => setSelectedCheckbox("mapToReopen")} />
                    <Tooltip title="[When checked, status will be selected for reopening action items.]" placement="top" arrow>
                      <IconButton size="small" sx={{ color: '#1976d2', p: '2px' }}><InfoIcon fontSize="small" /></IconButton>
                    </Tooltip>
                  </div>
                </div>
              </div>
            </form>
          </div>
        }

        historyContent={
          selectedRow ? (
            <InitiativeMaster_History auditType="ActionStatus" refId={selectedRow?.statusID} />
          ) : null
        }
      />

      <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
        <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}><ArrowBackIcon /></IconButton>
        <Typography sx={{ margin: "5px 0 10px 10px" }}>Page {currentPage}</Typography>
        <IconButton onClick={handleNextPage} disabled={currentPage >= pagination.totalPages}><ArrowForwardIcon /></IconButton>
      </Box>

      <Dialog
        hidden={!showDeleteModal}
        onDismiss={() => setShowDeleteModal(false)}
        dialogContentProps={{ type: DialogType.normal, title: "Confirm Delete", subText: "Are you sure you want to delete this record?" }}
      >
        <DialogFooter>
          <PrimaryButton text="Yes" onClick={confirmDelete} />
          <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
        </DialogFooter>
      </Dialog>
    </div>
    </>
    )}
    </div>
  );
};

export default ActionStatus;
