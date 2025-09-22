import React, { useState, useEffect } from 'react';
import { Drawer, Tabs, Tab, Box, Typography, IconButton } from '@mui/material';
import { PrimaryButton, Dropdown, TextField } from "@fluentui/react";
import { toast } from 'react-toastify';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import CloseIcon from '@mui/icons-material/Close';
import InitiativeMaster_History from 'app/hooks/CRUD/InitiativeMaster_History';
import { Tooltip } from "@mui/material";
const VendorContactDrawer = ({ 
  isOpen, 
  onClose, 
  editingItem, 
  vendorID, 
  onSave, 
  makerOptions,
  canAdd,   // Added by Gauri for Role Access on 13 Sep 2025
  canEdit,   // Added by Gauri for Role Access on 13 Sep 2025
}) => {
  const [activeTab, setActiveTab] = useState("details");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    maker: '',
    contactType: '',
    email: '',
    phone: '',
    mobile: '',
    fax: '',
    onlineContacts: ''
  });

  // Added by Gauri for Role Access on 13 Sep 2025
  const canShowSave = (!editingItem && canAdd) || (editingItem && canEdit); 

  // Reset form when drawer opens/closes or editingItem changes
  useEffect(() => {
    if (isOpen) {
      if (editingItem) {
        // Edit mode - show both tabs
        setActiveTab("details");
        // setFormData({
        //   maker: editingItem.contactPerson || editingItem.maker || '',
        //   contactType: editingItem.contactType || '',
        //   email: editingItem.email || '',
        //   phone: editingItem.phone || '',
        //   mobile: editingItem.mobile || '',
        //   fax: editingItem.fax || '',
        //   onlineContacts: editingItem.onlineContacts || ''
        // });
        // inside the effect that sets formData on open/edit:
        setFormData({
          maker: editingItem?.contactPerson || editingItem?.maker || '',
          contactType: editingItem?.contactTypeId ?? editingItem?.contactType ?? '',
          email: editingItem?.email || '',
          phone: editingItem?.phone || '',
          mobile: editingItem?.mobile || '',
          fax: editingItem?.fax || '',
          onlineContacts: editingItem?.onlineContacts || ''
        });

      } else {
        // Add mode - only show details tab
        setActiveTab("details");
        setFormData({
          maker: '',
          contactType: '',
          email: '',
          phone: '',
          mobile: '',
          fax: '',
          onlineContacts: ''
        });
      }
    }
  }, [isOpen, editingItem]);

  // Email validation function
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSave = async () => {
    if (!formData.maker || formData.maker.trim() === '') {
      toast.error('Contact Person should not be left blank');
      return;
    }
    // if (!formData.contactType) {
    //   toast.error('Type of Contact should not be left blank');
    //   return;
    // }
    if (!formData.email) {
      toast.error('Email should not be left blank');
      return;
    }

    // Email validation
    if (!isValidEmail(formData.email)) {
      toast.error('Please enter Valid EmailID');
      return;
    }

    setLoading(true);
    try {
      await onSave(formData, editingItem);
      onClose();
    } catch (error) {
      console.error('Error saving data:', error);
      toast.error('Failed to save data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndAdd = async () => {
    if (!formData.maker || formData.maker.trim() === '') {
      toast.error('Contact Person should not be left blank');
      return;
    }
    if (!formData.contactType) {
      toast.error('Type of Contact should not be left blank');
      return;
    }
    if (!formData.email) {
      toast.error('Email should not be left blank');
      return;
    }

    // Email validation
    if (!isValidEmail(formData.email)) {
      toast.error('Please enter Valid EmailID');
      return;
    }

    setLoading(true);
    try {
      await onSave(formData, editingItem);
      // Reset form for adding another record
      setFormData({
        maker: '',
        contactType: '',
        email: '',
        phone: '',
        mobile: '',
        fax: '',
        onlineContacts: ''
      });
      setActiveTab("details");
    } catch (error) {
      console.error('Error saving data:', error);
      toast.error('Failed to save data');
    } finally {
      setLoading(false);
    }
  };
  const [contactTypeOptions, setContactTypeOptions] = useState([
    { key: "", text: "Select Type" }
  ]);
  const loadContactTypeOptions = async () => {
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const userID = userdata?.employeeId;
  
      const res = await AxiosInstance1.get("/api/InitiativeDetail/GetDropDownDetails", {
        params: { FieldName: "typeofcontact", userID }
      });
  
      const list = res.data?.data?.listInitiativeDetailDropDownEntity || [];
      const mapped = [{ key: "", text: "Select Type" }, ...list.map(i => ({
        key: i.id,
        text: i.name
      }))];
  
      setContactTypeOptions(mapped);
    } catch (err) {
      console.error("Error loading Type of Contact options", err);
      toast.error("Failed to load 'Type of Contact' list");
      setContactTypeOptions([{ key: "", text: "Select Type" }]);
    }
  };
  useEffect(() => {
    if (isOpen) loadContactTypeOptions();
  }, [isOpen]);
  const handleCancel = () => {
    onClose();
  };

  const renderDetailsTab = () => (
    <div style={{ padding: '20px' }}>
      {/* Action Buttons and Mandatory Text - Above Form */}
      <div className='row' style={{ marginBottom: '20px' }}>

        <div className='col-sm-12 d-flex justify-content-end gap-2'>
          {/* Added by Gauri for Role Access on 13 Sep 2025 */}
          {canShowSave && (
          <PrimaryButton 
            onClick={handleSave} 
            disabled={loading}
            styles={{ root: { minWidth: '80px' } }}
          >
            Save
          </PrimaryButton>
          )}
          <PrimaryButton 
            onClick={handleCancel} 
            disabled={loading}
            styles={{ root: { minWidth: '80px' } }}
          >
            Cancel
          </PrimaryButton>
        </div>
      </div>
      <div className='row' style={{ marginBottom: '20px' }}>
        <div className='col-sm-12 text-end'>
          <span className="form-label IM_label" style={{ fontSize: '12px', color: '#666' }}>
            (<span style={{ color: "red" }}>*</span> Mandatory)
          </span>
        </div>
        </div>
      {/* First Row */}
      <div className='row' style={{ marginBottom: '15px' }}>
        <div className='col-sm-6'>
          <label className='form-label' style={{ marginBottom: '5px' }}>
            Contact Person <span style={{ color: "red" }}>*</span>
          </label>
          <TextField
            placeholder="Enter Contact Person"
            value={formData.maker}
            onChange={(e, newValue) => setFormData({ ...formData, maker: newValue })}
            styles={{ 
              root: { width: '100%', marginBottom: '10px' },
              fieldGroup: { borderRadius: '4px' }
            }}
            maxLength={50}
            onInput={(e) => {
              if (e.target.value.length > 50) {
                e.target.value = e.target.value.slice(0, 50);
              }
            }}
          />
        </div>
        <div className='col-sm-6'>
          <label className='form-label' style={{ marginBottom: '5px' }}>
            Type of Contact
          </label>
          <Dropdown
            placeholder="Select Type"
            selectedKey={formData.contactType || ""}
            options={contactTypeOptions}
            onChange={(_, option) =>
              setFormData({ ...formData, contactType: option ? option.key : "" })
            }
            styles={{ dropdown: { width: '100%' }, root: { marginBottom: '10px' } }}
          />

        </div>
      </div>
      
      {/* Second Row */}
      <div className='row' style={{ marginBottom: '15px' }}>
        <div className='col-sm-6'>
          <label className='form-label' style={{ marginBottom: '5px' }}>
            Email <span style={{ color: "red" }}>*</span>
          </label>
          <TextField
            placeholder="Enter Email"
            value={formData.email}
            onChange={(e, newValue) => setFormData({ ...formData, email: newValue })}
            styles={{ 
              root: { width: '100%', marginBottom: '10px' },
              fieldGroup: { borderRadius: '4px' }
            }}
            maxLength={50}
            onInput={(e) => {
              if (e.target.value.length > 50) {
                e.target.value = e.target.value.slice(0, 50);
              }
            }}
          />
        </div>
        <div className='col-sm-6'>
          <label className='form-label' style={{ marginBottom: '5px' }}>
            Mobile
          </label>
          <TextField                
            placeholder="Enter Mobile"
            value={formData.mobile}
            onChange={(e, newValue) => {
              // Apply numeric validation in onChange
              let numericValue = newValue.replace(/[^0-9]/g, ""); // Only digits
              numericValue = numericValue.slice(0, 15); // Limit to 15 digits                 
              // Prevent only "0" as input
              if (numericValue === "0") {
                numericValue = "";
              }
              setFormData({ ...formData, mobile: numericValue });
            }}
            styles={{ 
              root: { width: '100%', marginBottom: '10px' },
              fieldGroup: { borderRadius: '4px' }
            }}
            maxLength={15}
          />
        </div>
      </div>
      
      {/* Third Row */}
      <div className='row' style={{ marginBottom: '15px' }}>
        <div className='col-sm-6'>
          <label className='form-label' style={{ marginBottom: '5px' }}>
            Phone
          </label>
          <TextField
            placeholder="Enter Phone"
            value={formData.phone}
            onChange={(e, newValue) => {
              // Apply numeric validation in onChange
              let numericValue = newValue.replace(/[^0-9]/g, ""); // Only digits
              numericValue = numericValue.slice(0, 15); // Limit to 15 digits
          
              // Prevent only "0" as input
              if (numericValue === "0") {
                numericValue = "";
              }
              setFormData({ ...formData, phone: numericValue });
            }}
            styles={{ 
              root: { width: '100%', marginBottom: '10px' },
              fieldGroup: { borderRadius: '4px' }
            }}
            maxLength={15}
          />
        </div>
        <div className='col-sm-6'>
          <label className='form-label' style={{ marginBottom: '5px' }}>
            Fax
          </label>
          <TextField
            placeholder="Enter Fax"
            value={formData.fax}
            onChange={(e, newValue) => {
              // Apply numeric validation in onChange
              let numericValue = newValue.replace(/[^0-9]/g, ""); // Only digits
              numericValue = numericValue.slice(0, 15); // Limit to 15 digits
          
              // Prevent only "0" as input
              if (numericValue === "0") {
                numericValue = "";
              }
              setFormData({ ...formData, fax: numericValue });
            }}
            styles={{ 
              root: { width: '100%', marginBottom: '10px' },
              fieldGroup: { borderRadius: '4px' }
            }}
            maxLength={15}
          />
        </div>
      </div>
      
      {/* Fourth Row - Online Contacts spans full width */}
      <div className='row' style={{ marginBottom: '15px' }}>
        <div className='col-sm-6'>
          <label className='form-label' style={{ marginBottom: '5px' }}>
            Online Contacts
          </label>
          <TextField
            placeholder="Enter Online Contacts"
            value={formData.onlineContacts}
            onChange={(e, newValue) => {
              // Apply numeric validation in onChange
              let numericValue = newValue.replace(/[^0-9]/g, ""); // Only digits
              numericValue = numericValue.slice(0, 15); // Limit to 15 digits
          
              // Prevent only "0" as input
              if (numericValue === "0") {
                numericValue = "";
              }
              setFormData({ ...formData, onlineContacts: numericValue });
            }}
            styles={{ 
              root: { width: '100%', marginBottom: '10px' },
              fieldGroup: { borderRadius: '4px' }
            }}
            maxLength={15}
          />
        </div>
      </div>
    </div>
  );

  const renderHistoryTab = () => (
    <div style={{ padding: '20px' }}>
      <InitiativeMaster_History
        auditType="VendorContact"
        refId={editingItem?.vendorContactID || vendorID}
        pageSize={5}
      />
    </div>
  );

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: '50%',
          minWidth: '800px'
        }
      }}
    >
      {/* Header */}
        {/* <Typography variant="h6" sx={{ fontWeight: 600, color: '#333' }}>
          Vendor Details
        </Typography> */}
           <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: "relative", background: "#E7EDF0", p: 1 }}>
             <Typography variant="h6" sx={{ fontSize: 16 }}>
             Vendor Contact Details
             </Typography>
             <Tooltip title="Close">
               <IconButton
                 onClick={onClose}
                 sx={{ position: "absolute", top: 8, right: 8 }}
               >
                 <CloseIcon />
               </IconButton>
             </Tooltip>
           </Box>
        {/* <IconButton onClick={onClose} sx={{ color: '#666' }}>
          <CloseIcon />
        </IconButton> */}


      {/* Tabs */}
      <Box sx={{ backgroundColor: 'white' }}>
        <Tabs
          value={activeTab}
          onChange={(event, newValue) => setActiveTab(newValue)}
          aria-label="vendor tabs">
          <Tab label="Details" value="details" sx={{ textTransform: 'none' }} />
          {editingItem && <Tab label="History" value="history" sx={{ textTransform: 'none' }} />}
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {activeTab === "details" && renderDetailsTab()}
        {activeTab === "history" && renderHistoryTab()}
      </Box>

    </Drawer>
  );
};

export default VendorContactDrawer;
