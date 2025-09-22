import React, { useEffect, useState } from 'react';
import InitiativeAccessTable from './InitiativeAccessTable';
import config from './InitiativeAccessConfig'; // uses the file above
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import EditIcon from '@mui/icons-material/Edit';
import DrawerForm from 'app/hooks/CRUD/DrawerForm';
import { PrimaryButton, Dropdown } from '@fluentui/react';
import { toast } from 'react-toastify';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import InfoIcon from '@mui/icons-material/Info';
import ConfigSearchAdvanceForm from "app/hooks/CRUD/ConfigSearchAdvanceForm";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import CloseIcon from "@mui/icons-material/Close";
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import InitiativeMaster_History from "app/hooks/CRUD/InitiativeMaster_History";
// Added by Madhuri.K for Role Access on 03 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const toBool = (v) => v === true || v === 'true' || v === 1;

// Custom form component with info icons for InitiativeAccess only
const CustomInitiativeAccessForm = ({ 
  roleOptions, 
  initialValues, 
  onSubmit, 
  loading,
  canAdd,
  canEdit,
  selectedRow
}) => {
  const [form, setForm] = useState(initialValues);

  useEffect(() => {
    setForm(initialValues);
  }, [initialValues]);

  const mergedRoleOptions = React.useMemo(() => {
    const base = Array.isArray(roleOptions) ? roleOptions : [];
    const hasSelected = form?.roleID && selectedRow?.roleDescription;
    const present = hasSelected && base.some(o => o.key === form.roleID);
    return hasSelected && !present
      ? [{ key: form.roleID, text: selectedRow.roleDescription }, ...base]
      : base;
  }, [roleOptions, form?.roleID, selectedRow?.roleDescription]);

  const handleChange = (name, value) => {
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  const fields = [
    { 
      style:{
        textAlign: "left",
      },
      name: 'roleID', 
      label: (<span>
      Role <span style={{ color: "red" }}>*</span>
    </span> ),
      type: 'dropdown', 
      placeholder: 'Select Role', 
      options: roleOptions ,
      disabled: !!initialValues?.roleID,
    },

    { 
      name: 'isDemandStageApprover', 
      label: 'Initiative Approver', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role can be selected as stake holder for Initiative stage selection in Nature of Initiative.'
    },
    { 
      name: 'allowConvertDemand', 
      label: 'Allow To Convert Initiative', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role can convert initiatives ready for conversion to project/ module/ milestone/ deliverable.'
    },
    { 
      name: 'isInitiativeAccessible', 
      label: 'Initiative Accessible', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role can see the Initiative in there watch list.'
    },
    { 
      name: 'pmo', 
      label: 'PMO', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role are allowed to approve Project Health Status'
    },
    { 
      name: 'isChecklistMaker', 
      label: 'Is Checklist Maker', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role can fill Prioritization Checklist.'
    },
    { 
      name: 'isSubmitAccessible', 
      label: 'A Warehouse Submit Accessible', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role can Submit Initiative from warehouse.'
    },
    { 
      name: 'isAllowedToFreezeProgram', 
      label: 'Allowed To Freeze/Unfreeze Program', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role can Freeze/UnFreeze Program.'
    },
    { 
      name: 'isDeptRatingAccessible', 
      label: 'Is Department Rating Accessible', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role can able to see Department Rating link on Man-Com Prioritization screen.'
    },
    { 
      name: 'isManComPriorityAccessible', 
      label: 'Is Man-Com Priority Accessible', 
      type: 'checkbox',
      tooltip: 'When checked, Resources of this role can able to see checkbox for Man-Com Priority on Man-Com Prioritization screen.'
    },
    { 
      name: 'manageWorkflow', 
      label: 'Manage Workflow', 
      type: 'checkbox',
        tooltip: 'When checked, Resources of this role can Configure the stages, can set additional Approvers, Change Nature of Initiative and can Force push the initiative into Next stage.'
      },
  ];

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: "flex", justifyContent: "space-between"}}>
      <div style={{ display: "flex", alignItems: "center"}}>
        <Tooltip title="Note">
      <EmojiObjectsOutlinedIcon
        sx={{ fontSize: 22, color: 'orange', cursor: 'pointer' }}
       />
       </Tooltip>
       <span style={{ fontSize: 12, color: '#106ebe', cursor: 'pointer' }}>
        Initiative Accessible will not be applicable for low level Roles.
       </span>
      </div>
       <div>
       <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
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
      </div>
      </div>
             <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
         {/* Role field - limited width */}
         <div style={{ width: "300px", textAlign: "left" }}>
           <label style={{ display: "block", marginBottom: 4 }}>
             {fields[0].label}
             {fields[0].required && <span style={{ color: "red" }}> *</span>}
           </label>
           <Dropdown
             placeholder={fields[0].placeholder}
             options={mergedRoleOptions}
             selectedKey={form[fields[0].name] || undefined}
             onChange={(e, option) => handleChange(fields[0].name, option?.key)}
             styles={{ dropdown: { width: "100%" } }}
             disabled={!!initialValues?.roleID} 
           />
         </div>

         {/* Initiative Approver and Allow To Convert Initiative in same row */}
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
           {/* Initiative Approver field */}
           <div style={{ flex: "1 0 calc(50% - 12px)", maxWidth: "calc(50% - 12px)", textAlign: "right" }}>
             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
               <label style={{ margin: 0, flex: 1 }}>
                 {fields[1].label}
                 {fields[1].required && <span style={{ color: "red" }}> *</span>}
               </label>
               <input
                 type="checkbox"
                 checked={form[fields[1].name] || false}
                 onChange={(e) => handleChange(fields[1].name, e.target.checked)}
                 disabled={!!initialValues?.isDemandStageApproverDisabled}
                 style={{ marginRight: 8 }}
               />
               {fields[1].tooltip && (
                 <Tooltip title={fields[1].tooltip} placement="top" arrow>
                   <IconButton size="small" sx={{ color: "#1976d2", p: "2px" }}>
                     <InfoIcon fontSize="small" />
                   </IconButton>
                 </Tooltip>
               )}
             </div>
           </div>

           {/* Allow To Convert Initiative field */}
           <div style={{ flex: "1 0 calc(50% - 12px)", maxWidth: "calc(50% - 12px)", textAlign: "right" }}>
             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
               <label style={{ margin: 0, flex: 1 }}>
                 {fields[2].label}
                 {fields[2].required && <span style={{ color: "red" }}> *</span>}
               </label>
               <input
                 type="checkbox"
                 checked={form[fields[2].name] || false}
                 onChange={(e) => handleChange(fields[2].name, e.target.checked)}
                 disabled={fields[2].disabled}
                 style={{ marginRight: 8 }}
               />
               {fields[2].tooltip && (
                 <Tooltip title={fields[2].tooltip} placement="top" arrow>
                   <IconButton size="small" sx={{ color: "#1976d2", p: "2px" }}>
                     <InfoIcon fontSize="small" />
                   </IconButton>
                 </Tooltip>
               )}
             </div>
           </div>
         </div>

         {/* Rest of the fields in two columns */}
         <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
           {fields.slice(3).map((field) => (
          <div
            key={field.name}
            style={{
              flex: "1 0 calc(50% - 12px)",
              maxWidth: "calc(50% - 12px)",
              boxSizing: "border-box",
                textAlign: "right",
            }}
          >
            {field.type === "dropdown" ? (
              <>
                <label style={{ display: "block", marginBottom: 4 }}>
                  {field.label}
                  {field.required && <span style={{ color: "red" }}> *</span>}
                </label>
                <Dropdown
                  placeholder={field.placeholder}
                  options={field.options || []}
                  selectedKey={form[field.name] || null}
                  onChange={(e, option) => handleChange(field.name, option.key)}
                  styles={{ dropdown: { width: "100%" } }}
                />
              </>
            ) : field.type === "checkbox" ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ margin: 0, flex: 1 }}>
                  {field.label}
                  {field.required && <span style={{ color: "red" }}> *</span>}
                </label>
                <input
                  type="checkbox"
                  checked={form[field.name] || false}
                  onChange={(e) => handleChange(field.name, e.target.checked)}
                  disabled={field.name === 'isChecklistMaker' ? !!initialValues?.isChecklistMakerDisabled : false}
                  style={{ marginRight: 8 }}
                />
                {field.tooltip && (
                  <Tooltip title={field.tooltip} placement="top" arrow>
                    <IconButton size="small" sx={{ color: "#1976d2", p: "2px" }}>
                      <InfoIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </div>
            ) : (
              <input
                type={field.type || "text"}
                value={form[field.name] || ""}
                onChange={(e) => handleChange(field.name, e.target.value)}
                placeholder={field.placeholder}
                required={field.required}
                style={{ width: "100%" }}
              />
            )}
          </div>
        ))}
        </div>
      </div>
      
      
    </form>
  );
};

