import React from 'react'
import { PrimaryButton, Stack, Text, TextField } from '@fluentui/react'
import { Box, Drawer, IconButton, Typography, Button } from '@mui/material'
import CloseIcon from "@mui/icons-material/Close";
import { styled } from "@mui/material/styles";
import EmojiObjectsOutlinedIcon from '@mui/icons-material/EmojiObjectsOutlined';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { useEffect } from 'react';
import { useState } from 'react';
import FluentTable from 'app/components/FluentTable';

const LogoDetails = () => {
    const [logoData, setLogoData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [description, setDescription] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);

    const columns = [
      {
        key: "srno",
        name: "Sr No",
        fieldName: "srno",
        minWidth: 30,
        isResizable: false
      },
      {
        key: "fileName",
        name: "File Name",
        fieldName: "fileName",
        minWidth: 220,
        isResizable: false
      },
      {
        key: "fileSize",
        name: "File Size (KB)",
        fieldName: "fileSize",
        minWidth: 130,
        isResizable: false
      },
      {
        key: "attachedBy",
        name: "Attached By",
        fieldName: "attachedBy",
        minWidth: 130,
        isResizable: false
      },
      {
        key: "attachedDate",
        name: "Attached Date",
        fieldName: "attachedDate",
        minWidth: 130,
        isResizable: false
      },
      {
        key: "Description",
        name: "Description",
        fieldName: "Description",
        minWidth: 320,
        isResizable: false
      }
    ];

    // Dummy data for list view
    const dummyData = [
      {
        srno: "1",
        fileName: "Logo.jpeg",
        fileSize: "30kb",
        attachedBy: "John C",
        attachedDate: "26 Jan 2023",
        Description: "Lorem ipsum dolor sit amet, consectetur...",
      },
      {
        srno: "2",
        fileName: "image_1.jpg",
        fileSize: "42kb",
        attachedBy: "John C",
        attachedDate: "26 Jan 2023",
        Description: "Lorem ipsum dolor sit amet, consectetur...",
      },
      {
        srno: "3",
        fileName: "image_2.png",
        fileSize: "12kb",
        attachedBy: "John C",
        attachedDate: "26 Jan 2023",
        Description: "Lorem ipsum dolor sit amet, consectetur...",
      },
      {
        srno: "4",
        fileName: "image_3.jpeg",
        fileSize: "15kb",
        attachedBy: "John C",
        attachedDate: "26 Jan 2023",
        Description: "Lorem ipsum dolor sit amet, consectetur...",
      },
      {
        srno: "5",
        fileName: "image_4.jpeg",
        fileSize: "30kb",
        attachedBy: "John C",
        attachedDate: "26 Jan 2023",
        Description: "Lorem ipsum dolor sit amet, consectetur...",
      },
    ];

    useEffect(() => {
        setLogoData(dummyData);
    }, []);

    const toggleDrawer = () => {
        setIsDrawerOpen(!isDrawerOpen);
    };

    const handleUploadClick = async () => {
        const userdata = JSON.parse(sessionStorage.getItem("user"));
        const employeeId = userdata?.employeeId;
        const accessToken = sessionStorage.getItem("access_token");
    
        if (!selectedFile) {
          alert("Please fill out all fields and select a file.");
          return;
        }
    
        const formData = new FormData();
        formData.append("formFile", selectedFile, selectedFile.name);
    
        try {
          const response = await fetch(
            // `${process.env.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/FileUpDown/IniDocUpload?IniID=${initiativesID}&EmpID=${employeeId}&Description=${description}`,
            `${process.env.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/FileUpDown/IniDocUpload?EmpID=${employeeId}&Description=${description}`,
            {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${accessToken}`
              },
              body: formData
            }
          );
    
          if (response.ok) {
            alert("File uploaded successfully.");
            toggleDrawer();
          } else {
            alert("Failed to upload file. Please try again.");
          }
        } catch (error) {
          console.error("Upload error:", error);
          alert("An error occurred. Please try again.");
        }
    };

    const handleFileUpload = (event) => {
        setSelectedFile(event.target.files[0]);
    };

    const DropZone = styled(Box)({
        border: "2px dashed #ccc",
        padding: "20px",
        textAlign: "center",
        cursor: "pointer",
        color: "#666",
        borderRadius: "4px",
        marginBottom: "20px"
    });

  return (
    <>
      <Stack horizontal className="graybg" style={{ justifyContent: "space-between", alignItems: "center", width: "100%", marginBottom: 10 }}>
        <Stack horizontal>
          <EmojiObjectsOutlinedIcon className="noteBG me-2" />
          <Text variant="large">Logo</Text>
        </Stack>
        <Stack>
          <PrimaryButton className="btn nostylebtn" onClick={toggleDrawer}>
            <UploadFileIcon style={{ fontSize: "16px" }} />Upload
          </PrimaryButton>
        </Stack>
      </Stack>

      <Stack style={{ marginBottom: 10 }}>
        <Text variant="small">
          The Logo will be displayed on the Login Page. For the logo, following specifications are
          required (The image must be a GIF file with Size : Width 152px & Height 82px)
        </Text>
      </Stack>
      <Stack>
        <FluentTable
            columns={columns}
            items={logoData}
            itemsPerPage={5}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
        />
      </Stack>

      {/* Drawer for document upload */}
      <Drawer
        anchor="right"
        open={isDrawerOpen}
        onClose={toggleDrawer}
        PaperProps={{ sx: { width: "60vw" } }}
      >
        <Box p={3}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">
              Upload Document 
            </Typography>
            <IconButton onClick={toggleDrawer}>
              <CloseIcon />
            </IconButton>
          </Box>
          <DropZone onClick={() => document.getElementById("fileUpload").click()}>
            Drop file here or click to upload
            <input
              type="file"
              id="fileUpload"
              style={{ display: "none" }}
              onChange={handleFileUpload}
            />
          </DropZone>
          <TextField
            label="Description"
            // fullWidth
            multiline
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            margin="normal"
          />
          <Button className='mt-3' variant="contained" onClick={handleUploadClick}>
            Upload
          </Button>
        </Box>
      </Drawer>
    </>
  );
}

export default LogoDetails