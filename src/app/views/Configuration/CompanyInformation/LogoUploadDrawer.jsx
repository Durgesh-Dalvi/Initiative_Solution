import React, { useState } from 'react';
import { Box, Drawer, IconButton, Typography, Button, Tooltip } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import { styled } from "@mui/material/styles";
import { toast } from 'react-toastify';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';
import { PrimaryButton, TextField } from '@fluentui/react';

const DropZone = styled(Box)({
  border: "2px dashed #ccc",
  padding: "20px",
  textAlign: "center",
  cursor: "pointer",
  color: "#666",
  borderRadius: "4px",
  marginBottom: "20px",
  "&:hover": {
    borderColor: "#0078d4",
    backgroundColor: "#f3f2f1"
  }
});

const LogoUploadDrawer = ({ isOpen, onClose, companyInfoID, onUploadSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type (PNG, JPG, JPEG only)
      if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
        toast.error("Please upload only PNG or JPG images."); // or toast.error()
        event.target.value = ""; // clear file input
        return;
      }

      // Optional: Validate file size (e.g., max 2MB)
      // if (file.size > 2 * 1024 * 1024) {
      //   alert("File size should not exceed 2MB");
      //   return;
      // }

      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select the file.");
      return;
    }

    // if (!description.trim()) {
    //   toast.error("Please enter a description");
    //   return;
    // }

    setLoading(true);
    try {
      const userdata = JSON.parse(sessionStorage.getItem("user"));
      const employeeId = userdata?.employeeId;
      const userName = userdata?.userName || "Admin";

      const formData = new FormData();
      formData.append("formFile", selectedFile, selectedFile.name);

      const response = await AxiosInstance1.put(
        `/api/CompanyInformation/UpdCompanyInfoAttachment?companyInfoID=${companyInfoID}&originalFileName=${selectedFile.name}&systemFileName=${selectedFile.name}&attachedBy=${employeeId}&loginType=E&description=${encodeURIComponent(description)}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response && (response.status === 200 || response.status === 201)) {
        toast.success("Logo uploaded successfully");
        onUploadSuccess && onUploadSuccess();
        handleClose();
      } else {
        toast.error("Failed to upload logo");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Error uploading logo: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setDescription("");
    setLoading(false);
    onClose();
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{ sx: { width: "60vw", minWidth: "400px" } }}
    >
      <Box p={3}>
        {/* <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            Upload Logo
          </Typography>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Box> */}

        {/* Header */}
        <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
          <div className="d-flex justify-content-between align-items-center">
            <Typography variant="h6">Upload Logo</Typography>
            <IconButton onClick={onClose}>
              <Tooltip title="Close">
                <CloseIcon />
              </Tooltip>
            </IconButton>
          </div>
        </Box>

        <Box display="flex" justifyContent="end" gap={2} my={2}>
          <PrimaryButton
            variant="contained" 
            onClick={handleUpload}
            // disabled={loading || !selectedFile || !description.trim()}
            sx={{ minWidth: "100px" }}
          >
            Upload
          </PrimaryButton>
          {/* <Button 
            variant="outlined" 
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button> */}
        </Box>

        <Box mb={2}>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
            The Logo will be displayed on the Login Page. For the logo, following specifications are required:
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ fontSize: "12px" }}>
            • The image must be a PNG & JPG image file<br/>
            • Size: Width 152px & Height 82px
          </Typography>
        </Box>

        <DropZone onClick={() => document.getElementById("fileUpload").click()}>
          {!selectedFile?.name && "Drop file here or click to upload"}
          {selectedFile?.name && `File selected: ${selectedFile?.name}`}
          <input
            type="file"
            id="fileUpload"
            accept=".gif"
            style={{ display: "none" }}
            onChange={handleFileUpload}
          />
        </DropZone>

        <TextField
          label="Description"
          fullWidth
          multiline
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          // required
          margin="normal"
          placeholder="Enter logo description"
        />

      </Box>
    </Drawer>
  );
};

export default LogoUploadDrawer;