const InitiativeAccess = () => {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ totalPages: 1, pageSize: 5 });
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [roleOptions, setRoleOptions] = useState([]);
  const [searchRoleOptions, setSearchRoleOptions] = useState([]);
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const tagId = tagMappings["Initiative Relation Type Master"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;
 
  const userdata = JSON.parse(sessionStorage.getItem('user')) || {};
  const userName = userdata?.userName || 'Admin';
  const userID = userdata?.employeeId;

  const hasActiveFilters = () => {
    return Object.keys(searchFilters).some(key => {
      const value = searchFilters[key];
      return value !== null && value !== undefined && value !== '';
    });
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
      loadList(currentPage - 1);
    }
  };
  
  const handleNextPage = () => {
    if (currentPage < pagination.totalPages) {
      setCurrentPage(prev => prev + 1);
      loadList(currentPage + 1);
    }
  };

  const loadRoles = async () => {
    const res = await AxiosInstance1.get(config.api.roles, {
      params: { userID, FieldName: 'access_roleids' },
    });
    const list = res?.data?.data?.listInitiativeDetailDropDownEntity || [];
  
    const mapped = list.map(x => ({ key: x.id, text: x.name }));
  
    // prepend "Select Role" option
    setRoleOptions([{ key: "", text: "Select Role" }, ...mapped]);
  };

  const loadSearchRoles = async () => {
    const res = await AxiosInstance1.get(config.api.roles, {
      params: { userID, FieldName: 'INI_AccRole' },
    });
    const list = res?.data?.data?.listInitiativeDetailDropDownEntity || [];
  
    const mapped = list.map(x => ({ key: x.id, text: x.name }));
  
    // prepend "Select Role" option
    setSearchRoleOptions([{ key: "", text: "Select Role" }, ...mapped]);
  };

  const loadList = async (page = currentPage, filters = searchFilters) => {
    const params = { PageNumber: page, UserName: userName, ...filters };
    const res = await AxiosInstance1.get(config.api.list, { params });

    const items = res?.data?.data || [];

    const mapped = items.map(item => ({
      ...item,
      roleID: item.roleID || item.roleId || item.role_id,
    
      // convert booleans for consistency
      isDemandStageApprover: toBool(item.isDemandStageApprover),
      allowConvertDemand: toBool(item.allowConvertDemand),
      isInitiativeAccessible: toBool(item.isInitiativeAccessible),
      pmo: toBool(item.pmo),
      isChecklistMaker: toBool(item.isChecklistMaker),
      isSubmitAccessible: toBool(item.isSubmitAccessible),
      isAllowedToFreezeProgram: toBool(item.isAllowedToFreezeProgram),
      isDeptRatingAccessible: toBool(item.isDeptRatingAccessible),
      isManComPriorityAccessible: toBool(item.isManComPriorityAccessible),
      manageWorkflow: toBool(item.manageWorkflow),
      
      // Add disabled states
      isDemandStageApproverDisabled: toBool(item.isDemandStageApproverDisabled),
      isChecklistMakerDisabled: toBool(item.isChecklistMakerDisabled),

      action: (
        <Tooltip title="Edit">
          <IconButton size="small" onClick={() => onEdit(item)}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    }));

    setData(mapped);

    const pageInfo = res?.data?.paginationEntities?.[0] || {};
    setPagination({
      totalPages: pageInfo.totalPages || 1,
      pageSize: pageInfo.pageSize || 5,
    });
  };

  const onEdit = (row) => {
    console.log("Edit row data:", row); // Debug log to see the actual field names
    const roleID = row.roleID || row.roleId || row.role_id;
    console.log("Extracted roleID:", roleID); // Debug log for roleID
    
    setSelectedRow({
      ...row,
      roleID: roleID, // Use lowercase roleID to match form field
      roleAttributeID: row.roleAttributeID || row.roleAttributeId || row.role_attribute_id, // Keep original ID for API calls
      // Convert boolean values for form checkboxes
      isDemandStageApprover: toBool(row.isDemandStageApprover),
      allowConvertDemand: toBool(row.allowConvertDemand),
      isInitiativeAccessible: toBool(row.isInitiativeAccessible),
      pmo: toBool(row.pmo),
      isChecklistMaker: toBool(row.isChecklistMaker),
      isSubmitAccessible: toBool(row.isSubmitAccessible),
      isAllowedToFreezeProgram: toBool(row.isAllowedToFreezeProgram),
      isDeptRatingAccessible: toBool(row.isDeptRatingAccessible),
      isManComPriorityAccessible: toBool(row.isManComPriorityAccessible),
      manageWorkflow: toBool(row.manageWorkflow),
      // Add disabled states
      isDemandStageApproverDisabled: toBool(row.isDemandStageApproverDisabled),
      isChecklistMakerDisabled: toBool(row.isChecklistMakerDisabled),
    });
    setDrawerOpen(true);
  };

  const onSave = async (form) => {
    try {
      if (!form.roleID) {
        toast.error("Role should not be left blank");
        setLoading(false);
        return;
      }
      setLoading(true);

      // Build payload. Keep property names as in the list API:
      const payload = {
        roleID: form.roleID, // Use lowercase to match form field
        isDemandStageApprover: !!form.isDemandStageApprover,
        allowConvertDemand: !!form.allowConvertDemand,
        isInitiativeAccessible: !!form.isInitiativeAccessible,
        pmo: !!form.pmo,
        isChecklistMaker: !!form.isChecklistMaker,
        isSubmitAccessible: !!form.isSubmitAccessible,
        isAllowedToFreezeProgram: !!form.isAllowedToFreezeProgram,
        isDeptRatingAccessible: !!form.isDeptRatingAccessible,
        isManComPriorityAccessible: !!form.isManComPriorityAccessible,
        manageWorkflow: !!form.manageWorkflow,
        userName,
      };

      // Include roleAttributeID when editing if your API needs it
      if (selectedRow?.roleAttributeID) {
        payload.roleAttributeID = selectedRow.roleAttributeID;
      }

      const req = selectedRow?.roleAttributeID
        ? AxiosInstance1.put(config.api.edit, null, { params: payload })
        : AxiosInstance1.post(config.api.add, null, { params: payload });

      const res = await req;

      if (res?.status === 200 || res?.status === 201) {
        toast.success(selectedRow ? 'Updated successfully' : 'Saved successfully');
        setDrawerOpen(false);
        setSelectedRow(null);
        await loadList();
      } else {
        toast.error('Unexpected server response');
      }
    } catch (e) {
      console.error(e);
      toast.error('Save failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
    loadSearchRoles();
    loadList();
  }, [currentPage]);
  useEffect(() => {
    if (getViewOptions) {
      loadList();
    }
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
      <Box display="flex" justifyContent="space-between" mb={2}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
           {/* <div><Typography variant="h4">{config.title}</Typography></div> */}
          <div style={{ display: "flex", alignItems: "center" }}>
            <Tooltip title="Note">
              <EmojiObjectsOutlinedIcon
                sx={{ fontSize: 22, color: 'orange', cursor: 'pointer' }}
              />
            </Tooltip>
            <span style={{ fontSize: 12, color: '#106ebe', cursor: 'pointer' }}>
              Initiative Accessible will not be applicable for low level Roles.
            </span>
          </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Search & Add */}
          <div style={{ display: "flex", gap: "4px" }}>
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
        </div>
      </Box>

      {/* Advanced Filter Section */}
      {showSearchForm && (
        <ConfigSearchAdvanceForm
          fields={[
            { name: "roleID", label: "Role", placeholder: "Select Role", type: "dropdown", options: searchRoleOptions },
            
            { name: "isDemandStageApprover", label: "Initiative Approver", type: "dropdown",  placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "allowConvertDemand", label: "Allow To Convert Initiative", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "isInitiativeAccessible", label: "Initiative Accessible", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "pmo", label: "PMO", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "isChecklistMaker", label: "Is Checklist Maker", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "isSubmitAccessible", label: "Warehouse Submit Accessible", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "isAllowedToFreezeProgram", label: "Allowed To Freeze/Unfreeze Program", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "isDeptRatingAccessible", label: "Is Department Rating Accessible", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "isManComPriorityAccessible", label: "Is Man-Com Priority Accessible", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
            { name: "manageWorkflow", label: "Manage Workflow", type: "dropdown", placeholder: "Select Status", options: [
              { key: "true", text: "Yes" },
              { key: "false", text: "No" }
            ]},
          ]}
          searchFilters={searchFilters}
          onSearch={(filters) => {
            setSearchFilters(filters);
            setCurrentPage(1);
            loadList(1, filters);
          }}
          onClearFilters={() => {
            setSearchFilters({});
            setCurrentPage(1);
            loadList(1, {});
          }}
          onClose={() => setShowSearchForm(false)}
        />
      )}

             <InitiativeAccessTable columns={config.tableColumns} data={data} />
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

             <DrawerForm
         open={drawerOpen}
         onClose={() => setDrawerOpen(false)}
        //  title="Initiative Access"
        title={
          <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
            Initiative Access Details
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
           <CustomInitiativeAccessForm
             roleOptions={roleOptions}
             initialValues={{
               roleID: selectedRow?.roleID || selectedRow?.roleId || selectedRow?.role_id || undefined,
               isDemandStageApprover: !!selectedRow?.isDemandStageApprover,
               allowConvertDemand: !!selectedRow?.allowConvertDemand,
               isInitiativeAccessible: !!selectedRow?.isInitiativeAccessible,
               pmo: !!selectedRow?.pmo,
               isChecklistMaker: !!selectedRow?.isChecklistMaker,
               isSubmitAccessible: !!selectedRow?.isSubmitAccessible,
               isAllowedToFreezeProgram: !!selectedRow?.isAllowedToFreezeProgram,
               isDeptRatingAccessible: !!selectedRow?.isDeptRatingAccessible,
               isManComPriorityAccessible: !!selectedRow?.isManComPriorityAccessible,
               manageWorkflow: !!selectedRow?.manageWorkflow,
               isDemandStageApproverDisabled: !!selectedRow?.isDemandStageApproverDisabled,
               isChecklistMakerDisabled: !!selectedRow?.isChecklistMakerDisabled,
             }}
             onSubmit={onSave}
             loading={loading}
             canAdd={canAdd}
             canEdit={canEdit}
             selectedRow={selectedRow}
           />
         }
         historyContent={
           selectedRow ? (
             <InitiativeMaster_History
               auditType="InitiativeAccess"
               refId={selectedRow?.roleAttributeID}
             />
           ) : null
         }
       />
    </div>
    </>
    )}
    </div>
  );
};

export default InitiativeAccess;
