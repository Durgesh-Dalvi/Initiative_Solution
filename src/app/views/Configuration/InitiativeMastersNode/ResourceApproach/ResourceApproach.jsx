import React, { useEffect, useState } from 'react';
import ConfigCrudTable from 'app/hooks/CRUD/ConfigCrudTable';
import config from './ResourceApproachConfig';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton } from "@fluentui/react";
import { Dropdown } from "@fluentui/react";
import InitiativeMaster_History from "app/hooks/CRUD/InitiativeMaster_History";
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import { toast } from 'react-toastify';
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import { Dialog, DialogFooter, DialogType } from "@fluentui/react";
// Added by Madhuri.K for Role Access on 02 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";
const ResourceApproach = () => {
  const [currentPage, setCurrentPage] = useState(1); 
  const [activeFilter, setActiveFilter] = useState("");
  const [percentageOptions, setPercentageOptions] = useState([]);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, pageSize: 5 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [nextOrderNumber, setNextOrderNumber] = useState(0);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const userID = userdata?.employeeId;
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [approvePercentage, setApprovePercentage] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [show, setShow] = useState(true);
  // Added by Madhuri.K for Role Access on 02 Sep 2025
  const tagId = tagMappings["Resource Approach"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
  const handleToggleNote = () => {
    setShow(!show);
  }
  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  const handlePreviousPage = () => {
    const newPage = Math.max(currentPage - 1, 1);
    setCurrentPage(newPage);
    loadResourceApproachs(newPage, { ...searchFilters, topActive: activeFilter });
  };

  const handleNextPage = () => {
    const newPage = currentPage + 1;
    setCurrentPage(newPage);
    loadResourceApproachs(newPage, { ...searchFilters, topActive: activeFilter });
  };

  const handleEdit = (row) => {
    // ✅ Match approvePercentage with dropdown key
    const matchedOption = percentageOptions.find(
      opt => String(opt.key) === String(row.approvePercentage)
    );

    setSelectedRow({
      ...row,
      resourceApproachID: row.resourceApproachID,
      resourceApproach: row.resourceApproach,
      isActive: row.isActive ? 'Yes' : 'No',
    });

    setDrawerOpen(true);
  };

  const loadResourceApproachs = async (page = currentPage, filters = searchFilters) => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userName = userdata?.userName || "unknown";

      const params = { PageNumber: page, UserName: userName, ...filters };
      if (filters.isActive) params.IsActive = filters.isActive;
      if (filters.topActive) params.IsActive = filters.topActive; // top filter takes priority
      const res = await AxiosInstance1.get(config.api.list, { params });
  
      const ResourceApproachDefinitions = res.data?.data?.resourceApproachEntities || [];
      const mapped = ResourceApproachDefinitions.map(item => {
        const matchedOption = percentageOptions.find(
          opt => String(opt.key) === String(item.approvePercentage)
        );
        
        return {
          ...item,
          orderNumber: item.orderNumber,
          resourceApproach: item.resourceApproach,
          isActive: item.isActive === true ? 'Yes' : 'No',
          action: (
            <>
            <Tooltip title="Edit">
              <IconButton size="small" onClick={() => handleEdit(item)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {/* Added by Madhuri.K for Role Access on 02 Sep 2025 */}
            {canDelete && (
            <Tooltip title="Delete">
            <IconButton size="small" onClick={() => handleDelete(item)}><DeleteIcon fontSize="small" /></IconButton>
            </Tooltip>
            )}
            </>
          ),
        };
      });
      
      setData(mapped);

      const pageInfo = res.data?.paginationEntities?.[0] || {};
      setPagination({
        totalRecords: pageInfo.totalRecords || 0,
        totalPages: pageInfo.totalPages || 1,
        pageSize: pageInfo.pageSize || 5
      });

      // ✅ Fix orderNumberEntity handling (auto-increment for Add view)
      const orderNumberEntity = res.data?.orderNumberEntity?.[0]; 
      if (orderNumberEntity && orderNumberEntity.orderNumber !== undefined) {
        setNextOrderNumber(orderNumberEntity.orderNumber + 1);
      }

    } catch (error) {
      console.error("Error loading priorities", error);
      setData([]);
    }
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
  //       ResourceApproachID: itemToDelete.resourceApproachID,
  //       UserName: userName,
  //     };
      
  //     const response = await AxiosInstance1.delete(config.api.delete, { params });
      
  //     if (response && (response.status === 200 || response.status === 204)) {
  //       toast.success('Resource Approach deleted successfully.');
  //       setShowDeleteModal(false);
  //       setItemToDelete(null);
  //       await loadResourceApproachs(); // Refresh the list
  //     } else {
  //       toast.error('Failed to delete record');
  //     }
  //   } catch (error) {
  //     console.error("Error deleting record:", error);
  //     toast.error('Error deleting record');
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
        ResourceApproachID: itemToDelete.resourceApproachID,
        UserName: userName,
      };
  
      const response = await AxiosInstance1.delete(config.api.delete, { params });
  
      if (response && (response.status === 200 || response.status === 204)) {
        // ✅ Extract API message safely
        const apiResult =
          response.data?.data?.Result?.[0]?.result ||
          response.data?.Result?.[0]?.result;
  
        if (apiResult && apiResult.toLowerCase().includes("cannot be deleted")) {
          toast.error(apiResult); // show API error
          setShowDeleteModal(false);
        } else {
          toast.success("Resource Approach deleted successfully.");
          setShowDeleteModal(false);
          setItemToDelete(null);
          // ✅ Fix: Pass current filters including topActive filter when refreshing
          await loadResourceApproachs(currentPage, { ...searchFilters, topActive: activeFilter });
        }
      } else {
        toast.error("Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
  
      // Try to read error message from API response
      const errorMsg =
        error.response?.data?.data?.Result?.[0]?.result ||
        error.response?.data?.Result?.[0]?.result ||
        "Error deleting record";
  
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSave = async (formData) => {
    if (!formData.resourceApproach || formData.resourceApproach.trim() === '') {
      toast.error('Resource Approach should not be left blank');
      return;
    }
  
    setLoading(true);
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userName = userdata?.userName || "Admin";
    try {
      let response;
      if (selectedRow && selectedRow.resourceApproachID) {
        // ✅ EDIT (PUT)
        const params = {  
          resourceApproachID: selectedRow.resourceApproachID,
          ResourceApproach: formData.resourceApproach,
          IsActive: !!formData.isActive,
          UserName: userName,
        };
        response = await AxiosInstance1.put(config.api.edit, null, { params });
      } else {
        // ✅ ADD (POST)
        const params = {
          ResourceApproach: formData.resourceApproach,
          IsActive: !!formData.isActive,
          UserName: userName,
        };
        response = await AxiosInstance1.post(config.api.add, null, { params });
      }
      if (response && (response.status === 200 || response.status === 201)) {
        // Try to extract message from both possible shapes
        const apiResult =
          response.data?.data?.Result?.[0]?.result ||   // ✅ Your actual response
          response.data?.Result?.[0]?.result ||         // fallback shape
          response.data?.data?.[0]?.result;             // fallback shape
      
        if (apiResult && apiResult.includes("already exists")) {
          toast.error("Resource Approach already exists");
          // OR alert("Initiative Category already exists");  // if you want manual alert
        } else {
          toast.success(
            selectedRow
              ? "Resource Approach Updated Successfully"
              : "Resource Approach Saved Successfully"
          );
          setDrawerOpen(false);
          setSelectedRow(null);
          // ✅ Fix: Pass current filters including topActive filter when refreshing
          await loadResourceApproachs(currentPage, { ...searchFilters, topActive: activeFilter });
        }
      } else {
        toast.error("Unexpected response from server");
      }  
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error(`Server Error: ${error.response?.status || ''} - ${error.response?.data?.title || 'Validation error'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResourceApproachs(currentPage, { ...searchFilters, topActive: activeFilter });
  }, [currentPage, activeFilter, searchFilters]);
  
  useEffect(() => {
    if (getViewOptions) {
      loadResourceApproachs();
    }
    // eslint-disable-next-line
  }, [getViewOptions]);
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
      {/* Header with filter + add */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div className='row'>
            <div className='col-sm-2 mt-2'>
              <label className='form-label'>Active</label>
            </div>
            <div className='col-sm-8'>
              <Dropdown
                placeholder="Select Active"
                selectedKey={activeFilter}
                options={[
                  { key: "", text: "Select Active" },
                  { key: "true", text: "Yes" },
                  { key: "false", text: "No" }
                ]}
                styles={{ dropdown: { width: 210 } }}
                onChange={(event, option) => {
                  setActiveFilter(option.key);
                  setCurrentPage(1);
                  // 🔹 Call API with ONLY top filter, without touching searchFilters
                  loadResourceApproachs(1, { ...searchFilters, topActive: option.key });
                }}
              />
            </div>
          </div>
        </div>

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
          {canAdd && (
          <PrimaryButton onClick={() => { setSelectedRow(null); setDrawerOpen(true); }}>
            Add
          </PrimaryButton>
          )}
        </div>
      </Box>

      {/* Advanced Filter Section */}
      {showSearchForm && (
        <ConfigSearchAdvanceForm
          fields={[
            { name: "resourceApproach", label: "Resource Approach", placeholder: "Enter Resource Approach" },
            { 
              name: "isActive", 
              label: "Active", 
              type: "dropdown",
              placeholder: "Select Status",
              options: [
                { key: "true", text: "Yes" },
                { key: "false", text: "No" }
              ]
            },
           
          ]}
          searchFilters={searchFilters}
          onSearch={(filters) => {
            setSearchFilters(filters);
            setCurrentPage(1);
            loadResourceApproachs(1, filters);
          }}
          onClearFilters={() => {
            setSearchFilters({});
            setCurrentPage(1);
            // Preserve the top filter when clearing search filters
            loadResourceApproachs(1, { topActive: activeFilter });
          }}
          onClose={() => setShowSearchForm(false)}
        />
      )}

      {/* Table */}
      {getViewOptions && (
        <ConfigCrudTable columns={config.tableColumns} data={data} />
      )}

      {/* Drawer Form */}
      <DrawerForm
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
              Resource Approach Details
            </Typography>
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
                resourceApproach: e.target.resourceApproach.value,
                isActive: e.target.isActive.checked,
                resourceApproachID: selectedRow?.resourceApproachID
              };
              handleSave(formData);
            }}>
              {/* Save Button */}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                {((!selectedRow && canAdd) || (selectedRow && canEdit)) && (
                <PrimaryButton type="submit" disabled={loading} style={{ padding: "8px 24px" }}>
                  Save
                </PrimaryButton>
                )}
              </div>
              <div className="col-sm-12 text-end form-group">
                <label className="form-label IM_label">
                  (<span style={{ color: "red" }}>*</span> Mandatory)
                </label>
              </div>
              {/* Top Row */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '14px', fontWeight: '500' }}>
                    Resource Approach <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="resourceApproach"
                    defaultValue={selectedRow?.resourceApproach || ''}
                    placeholder="Enter Resource Approach"
                    maxLength={50}   // restricts max characters
                    onInput={(e) => {
                      if (e.target.value.length > 50) {
                        e.target.value = e.target.value.slice(0, 50);
                      }
                    }}
                    style={{ width: '100%', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>
                    {/* Top */}
                <div style={{ flex: 1 , marginTop: '25px'}}>
                <label style={{ color: '#333', fontSize: '14px', fontWeight: '500' }}>Active</label>
                <input type="checkbox" name="isActive" defaultChecked={selectedRow ? selectedRow.isActive === 'Yes' : true} style={{ marginLeft: '8px' }} />
                
              </div>
        
              </div>
            </form>
          </div>
        }
        historyContent={
          selectedRow ? (
            <InitiativeMaster_History
              auditType="ResourceApproach"
              refId={selectedRow?.resourceApproachID}
            />
          ) : null
        }
      />

      {/* Pagination */}
      <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
        <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
          <ArrowBackIcon />
        </IconButton>
        <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
          Page {currentPage}
        </Typography>
        <IconButton onClick={handleNextPage} disabled={currentPage >= pagination.totalPages}>
          <ArrowForwardIcon />
        </IconButton>
      </Box>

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

export default ResourceApproach;
