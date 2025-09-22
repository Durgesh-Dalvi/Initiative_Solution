import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ProjectStatusConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import Config_ProjectHistoryTable from "app/hooks/CRUD/Config_ProjectHistoryTable";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Gauri for Role Access on 01 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const ProjectStatus = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);

  // NEW STATE for controlling single checkbox selection
  const [selectedCheckbox, setSelectedCheckbox] = useState(null);

  // Reset / prefill checkbox state based on edit row
  useEffect(() => {
    if (selectedRow) {
      if (selectedRow.mapToReadyForClosure) setSelectedCheckbox("mapToReadyForClosure");
      else if (selectedRow.mapToProjectOnHold) setSelectedCheckbox("mapToProjectOnHold");
      else if (selectedRow.mapToProjectInitiated) setSelectedCheckbox("mapToProjectInitiated");
      else if (selectedRow.mapToReopen) setSelectedCheckbox("mapToReopen");
      else setSelectedCheckbox(null);
    } else {
      setSelectedCheckbox(null); // reset when adding new
    }
  }, [selectedRow]);

  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;

  // For Filter Section 
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Added by Gauri for Role Access on 01 Sep 2025
  const tagId = tagMappings["Project Status"];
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
      priority: row.priority,
    });
    setDrawerOpen(true);
  };

  const handleDelete = (row) => {
    setItemToDelete(row);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    try {
      const params = {
        ProjectStatusID: itemToDelete.projectStatusID,
      };
      const response = await AxiosInstance1.delete(config.api.delete, { params });
      if (response?.status === 200) {
        const resultMessage = response.data?.data?.ResultEntity?.[0]?.result;
        if (resultMessage && resultMessage.includes("cannot be deleted")) {
          toast.error(resultMessage);
          setShowDeleteModal(false);
        } else {
          toast.success("Project Status deleted successfully.");
          setShowDeleteModal(false);
          setItemToDelete(null);
          await loadProjectStatuss();
        }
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

  const loadProjectStatuss = async (page = currentPage, filters = searchFilters) => {
    try {
      const params = { PageNumber: page, ...filters };
      const res = await AxiosInstance1.get(config.api.list, { params });
      const projectStatuses = res.data?.data?.ProjectStatusEntity || [];
      const mapped = projectStatuses.map(item => ({
        projectStatus: item.projectStatus,
        projectStatusOrder: item.projectStatusOrder,
        mapToReadyForClosure: item.mapToReadyForClosure ? 'Yes' : 'No',
        mapToProjectInitiated: item.mapToProjectInitiated ? 'Yes' : 'No',
        mapToProjectOnHold: item.mapToProjectOnHold ? 'Yes' : 'No',
        mapToReopen: item.mapToReopen ? 'Yes' : 'No',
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
    if (!formData.projectStatus || formData.projectStatus.trim() === '') {
      toast.error('Project Status should not be left blank');
      return;
    }

    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";

    try {
      let response;
      if (selectedRow && selectedRow.projectStatusID) {
        const params = {
          ProjectStatusID: selectedRow.projectStatusID,
          ProjectStatus: formData.projectStatus,
          ProjectStatusOrder: formData.projectStatusOrder,
          UserName: userName,
          mapToReadyForClosure: formData.mapToReadyForClosure,
          mapToProjectInitiated: formData.mapToProjectInitiated,
          mapToProjectOnHold: formData.mapToProjectOnHold,
          mapToReopen: formData.mapToReopen,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        const params = {
          ProjectStatus: formData.projectStatus,
          ProjectStatusOrder: formData.projectStatusOrder,
          UserName: userName,
          mapToReadyForClosure: formData.mapToReadyForClosure,
          mapToProjectInitiated: formData.mapToProjectInitiated,
          mapToProjectOnHold: formData.mapToProjectOnHold,
          mapToReopen: formData.mapToReopen,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }

      if (response && (response.status === 200 || response.status === 201)) {
        const resultMessage = response.data?.data?.ResultEntity?.[0]?.result;
        if (resultMessage) {
          if (resultMessage.includes("already exists")) {
            if (resultMessage.includes("Project Status Display Order")) {
              toast.error("Project Status Display Order already exists.");
            } else if (resultMessage.includes("Project Status")) {
              toast.error("Project Status already exists.");
            } else {
              toast.error(resultMessage);
            }
          } else if (resultMessage.includes("should be in the range")) {
            toast.error(resultMessage);
          } else {
            toast.success(selectedRow ? 'Project Status Updated Successfully' : 'Project Status Saved Successfully');
            setDrawerOpen(false);
            setSelectedRow(null);
            await loadProjectStatuss();
          }
        } else {
          toast.success(selectedRow ? 'Project Status Updated Successfully' : 'Project Status Saved Successfully');
          setDrawerOpen(false);
          setSelectedRow(null);
          await loadProjectStatuss();
        }
      } else {
        toast.error('Unexpected response from server');
      }
    } catch (error) {
      console.error("Error saving data:", error);
      if (error.response) {
        toast.error(`Server Error: ${error.response.status} - ${error.response.data?.title || 'Validation error'}`);
      } else if (error.request) {
        toast.error('Network Error: No response from server');
      } else {
        toast.error(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // useEffect(() => {
  //   loadProjectStatuss();
  // }, [currentPage]);

  useEffect(() => {
    if (getViewOptions) {
      loadProjectStatuss();
    }
    // eslint-disable-next-line
  }, [currentPage, getViewOptions]);

  const isEdit = !!selectedRow;
  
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
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <div><Typography variant="h4"></Typography></div>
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
                  { name: "projectStatus", label: "Project Status", placeholder: "Enter Project Status" },
                  { name: "projectStatusOrder", label: "Project Status Display Order", placeholder: "Enter Project Status Display Order" },
                ]}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  setSearchFilters(filters);
                  // setShowSearchForm(false);
                  setCurrentPage(1);
                  loadProjectStatuss(1, filters);
                }}
                onClearFilters={() => {
                  setSearchFilters({});
                  setCurrentPage(1);
                  loadProjectStatuss(1, {});
                }}
                onClose={() => setShowSearchForm(false)}
              />
            )}

            {getViewOptions && (
              <ConfigCrudTable columns={config.tableColumns} data={data} />
            )}

            <DrawerForm
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              title={
                <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
                  <Typography variant="h6" sx={{ fontSize: 16 }}>Project Status</Typography>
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
                      projectStatus: e.target.projectStatus.value,
                      projectStatusOrder: parseInt(e.target.projectStatusOrder.value) || 0,
                      mapToReadyForClosure: selectedCheckbox === "mapToReadyForClosure",
                      mapToProjectInitiated: selectedCheckbox === "mapToProjectInitiated",
                      mapToProjectOnHold: selectedCheckbox === "mapToProjectOnHold",
                      mapToReopen: selectedCheckbox === "mapToReopen",
                      projectStatusID: selectedRow?.projectStatusID
                    };
                    handleSave(formData);
                  }}>
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      {/* Added by Gauri for Role Access on 01 Sep 2025 */}
                      {(!isEdit && canAdd) || (isEdit && canEdit) ? (
                        <PrimaryButton type="submit" disabled={loading} style={{ padding: "8px 24px" }}>
                          Save
                        </PrimaryButton>
                       ) : null}
                    </div>
                    <div className="col-sm-12 text-end form-group">
                      <label className="form-label IM_label">
                        (<span style={{ color: "red" }}>*</span> Mandatory)
                      </label>
                    </div>

                    <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                      <div style={{ flex: 1 }}>
                        <label>Project Status <span style={{ color: "red" }}>*</span></label>
                        <input
                          type="text"
                          name="projectStatus"
                          defaultValue={selectedRow?.projectStatus || ''}
                          placeholder="Enter Project Status"
                          maxLength={100}
                          style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label>Project Status Display Order <span style={{ color: "red" }}>*</span></label>
                        <input
                          name="projectStatusOrder"
                          defaultValue={selectedRow?.projectStatusOrder || 0}
                          placeholder="Enter Order"
                          maxLength={10}
                          onInput={(e) => {
                            const numericValue = e.target.value.replace(/[^0-9]/g, '');
                            e.target.value = numericValue.slice(0, 10);
                          }}
                          style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }}
                        />
                      </div>
                    </div>

                    {/* ✅ Only one checkbox can be selected */}
                    <div style={{ display: 'flex', gap: '20px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ marginBottom: '15px' }}>
                          <input
                            type="checkbox"
                            checked={selectedCheckbox === "mapToReadyForClosure"}
                            onChange={() => setSelectedCheckbox("mapToReadyForClosure")}
                            style={{ marginRight: '8px' }}
                          />
                          <label>Map To Ready For Closure</label>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                          <input
                            type="checkbox"
                            checked={selectedCheckbox === "mapToProjectOnHold"}
                            onChange={() => setSelectedCheckbox("mapToProjectOnHold")}
                            style={{ marginRight: '8px' }}
                          />
                          <label>Map To Project Onhold</label>
                        </div>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ marginBottom: '15px' }}>
                          <input
                            type="checkbox"
                            checked={selectedCheckbox === "mapToProjectInitiated"}
                            onChange={() => setSelectedCheckbox("mapToProjectInitiated")}
                            style={{ marginRight: '8px' }}
                          />
                          <label>Map To Project Initiated</label>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                          <input
                            type="checkbox"
                            checked={selectedCheckbox === "mapToReopen"}
                            onChange={() => setSelectedCheckbox("mapToReopen")}
                            style={{ marginRight: '8px' }}
                          />
                          <label>Map To Project Reopen</label>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              }
              historyContent={
                selectedRow ? (
                  <Config_ProjectHistoryTable
                    auditType='Status'
                    refId={selectedRow?.projectStatusID}
                  />
                ) : null
              }
            />

            <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
              <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
                <ArrowBackIcon />
              </IconButton>
              <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>Page {currentPage}</Typography>
              <IconButton onClick={handleNextPage} disabled={currentPage >= pagination.totalPages}>
                <ArrowForwardIcon />
              </IconButton>
            </Box>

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

          </div>
        </>
      )}
    </div>
  );
};

export default ProjectStatus;
