import React, { useState, useEffect } from 'react';
import { Dialog, DialogFooter, DialogType, PrimaryButton } from '@fluentui/react';
import { Box, Checkbox, Drawer, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import { Table } from 'react-bootstrap';
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const ProjAccessDrawer = ({ open, onClose, DU_ID, DU_EmployeeID, setRefresh }) => {
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const [page, setPage] = useState(1);
  const [ProjectAccessData, setProjectAccessData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProjIds, setSelectedProjIds] = useState([]);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  const fetchProjectAccessData = async (pageNumber = 1) => {
    try {
      const url = `/api/OrganizationMasters/GetMiddleLevelResourcesDTProjectAccess?GroupID=${DU_ID}&DTEmployeeID=${DU_EmployeeID}&PageNO=${pageNumber}&PageSize=${itemsPerPage}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const ProjAccessList = result?.data || [];
      setProjectAccessData(ProjAccessList);

      // Pre-select based on isChecked from API
      const preSelected = ProjAccessList.filter(item => item.isChecked === 1).map(item => item.projectID);
      // setSelectedProjIds(preSelected);
      setSelectedProjIds(prev => {
        const merged = [...new Set([...prev, ...preSelected])];
        return merged;
      });

      const totalCountFromAPI = result?.paginationEntities?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchProjectAccessData(currentPage);
  }, [currentPage, itemsPerPage]);

  const rowsPerPage = 5;
  const paginatedData = ProjectAccessData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prevPage) => prevPage - 1);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    if (currentPage < totalPages) {
      setCurrentPage((prevPage) => prevPage + 1);
    }
  };

  // const handleCheckboxChange = (event, resource) => {
  //   const { checked } = event.target;
  //   setSelectedProjIds((prevSelected) => {
  //     const updatedList = checked
  //       ? [...prevSelected, resource.projectID]   // Add selected resource
  //       : prevSelected.filter((id) => id !== resource.projectID); // Remove if unchecked

  //     console.log("Updated Selected Resources:", updatedList); // Debugging
  //     return updatedList;
  //   });
  // };

  const handleCheckboxChange = (event, resource) => {
    const { checked } = event.target;
    const id = resource.projectID;

    setSelectedProjIds((prevSelected) => {
      const updatedList = checked
        ? [...prevSelected, id]   // Add selected
        : prevSelected.filter((x) => x !== id); // Remove if unchecked

      console.log("Updated Selected:", updatedList);
      return updatedList;
    });
  };


  const handleSaveProjAccess = async () => {
    if (selectedProjIds.length === 0) {
      toast.error("Please select at least one project");
      return;
    }

    try {
      const projectList = selectedProjIds.join(",");
      const url = `/api/OrganizationMasters/PostProjectAccess?BusinessGroupEmployeeID=${DU_EmployeeID}&ProjectIDs=${projectList}&Flag=DT`;
      const response = await AxiosInstance1.post(url);

      if (response.status === 200) {
        toast.success("Project Access Saved Successfully!");
        fetchProjectAccessData(currentPage);
        // setRefresh((prev) => !prev);
        // onClose(); // close drawer after save
      } else {
        toast.error("Failed to save Project Access.");
      }
    } catch (error) {
      console.error("Save Project Access error:", error);
      toast.error("An error occurred while saving Project Access.");
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: "50vw", padding: 2 }}>
        {/* Header */}
        {/* <Box sx={{ backgroundColor: "#f5f5f5", padding: "10px" }}>
          <div className="d-flex justify-content-between align-items-center">
            <Typography variant="h6">Middle Level Resource - Project Access</Typography>
            <IconButton onClick={onClose}>
              <Tooltip title="Close">
                <CloseIcon />
              </Tooltip>
            </IconButton>
          </div>
        </Box> */}
        <Box sx={{ position: "relative", background: "#E7EDF0", p: 1 }}>
            <Typography variant="h6" sx={{ fontSize: 16 }}>
            Middle Level Resource - Project Access
            </Typography>
            <Tooltip title="Close">
              <IconButton
                onClick={() => onClose()}
                sx={{ position: "absolute", top: 8, right: 8 }}
              >
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        {!modalVisible && ProjectAccessData.length > 0 ? (
          <Box display="flex" justifyContent="flex-end" gap={1} mt={1}>
            {/* {canEdit && ( */}
            <PrimaryButton text="Save" onClick={handleSaveProjAccess} />
            {/* )} */}
          </Box>
        ): null}

        <p className="d-flex align-items-center my-2" style={{ letterSpacing: "0.5px" }}>
          <Tooltip title="Note">
            <FontAwesomeIcon
              icon={faLightbulb}  
              style={{
                color: "#ffd024",
                borderRadius: "50%",
                padding: "5px",
                fontSize: "20px",
              }}
            />
          </Tooltip>
          Note: Assign project access to middle level resources. If no project is assigned, then all the projects will get assigned to the middle level resources.
        </p>

        {/* Table */}
        <Paper elevation={1}>
          <Table hover style={{ marginTop: "10px" }}>
            <thead>
              <tr>
                <th>Project</th>
                <th className="text-center">Select</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <tr
                    key={row.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                    }}
                  >
                    <td>{row.projectName}</td>
                    <td className="text-center">
                      {/* <Checkbox
                        checked={
                          selectedProjIds.includes(row.projectID) || row.isChecked === 1
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedProjIds((prev) => [...prev, row.projectID]);
                          } else {
                            setSelectedProjIds((prev) => prev.filter((id) => id !== row.projectID));
                          }
                        }}
                      /> */}

                      <Checkbox
                        checked={selectedProjIds.includes(row.projectID)}
                        onChange={(event) => handleCheckboxChange(event, row)}
                      // disabled={row.isDisabled === 1}
                      />

                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="2" className="text-center">
                    There are no items to show in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Paper>

        {/* Pagination controls */}
        <Box
          sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}
        >
          <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
            <ArrowBackIcon />
          </IconButton>
          <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
            Page {currentPage}
          </Typography>
          <IconButton
            onClick={handleNextPage}
            disabled={currentPage * itemsPerPage >= totalCount}
          >
            <ArrowForwardIcon />
          </IconButton>
        </Box>
      </Box>
    </Drawer>
  );
};

export default ProjAccessDrawer