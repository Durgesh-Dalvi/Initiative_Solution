import React, { useState, useEffect } from "react";
import {
  Box,
  Tooltip,
  Typography,
  IconButton,
  Paper
} from "@mui/material";
import SearchIcon from "../../../../../assets/img/serachlist-icn.svg";
import SearchRedIcon from "../../../../../assets/img/searchlist-red-icn.svg";
import EditIcon from "@mui/icons-material/Edit";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
// Added references by Gauri
import "../../../../style_custom.css";
import SearchAdvanceForm from "./SearchAdvanceForm";
import OrganizationUnitDrawer from "./OrganizationUnitDrawer";
import { Table } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
// End of Added references by Gauri

// Added by Gauri for Role Access on 05 Sep 2025
import useGetViewOptions from "app/hooks/useGetViewOptions";
import tagMappings from "app/TagNames/tag";

const OrganizationUnit = () => {
  const [page, setPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const [OrgUnitData, setOrgUnitData] = useState([]); // State for fetched data
  const [showForm, setShowForm] = useState(false);
  const [searchFilters, setSearchFilters] = useState({});
  const [selectedOUID, setSelectedOUID] = useState(null);
  const [selectedOUData, setSelectedOUData] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [itemsPerPage] = useState(5);

  // Added by Gauri for Role Access on 05 Sep 2025
  const tagId = tagMappings["Organization Unit"];
  const { getViewOptions } = useGetViewOptions(tagId?.toString() ?? "");
  const detailsViewPermission = getViewOptions && getViewOptions[0] ? getViewOptions[0] : {};
  const { a: canAdd, e: canEdit, d: canDelete, v: canView } = detailsViewPermission;
  const hasAnyPermission = canAdd || canEdit || canDelete || canView;

  // Added by Gauri for Role Access on 05 Sep 2025
  const ManagerTabPermission = getViewOptions?.[1] || {};
  const AssDU_Permission = getViewOptions?.[2] || {};
  const MidLevelResPermission = getViewOptions?.[3] || {};

  const initialState = {
    LocationID: "",
    LocationName: "",
    OrganizationUnitCode: ""
  };
  const [formValues, setFormValues] = useState(initialState);

  const fetchOrgListData = async (pageNumber = 1) => {
    try {
      // Build query params
      const params = {
        PageNo: pageNumber,
        PageSize: itemsPerPage,
        ...searchFilters // Spread your filters here
      };
      
      const url = `/api/OrganizationMasters/GetOrganizationUnit`;
      const response = await AxiosInstance1.get(url, { params });

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const orgList = result?.data || [];
      setOrgUnitData(orgList);

      const totalCountFromAPI = result?.pagination?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchOrgListData(currentPage);
  }, [currentPage, itemsPerPage, refresh, searchFilters]);

  // Helper function to check if any filters are applied - MOVED INSIDE COMPONENT
  const hasActiveFilters = () => {
    return Object.values(searchFilters).some(value => value !== "" && value !== null && value !== undefined);
  };

  const handleShowForm = () => {
    setShowForm(!showForm);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  const handleDrawerOpen = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const rowsPerPage = 5;
  const paginatedData = OrgUnitData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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

  return (
    <div className="p-3">
      {/* Added by Gauri for Role Access on 05 Sep 2025 */}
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
            <div className="d-flex justify-content-end align-items-center gap-1 mb-2">
              {/* <div className="title_name"> Initiative Stage </div> */}

              <div className="" onClick={handleShowForm}>
                {!hasActiveFilters() ? (
                  <Tooltip title="Search">
                    <img
                      src={SearchIcon}
                      alt="Search"
                      onClick={handleShowForm}
                      style={{ cursor: 'pointer' }}
                    />
                  </Tooltip>
                ) : (
                  <Tooltip title="Applied Filter">
                    <img
                      src={SearchRedIcon}
                      alt="Active Search"
                      onClick={handleShowForm}
                      style={{ cursor: 'pointer' }}
                    />
                  </Tooltip>
                )}
              </div>
            </div>

            {showForm && (
              <SearchAdvanceForm
                onClose={handleCloseForm}
                searchFilters={searchFilters}
                onSearch={(filters) => {
                  console.log("Search triggered", filters);
                  setCurrentPage(1);
                  setSearchFilters(filters);
                }}
              />
            )}

              <p className="d-flex align-items-center mb-1" style={{ letterSpacing: "0.5px" }}>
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
                Note: List of Organization Unit where company has facilities to execute projects.
              </p>

            {/* Table */}
            <Paper elevation={1}>
              <Table hover>
                <thead>
                  <tr>
                    <th>Organization Unit</th>
                    <th>Organization Unit Code</th>
                    <th className="text-center">Actions</th>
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
                        <td> {row.organizationUnit || "N/A"} </td>
                        <td> {row.organizationUnitCode || "N/A"} </td>
                        <td className="text-center">
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              className="icon-button"
                              onClick={() => {
                                setDrawerOpen(true); 
                                setSelectedOUID(row.locationID);
                                setSelectedOUData(row);
                                setFormValues({
                                  LocationID: row.locationID,
                                  LocationName: row.organizationUnit,
                                  OrganizationUnitCode: row.organizationUnitCode
                                });
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" style={{ textAlign: "center" }}>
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

            {/* Drawer for adding/editing organization unit */}
            {drawerOpen &&
              <OrganizationUnitDrawer
                open={drawerOpen}
                onClose={handleDrawerClose}
                OU_ID={selectedOUID}
                selectedOUData={selectedOUData}
                formValues={formValues}
                setRefresh={setRefresh}
                canEdit={canEdit}  // Added by Gauri for Role Access on 05 Sep 2025
                AssDU_Permission={AssDU_Permission}    // Added by Gauri for Role Access on 05 Sep 2025
                ManagerTabPermission={ManagerTabPermission}    // Added by Gauri for Role Access on 05 Sep 2025
                MidLevelResPermission={MidLevelResPermission}    // Added by Gauri for Role Access on 05 Sep 2025
              />}
          </div>
        </>
      )}
    </div >
  );
};

export default OrganizationUnit;
