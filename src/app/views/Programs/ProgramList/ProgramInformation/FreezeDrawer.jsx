import React, { useState } from 'react';
import { Drawer, TextField, Box } from "@mui/material";
import { PrimaryButton } from "@fluentui/react/lib/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import { Label } from '@fluentui/react';
import { toast } from 'react-toastify';
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const FreezeDrawer = ({ open, onClose, programId, IsFreezed, setRefresh }) => {
  console.log("IsFreezed", IsFreezed)
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const initialState = {
    Description: ""
  }
  const [formValues, setFormValues] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormValues((prevValues) => ({
      ...prevValues,
      [id]: value,
    }));
  };

  const handleSave = async () => {
    if (!programId) {
      toast.error("Program ID is missing");
      return;
    }
    try {
      setLoading(true);
      const payload = {
        programID: programId,
        isFreezed: !IsFreezed,
        comments: formValues.Description || "",
        modifiedBy: userdata?.userName || "", 
      };

      const response = await AxiosInstance1.put(
        `/api/Program/UpdateProgramFreezeStatus`,
        payload
      );

      if (response?.status === 200) {
        toast.success("Program frozen successfully");
        setRefresh((prev) => !prev);
        onClose(); // close drawer after success
      } else {
        toast.error("Failed to freeze program");
        console.error("Freeze API failed:", response);
      }
    } catch (error) {
      toast.error("Error while freezing program");
      console.error("Freeze API error:", error);
    } finally {
      setLoading(false);
    }
  };

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "400px",
      maxWidth: "500px"
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{
        width: { xs: "100%", sm: 600 }, // Set width to 100% for extra-small screens, 600px for small screens and above
        padding: 2
      }}>
        <Box sx={{
          display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2,
          backgroundColor: "#e7edf0", padding: "0 10px"
        }}>
          <h6 className='mb-0'>Freeze</h6>
          <IconButton onClick={onClose}><CloseIcon /></IconButton>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "end" }}>
          <PrimaryButton className="" onClick={handleSave}> Save </PrimaryButton>
        </Box>
        <Box>
          <Label htmlFor="Description">Description</Label>
           <TextField
            id="Description"
            multiline
            rows={2}
            style={{ minWidth: "400px" }}
            value={formValues.Description}
            onChange={handleInputChange}
          />
        </Box>
      </Box>
    </Drawer>
  )
}

export default FreezeDrawer
