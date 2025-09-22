import React, { useState, useEffect } from "react";
import {
  Button,
  Drawer,
  // TextField,
  MenuItem,
  Typography,
  Box,
  IconButton,
  // Table,
  // TableBody,
  // Grid,
  // TableCell,
  // TableContainer,
  // TableHead,
  // TableRow,
  Divider,
  Paper,
  FormControl,
  InputLabel,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AccessTimeIcon from "@mui/icons-material/AccessTime"; // Import AccessTimeIcon
import DeleteIcon from "@mui/icons-material/Delete"; // Import DeleteIcon
import { styled } from "@mui/material/styles";
import { Refresh } from "@mui/icons-material";
import Tooltip from "@mui/material/Tooltip";
import { Col, Modal, Row, Table } from "react-bootstrap"; // Assuming you're using React-Bootstrap
import { toast, ToastContainer } from "react-toastify";
import { PrimaryButton } from "@fluentui/react/lib/Button";
import { Dialog, DialogType, DialogFooter } from "@fluentui/react/lib/Dialog";
import { Dropdown, TextField, Stack } from "@fluentui/react";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const DropZone = styled(Box)({
  border: "2px dashed #ccc",
  padding: "20px",
  textAlign: "center",
  cursor: "pointer",
  color: "#666",
  borderRadius: "4px",
  marginBottom: "20px",
});

const DocumentsComponent = ({
  initiativeDocument,
  initiativesID,
  setRefresh,
  refresh,
  show,
  acc,
  viewPermission,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isUrlDrawerOpen, setIsUrlDrawerOpen] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  // const [description, setDescription] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [urlDescription, setUrlDescription] = useState("");
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  // const [selectedDocDetails, setSelectedDocDetails] = useState(null);
  const [documentCategories, setDocumentCategories] = useState([]);
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [docIdToDelete, setDocIdToDelete] = useState(null);
  {
    /* Added by Gauri to bind Document History on 28 Feb 2025 */
  }
  const [documentHistoryData, setDocumentHistoryData] = useState(null);

  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = viewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  console.log("DocumentsComponent111", refresh);
  const toggleDrawer = () => {
    // setIsDrawerOpen(!isDrawerOpen);

    // Added by Gauri to reset fields when drawer close
    setIsDrawerOpen((prev) => {
      if (prev) {
        setSelectedFile(null); // Reset selected file when drawer is closed
        setCategory("");
        setSubCategory("");
        setUploadDescription("");
      }
      return !prev;
    });
  };

  const toggleUrlDrawer = () => {
    // setIsUrlDrawerOpen(!isUrlDrawerOpen);

    // Added by Gauri to reset fields when drawer close
    setIsUrlDrawerOpen((prev) => {
      if (prev) {
        setUrl("");
        setCategory("");
        setSubCategory("");
        setUrlDescription("");
      }
      return !prev;
    });
    setUrl("");
    setUrlError("");
  };

  const toggleDetailDrawer = () => {
    setIsDetailDrawerOpen(!isDetailDrawerOpen);
  };

  const handleFileUpload = (event) => {
    setSelectedFile(event.target.files[0]);
    console.log("setSelectedFile", event.target.files[0]);
  };

  const validateUrl = (url) => {
    const urlPattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
    return urlPattern.test(url);
  };

  const handleAttachUrl = () => {
    if (!url || !validateUrl(url)) {
      setUrlError("Please enter a valid URL.");
      return;
    }
    alert("URL attached successfully.");
    toggleUrlDrawer();
  };

  const handleOpenInNewTab = (filePath) => {
    const newWindow = window.open(filePath, "_blank");
    if (newWindow) {
      newWindow.focus(); // Focus the new tab if it successfully opens
    } else {
      console.error("Failed to open the file in a new tab.");
    }
  };

  const uploadAttachURL = async () => {
    // Validate the URL before proceeding
    // if (!isValidUrl(url)) {
    //   console.error("Invalid URL:", url);
    //   return;
    // }

    // Construct the API URL
    if (!url) {
      toast.error("Please enter URL");
      return;
    }
    if (!validateUrl(url)) {
      toast.error("Please enter valid URL");
      return;
    }
    if (!category) {
      toast.error("Select document category");
      return;
    }

    if (!urlDescription) {
      toast.error("Enter description for document");
      return;
    }
    const apiUrl = `/api/FileUpDown/IniAttachURL?Ideaid=${initiativesID}&URL=${encodeURIComponent(
      url
    )}&CategoryID=${category}&SubCategoryID=${subCategory}&Description=${encodeURIComponent(
      urlDescription
    )}&UserID=${employeeId}&LoginType=E`;

    try {
      // Perform the fetch request
      const response = await AxiosInstance1.post(apiUrl);

      // Check if the request was successful
      if (response.status === 200) {
        const data = response?.data;

        // Check if the result indicates an error
        const resultMessage = data?.data?.[0]?.result;

        if (
          resultMessage &&
          resultMessage.toLowerCase().includes("please enter valid url")
        ) {
          toast.error(resultMessage);
          return null;
        }

        toggleUrlDrawer();
        toast.success("URL save successfully!");
        setRefresh(!refresh);
        return data; // Return the fetched data
      } else {
        toast.error("Failed to upload URL.");
        return null;
      }
    } catch (error) {
      // Handle any errors that occur during the fetch
      console.error("Error uploading URL:", error);
      // toast.error("Server error while uploading URL.");
      return null;
    }
  };
  const handleUploadDocument = async () => {
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const employeeId = userdata?.employeeId;
    const accessToken = sessionStorage.getItem("access_token");

    if (!selectedFile) {
      toast.error("Select document to upload");
      return;
    }

    // ✅ Check file size limit
    const MAX_SIZE_MB = parseInt(
      window.runtimeConfig.MAX_FILE_UPLOAD_SIZE_MB || "20",
      10
    );
    const MAX_FILE_SIZE = MAX_SIZE_MB * 1024 * 1024;
    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error(
        `File size exceeds ${MAX_SIZE_MB}MB limit. Please choose a smaller file.`
      );
      return;
    }

    // Check if category is selected
    if (!category) {
      toast.error("Select document category");
      return;
    }
    if (!uploadDescription) {
      toast.error("Enter description for document");
      return;
    }
    // if (!subCategory) {
    //   toast.error("Select document category");
    //   return;
    // }

    // Proceed with form submission if validations pass
    const formData = new FormData();
    formData.append("formFile", selectedFile, selectedFile.name);
    // Additional data can be appended to formData if needed

    try {
      const response = await AxiosInstance1.put(
        `/api/FileUpDown/IniDocUpload?IniID=${initiativesID}&EmpID=${employeeId}&categoryid=${category}&Subcategoryid=${
          // subCategory?.trim() === "" ? 0 : subCategory
          subCategory
        }&Description=${uploadDescription}`,
        formData
      );

      var res = response?.data;
      if (response.status === 200) {
        toast.success("File uploaded successfully.");
        setRefresh(!refresh);
        toggleDrawer();
      } else if (res.message === "File type not allowed") {
        toast.error(`${res.data}`);
      } else if (
        res.message ===
        "Upload failed: the file appears to contain malicious content."
      ) {
        toast.error(`${res.message}`);
      } else {
        toast.error("Failed to upload file. Please try again.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("An error occurred. Please try again.");
    }
  };

  // const handleAccessTimeClick = (doc) => {
  //   setSelectedDocDetails(doc);
  //   toggleDetailDrawer();
  // };

  // Fetch document categories and subcategories
  useEffect(() => {
    const fetchDocumentCategories = async () => {
      const accessToken = sessionStorage.getItem("access_token");
      const url = `/api/InitiativeDetail/GetDocCatgoryAndSubCategory?userID=${employeeId}&InitiativeID=${initiativesID}`;
      const response = await AxiosInstance1.get(url);

      if (response.status === 200) {
        const data = response?.data;
        setDocumentCategories(data.data.listDocumentCategory);
      } else {
        console.error("Failed to fetch document categories");
      }
    };

    fetchDocumentCategories();
  }, []);

  const handleDelete = async (docId) => {
    console.log("Deleting document with ID:", docId); // Debugging log

    if (!docId) {
      toast.error("Document ID is missing.");
      return;
    }

    // Get the access token from sessionStorage
    const accessToken = sessionStorage.getItem("access_token");

    if (!accessToken) {
      toast.error("Access token not found. Please log in again.");
      return;
    }

    // Get the user ID from sessionStorage
    const userdata = JSON.parse(sessionStorage.getItem("user"));
    const userId = userdata?.employeeId;

    if (!userId) {
      toast.error("User ID not found. Please log in again.");
      return;
    }

    // Construct the API URL with the provided docId (instead of docIdToDelete)
    const apiUrl = `/api/FileUpDown/IniDocDelete?DocumentID=${docId}`;

    try {
      const response = await AxiosInstance1.delete(apiUrl);
      if (response.status === 200) {
        toast.success(`Document Deleted Successfully!`);
        setShowDeleteModal(false);
        setRefresh(!refresh); // Refresh the list
      } else {
        console.error("Failed to delete the document:", response.statusText);
        toast.error("Failed to delete the document. Please try again.");
      }
    } catch (error) {
      toast.error(`Error deleting document with ID ${docId}: ${error.message}`);
    }
  };

  const fetchDocumentHistory = async (docId) => {
    setIsDetailDrawerOpen(true);
    try {
      const queryParams = new URLSearchParams({
        InitiativeID: initiativesID,
        DocumentID: docId,
      }).toString();

      const response = await AxiosInstance1.get(
        `/api/InitiativeDetail/GetInitiativeDocumentHistory?${queryParams}`
      );

      if (!response.status === 200) {
        throw new Error("Network response was not ok");
      }

      const data = response?.data;
      // setDocumentHistoryData(data?.data?.data?.listActionItemDocumentHistory);
      setDocumentHistoryData(
        data.data.data.data.listInitiativeDocumentHistoryEntity[0] || []
      );

      console.log("API Response Data:", data);
      // console.log("StageActionItems Edit Details:", itemDetails);
      console.log("setDocumentHistoryData:", documentHistoryData);
    } catch (error) {
      console.error("Failed to fetch Stage Action Items:", error);
    }
  };

  return (
    <div className="tab-pane" id="Ini_Documents">
      <div className="container-fluid">
        <div className="row align-items-center">
          <div className="col-12 col-sm-3">
            <Typography variant="body1"></Typography>
          </div>
          <div className="col-12 col-sm-9 text-end">
            {canAdd && (
              <Button variant="primary" onClick={toggleDrawer}>
                Upload Document
              </Button>
            )}
            {canAdd && (
              // <Button variant="text" className="btn nostylebtn closelink" onClick={toggleUrlDrawer}>
              <Button variant="text" onClick={toggleUrlDrawer}>
                Attach URL
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* <TableContainer component={Paper} style={{ marginTop: "20px" }}> */}
      <Table responsive striped bordered hover style={{ marginTop: "20px" }}>
        <thead>
          <tr>
            <th>Document Category</th>
            <th>Document Sub Category</th>
            <th>Document Name</th>
            <th>Uploaded Date</th>
            <th>Last Modified</th>
            <th>Uploaded By</th>
            <th>File Size(kb)</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {initiativeDocument?.data?.listInitiativeDocumentListEntity.length ===
          0 ? (
            <tr>
              <td colSpan={8} style={{ textAlign: "center", color: "#666" }}>
                There are no items to show in this view.
              </td>
            </tr>
          ) : (
            initiativeDocument?.data?.listInitiativeDocumentListEntity?.map(
              (doc) => (
                <tr key={doc.id}>
                  <td>{doc.category}</td>
                  <td>{doc.subCategory}</td>
                  <td
                    onClick={() => handleOpenInNewTab(doc.filePath)}
                    style={{
                      cursor: "pointer",
                      color: "#0a58ca",
                      textDecoration: "underline",
                    }}
                  >
                    <Tooltip title={doc.fileName}>
                      {doc.fileName.length > 15
                        ? `${doc.fileName.slice(0, 15)}...`
                        : doc.fileName}
                    </Tooltip>
                  </td>
                  <td>
                    {new Date(doc.uploadedDate).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </td>
                  <td>
                    {/* {new Date(doc.updatedDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric"
                })} */}
                    {doc.updatedDate
                      ? new Date(doc.updatedDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })
                      : ""}
                  </td>
                  <td>{doc.uploadedBy}</td>
                  <td>{doc.fileSize} kb</td>
                  <td>
                    <Tooltip title="History">
                      {/* <IconButton onClick={() => handleAccessTimeClick(doc)}> */}
                      <IconButton
                        onClick={() => fetchDocumentHistory(doc.documentID)}
                      >
                        <AccessTimeIcon />
                      </IconButton>
                    </Tooltip>
                    {acc[0]?.access !== 0 && canDelete && (
                      <Tooltip title="Delete">
                        {/* <IconButton onClick={() => handleDelete(doc?.id)}> */}
                        <IconButton
                          onClick={() => {
                            setDocIdToDelete(doc.documentID); // Store the ID for UI purposes
                            setShowDeleteModal(true);
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </td>
                </tr>
              )
            )
          )}
        </tbody>
      </Table>
      {/* </TableContainer> */}

      <Dialog
        hidden={!showDeleteModal}
        onDismiss={() => setShowDeleteModal(false)}
        dialogContentProps={{
          type: DialogType.normal,
          title: "Confirm Deletion",
          subText: "Are you sure you want to delete this Document?",
        }}
      >
        <DialogFooter>
          <PrimaryButton
            onClick={() => handleDelete(docIdToDelete)}
            text="Yes"
          />
          <PrimaryButton onClick={() => setShowDeleteModal(false)} text="No" />
        </DialogFooter>
      </Dialog>

      {/* Drawer for Upload Document Start here */}
      <Drawer
        anchor="right"
        open={isDrawerOpen}
        onClose={toggleDrawer}
        PaperProps={{ sx: { width: "60vw" } }}
      >
        <Box p={3}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
            sx={{
              backgroundColor: "#f5f5f5", // Light grey background
              padding: 2, // Optional: Add padding for spacing
              borderRadius: 1, // Optional: Add rounded corners
            }}
          >
            <Typography variant="h6">
              Upload Document
              {/* (<span style={{ color: "red" }}>*</span> Mandatory) */}
            </Typography>
            <IconButton onClick={toggleDrawer}>
              <Tooltip title="Close">
                <CloseIcon />
              </Tooltip>
            </IconButton>
          </Box>
          {acc[0]?.access !== 0 && (
            <>
              <Stack className="mb-3" horizontalAlign="end">
                {(canAdd || canEdit) && (
                  <Button variant="contained" onClick={handleUploadDocument}>
                    Upload
                  </Button>
                )}
                <Typography variant="small">
                  ( <span style={{ color: "#F00" }}>*</span> Mandatory)
                </Typography>
              </Stack>
            </>
          )}
          <DropZone
            onClick={() => document.getElementById("fileUpload").click()}
          >
            {!selectedFile?.name && "Drop file here or click to upload"}{" "}
            {selectedFile?.name && `File selected: ${selectedFile?.name}`}{" "}
            {/* Only show this if no file is selected */}
            <input
              type="file"
              accept=".pdf, .doc, .docx"
              id="fileUpload"
              style={{ display: "none" }}
              onChange={handleFileUpload}
            />
            {/* {selectedFile.name && (
              <Typography variant="body2" color="textSecondary" mt={2}>
                File selected: {selectedFile.name}
              </Typography>
            )} */}
          </DropZone>
          <Box mb={3}>
            <Box display="flex" gap={2} alignItems="flex-start" mb={2}>
              {/* Commented By Madhuri.K On 23-06-2025 */}

              {/* <FormControl fullWidth>
                <label
                  htmlFor="DocCategorySelect"
                  style={{
                    fontSize: "14px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    display: "block"
                  }}
                >
                  Select document category <span style={{ color: "red" }}>*</span>
                </label>
                <TextField
                  id="DocCategorySelect"
                  select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setSubCategory(""); // Reset subCategory when category changes
                  }}
                >
                  <MenuItem value="" disabled>
                    Select a category
                  </MenuItem>
                  {documentCategories.map((cat) => (
                    <MenuItem key={cat.categoryID} value={cat.categoryID}>
                      {cat.category}
                    </MenuItem>
                  ))}
                </TextField>
              </FormControl>

              <FormControl fullWidth disabled={!category}>
                <label
                  htmlFor="DocSubCategorySelect"
                  style={{
                    fontSize: "14px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    display: "block"
                  }}
                >
                  Please select document sub category
                </label>
                <TextField
                  id="DocSubCategorySelect"
                  select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                >
                  <MenuItem value="" disabled>
                    Select a subcategory
                  </MenuItem>
                  {documentCategories
                    .find((cat) => cat.categoryID === category)
                    ?.listSubCategory.map((subCat) => (
                      <MenuItem key={subCat.subCategoryID} value={subCat.subCategoryID}>
                        {subCat.subCategory}
                      </MenuItem>
                    ))}
                </TextField>
              </FormControl> */}
              {/* UI Modification Done By Madhuri.K On 23-06-2025 */}
              <Row>
                <Col md={6}>
                  <Row>
                    <Col md={12}>
                      <label
                        style={{
                          fontSize: "14px",
                          fontWeight: "500",
                          marginBottom: "8px",
                        }}
                      >
                        Select document category{" "}
                        <span style={{ color: "red" }}>*</span>
                      </label>
                    </Col>
                    <Col md={12}>
                      <Dropdown
                        placeholder="Select a category"
                        options={[
                          { key: "", text: "Select a category" }, // <-- Default option
                          ...documentCategories.map((cat) => ({
                            key: cat.categoryID,
                            text: cat.category,
                          })),
                        ]}
                        selectedKey={category}
                        onChange={(_, option) => {
                          setCategory(option.key);
                          setSubCategory("");
                        }}
                        styles={{ dropdown: { width: "100%" } }}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={12}>
                      <label
                        style={{
                          fontSize: "14px",
                          fontWeight: "500",
                          marginBottom: "8px",
                          display: "block",
                        }}
                      >
                        Select document sub category
                      </label>
                    </Col>
                    <Col md={12}>
                      <Dropdown
                        placeholder="Select a subcategory"
                        options={[
                          { key: "", text: "Select a subcategory" },
                          ...(documentCategories
                            .find((cat) => cat.categoryID === category)
                            ?.listSubCategory.map((subCat) => ({
                              key: subCat.subCategoryID,
                              text: subCat.subCategory,
                            })) || []),
                        ]}
                        disabled={!category}
                        selectedKey={subCategory}
                        onChange={(_, option) => setSubCategory(option.key)}
                        styles={{ dropdown: { width: "100%" } }}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Box>
          </Box>

          <Box mb={3}>
            {/* <Typography variant="subtitle1" gutterBottom>
              Description <span style={{ color: "red" }}>*</span>
            </Typography> */}
            <label
              htmlFor="description"
              style={{
                fontSize: "14px",
                fontWeight: "500",
                // marginBottom: "8px",
                display: "block",
              }}
            >
              Description <span style={{ color: "red" }}>*</span>
            </label>
            <TextField
              fullWidth
              placeholder="Enter Description"
              value={uploadDescription}
              onChange={(e) => setUploadDescription(e.target.value)}
              // required
              margin="normal"
              multiline
              rows={4}
              // minRows={4} // Adjust number of rows as needed
              // sx={{
              //   backgroundColor: "#f5f5f5", // Light grey background
              //   borderRadius: 1, // Optional: Add rounded corners
              //   marginTop: 0, // Remove top margin
              //   "& .MuiOutlinedInput-root": {
              //     "& fieldset": {
              //       borderColor: "#ccc" // Optional: Light border color
              //     },
              //     "&:hover fieldset": {
              //       borderColor: "#aaa" // Optional: Darker border on hover
              //     }
              //   }
              // }}
            />
          </Box>

          {/* <Button variant="contained" onClick={handleUploadDocument}>
            Upload
          </Button> */}
        </Box>
      </Drawer>
      {/* Drawer for Upload Document End here */}

      {/* Drawer for Attaching URL Start here */}
      <Drawer
        anchor="right"
        open={isUrlDrawerOpen}
        onClose={toggleUrlDrawer}
        PaperProps={{ sx: { width: "600px" } }}
      >
        <Box p={3}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
            sx={{
              backgroundColor: "#f5f5f5", // Light grey background
              padding: 2, // Optional: Add padding for spacing
              borderRadius: 1, // Optional: Add rounded corners
            }}
          >
            <Typography variant="h6">
              Attach URL
              {/* (<span style={{ color: "red" }}>*</span> Mandatory) */}
            </Typography>
            <IconButton onClick={toggleUrlDrawer}>
              <Tooltip title="Close">
                <CloseIcon />
              </Tooltip>
            </IconButton>
          </Box>

          {/* Added access by Gauri on 07 Feb 2025 start here */}
          {acc[0]?.access !== 0 && (
            <Stack horizontalAlign="end">
              {(canAdd || canEdit) && (
                <Button variant="contained" onClick={uploadAttachURL}>
                  Attach URL
                </Button>
              )}
              <Typography variant="small">
                ( <span style={{ color: "#F00" }}>*</span> Mandatory)
              </Typography>
            </Stack>
          )}
          {/* Added access by Gauri on 07 Feb 2025 end here */}
          <lable>
            URL <span style={{ color: "red" }}>*</span>
          </lable>
          <TextField
            // label="URL"
            placeholder="Enter URL"
            fullWidth
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            // required
            margin="normal"
          />
          <Box mb={3} mt={3}>
            <Box display="flex" gap={2} alignItems="flex-start" mb={2}>
              {/* Commented By Madhuri.K On 23-06-2025 */}
              {/* <FormControl fullWidth>
                <label
                  htmlFor="URLCategorySelect"
                  style={{
                    fontSize: "14px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    display: "block"
                  }}
                >
                  Select document category <span style={{ color: "red" }}>*</span>
                </label>
                <TextField
                  id="URLCategorySelect"
                  select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setSubCategory(""); // Reset subCategory when category changes
                  }}
                >
                  <MenuItem value="" disabled>
                    Select a category
                  </MenuItem>
                  {documentCategories.map((cat) => (
                    <MenuItem key={cat.categoryID} value={cat.categoryID}>
                      {cat.category}
                    </MenuItem>
                  ))}
                </TextField>
              </FormControl>

              <FormControl fullWidth disabled={!category}>
                <label
                  htmlFor="URLSubCategorySelect"
                  style={{
                    fontSize: "14px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    display: "block"
                  }}
                >
                  Please select document sub category
                </label>
                <TextField
                  id="URLSubCategorySelect"
                  select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                >
                  <MenuItem value="" disabled>
                    Select a subcategory
                  </MenuItem>
                  {documentCategories
                    .find((cat) => cat.categoryID === category)
                    ?.listSubCategory.map((subCat) => (
                      <MenuItem key={subCat.subCategoryID} value={subCat.subCategoryID}>
                        {subCat.subCategory}
                      </MenuItem>
                    ))}
                </TextField>
              </FormControl> */}
              {/* UI Changed By Madhuri.K On 23-06-2025 */}
              <Row>
                <Col md={6}>
                  <Row>
                    <Col md={12}>
                      <label
                        htmlFor="URLCategorySelect"
                        style={{
                          fontSize: "14px",
                          fontWeight: "500",
                          // marginBottom: "8px",
                          display: "block",
                        }}
                      >
                        Select document category{" "}
                        <span style={{ color: "red" }}>*</span>
                      </label>
                    </Col>
                    <Col md={12}>
                      <Dropdown
                        placeholder="Select a category"
                        options={[
                          { key: "", text: "Select a category" },
                          ...documentCategories.map((cat) => ({
                            key: cat.categoryID,
                            text: cat.category,
                          })),
                        ]}
                        selectedKey={category || ""}
                        onChange={(_, option) => {
                          setCategory(option.key);
                          setSubCategory("");
                        }}
                        styles={{ dropdown: { width: "100%" } }}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={12}>
                      <label
                        htmlFor="URLSubCategorySelect"
                        style={{
                          fontSize: "14px",
                          fontWeight: "500",
                          // marginBottom: "8px",
                          display: "block",
                        }}
                      >
                        Select document sub category
                      </label>
                    </Col>
                    <Col md={12}>
                      <Dropdown
                        placeholder="Select a subcategory"
                        options={[
                          { key: "", text: "Select a subcategory" },
                          ...(documentCategories
                            .find((cat) => cat.categoryID === category)
                            ?.listSubCategory.map((subCat) => ({
                              key: subCat.subCategoryID,
                              text: subCat.subCategory,
                            })) || []),
                        ]}
                        selectedKey={subCategory || ""}
                        onChange={(_, option) => setSubCategory(option.key)}
                        disabled={!category}
                        styles={{ dropdown: { width: "100%" } }}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Box>
          </Box>

          <Box mb={3}>
            {/* <FormControl fullWidth> */}
            {/* <Typography variant="subtitle1" gutterBottom>
              Description <span style={{ color: "red" }}>*</span>
            </Typography> */}
            <label
              htmlFor="description"
              style={{
                fontSize: "14px",
                fontWeight: "500",
                // marginBottom: "8px",
                display: "block",
              }}
            >
              Description <span style={{ color: "red" }}>*</span>
            </label>
            <TextField
              fullWidth
              placeholder="Enter Description"
              value={urlDescription}
              onChange={(e) => setUrlDescription(e.target.value)}
              // required
              margin="normal"
              multiline
              minRows={4} // Adjust number of rows as needed
              // sx={{
              //   backgroundColor: "#f5f5f5", // Light grey background
              //   borderRadius: 1, // Optional: Add rounded corners
              //   marginTop: 0, // Remove top margin
              //   "& .MuiOutlinedInput-root": {
              //     "& fieldset": {
              //       borderColor: "#ccc" // Optional: Light border color
              //     },
              //     "&:hover fieldset": {
              //       borderColor: "#aaa" // Optional: Darker border on hover
              //     }
              //   }
              // }}
            />
          </Box>

          {/* <Button variant="contained" onClick={uploadAttachURL}>
            Save
          </Button> */}
        </Box>
      </Drawer>
      {/* Drawer for Attaching URL End here */}

      {/* Drawer for Document History Start here */}
      <Drawer
        anchor="right"
        open={isDetailDrawerOpen}
        onClose={toggleDetailDrawer}
        PaperProps={{ sx: { width: "400px" } }}
      >
        <Box p={3}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="start"
            mb={3}
            sx={{
              backgroundColor: "#f5f5f5",
              padding: "8px",
              borderRadius: "4px",
            }}
          >
            <Typography variant="subtitle1">Document History</Typography>
            <IconButton onClick={toggleDetailDrawer}>
              <Tooltip title="Close">
                <CloseIcon />
              </Tooltip>
            </IconButton>
          </Box>

          {/* Modified by Gauri to bind Document History on 28 Feb 2025 */}
          {documentHistoryData && (
            <Box>
              {/* Document Details */}
              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  Document Category:
                </Typography>
                <Typography variant="body2">
                  {documentHistoryData.category}
                </Typography>
              </Box>
              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  File Name:
                </Typography>
                <Typography
                  variant="body2"
                  style={{ "word-break": "break-word" }}
                >
                  {documentHistoryData.fileName}
                </Typography>
              </Box>
              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  Upload Date:
                </Typography>
                {/* <Typography variant="body2">{documentHistoryData.uploadedDate}</Typography> */}
                <Typography variant="body2">
                  {documentHistoryData.uploadedDate
                    ? new Date(
                        documentHistoryData.uploadedDate
                      ).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })
                    : ""}
                </Typography>
              </Box>
              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  Last Modified:
                </Typography>
                {/* <Typography variant="body2">{documentHistoryData.updatedDate}</Typography> */}
                <Typography variant="body2">
                  {documentHistoryData.updatedDate
                    ? new Date(
                        documentHistoryData.updatedDate
                      ).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })
                    : ""}
                </Typography>
              </Box>
              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  Description:
                </Typography>
                <Typography variant="body2">
                  {documentHistoryData.description}
                </Typography>
              </Box>
              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  Uploaded By:
                </Typography>
                <Typography variant="body2">
                  {documentHistoryData.uploadedBy}
                </Typography>
              </Box>
              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  File Size:
                </Typography>
                <Typography variant="body2">
                  {documentHistoryData.fileSize}
                </Typography>
              </Box>

              {/* Actions */}
              <Divider sx={{ my: 3 }} />
              {/* <Box>
                <Button variant="outlined" onClick={toggleDrawer} sx={{ marginRight: 2 }}>
                  Close
                </Button>
                <Button variant="contained" onClick={() => handleDelete(documentHistoryData.id)}>
                  Delete
                </Button>
              </Box> */}
            </Box>
          )}
        </Box>
      </Drawer>
      {/* Drawer for Document History End here */}
    </div>
  );
};

export default DocumentsComponent;
