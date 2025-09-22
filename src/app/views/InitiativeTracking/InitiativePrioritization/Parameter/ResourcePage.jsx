import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, IconButton, Stack } from "@mui/material";
import TableSkeleton from "app/views/InitiativeTracking/InitiativeProgress/TableSkeleton";
import { Table } from "react-bootstrap";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { DefaultButton, Dropdown, Label } from "@fluentui/react";
import AxiosInstance from "app/hooks/AxiosInstance/AxiosInstance";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const ResourcePage = () => {
  const [loading, setLoading] = useState(true);
  const [natureOfDemandOptions, setNatureOfDemandOptions] = useState([]);
  const [selectedNatureOfDemandId, setSelectedNatureOfDemandId] = useState(null);
  const [dropdownLoading, setDropdownLoading] = useState(true);
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);
  const [selectedIdeaId, setSelectedIdeaId] = useState(null);
  const [data, setData] = useState({ natureOfDemand: '', resources: [] });
  const [pagination, setPagination] = useState({
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 5,
  });
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata.employeeId;
  const tableRef = useRef(null);
  const [columnWidths, setColumnWidths] = useState([]);

  // Fetch resources data from API
  const fetchData = async (pageNumber = 1, resetData = false, natureOfDemandId = null) => {
    setLoading(true);
    try {
      const demandId = natureOfDemandId || selectedNatureOfDemandId;
      if (!demandId) {
        setData({ natureOfDemand: '', resources: [] });
        setPagination({
          totalRecords: 0,
          totalPages: 0,
          currentPage: 1,
          pageSize: 5,
        });
        return;
      }

      const url = `/api/InitiativePrioritization/GetAllResources?intNatureofDemandID=${demandId}&pageNumber=${pageNumber}&pageSize=2`;
      const response = await AxiosInstance1.get(url);
      
      const responseData = response.data.data;
      console.log("API Response Data:", responseData);
      
      const paginationData = responseData.paginationEntity[0];
      const paramViewRes = responseData.paramViewRes[0];
      const resources = paramViewRes.parameterViewResourceEntities;

      setData({
        natureOfDemand: paramViewRes.natureOfDemand,
        resources: resources || []
      });

      // Set pagination data correctly
      setPagination({
        totalRecords: paginationData.totalRecords,
        totalPages: paginationData.totalPages,
        currentPage: paginationData.currentPage,
        pageSize: paginationData.pageSize,
      });

      console.log("Pagination Data:", paginationData);
      console.log("Resources Data:", resources);

    } catch (error) {
      console.error("Error fetching resources:", error.message);
      setData({ natureOfDemand: '', resources: [] });
      setPagination({
        totalRecords: 0,
        totalPages: 0,
        currentPage: 1,
        pageSize: 5,
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch dropdown options
  const fetchDropdownOptions = async () => {
    setDropdownLoading(true);
    try {
      const url = `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=noi`;
      const response = await AxiosInstance1.get(url);
      const data = response.data.data.listInitiativeDetailDropDownEntity;

      const options = data.map((item) => ({
        key: item.id,
        text: item.name,
      }));

      setNatureOfDemandOptions(options);

      // Auto-select first option if available
      if (options.length > 0) {
        const firstOptionId = options[0].key;
        setSelectedNatureOfDemandId(firstOptionId);
        // Load initial data with first option
        await fetchData(1, true, firstOptionId);
        setInitialDataLoaded(true);
      }

      console.log("Dropdown Options:", options);
    } catch (error) {
      console.error("Dropdown fetch error:", error.message);
      setNatureOfDemandOptions([]);
    } finally {
      setDropdownLoading(false);
    }
  };

  useEffect(() => {
    fetchDropdownOptions();
  }, []);

  // Measure column widths on initial render
  useEffect(() => {
    if (tableRef.current && !loading) {
      const widths = Array.from(tableRef.current.querySelectorAll("th")).map(
        (th) => th.offsetWidth || 100
      );
      setColumnWidths(widths);
    }
  }, [loading]);

  const handleDropdownChange = (event, option) => {
    if (option) {
      console.log("Dropdown changed to:", option.key, option.text);
      setSelectedNatureOfDemandId(option.key);
    }
  };

  const handleShowClick = async () => {
    console.log("Show button clicked with ID:", selectedNatureOfDemandId);
    if (selectedNatureOfDemandId !== null && selectedNatureOfDemandId !== undefined) {
      setSelectedIdeaId(null);
      await fetchData(1, true, selectedNatureOfDemandId);
    }
  };

  const handlePageChange = async (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages && !loading) {
      console.log("Changing to page:", newPage);
      await fetchData(newPage, false, selectedNatureOfDemandId);
    }
  };

  const handlePreviousPage = async () => {
    if (pagination.currentPage > 1) {
      await handlePageChange(pagination.currentPage - 1);
    }
  };

  const handleNextPage = async () => {
    if (pagination.currentPage < pagination.totalPages) {
      await handlePageChange(pagination.currentPage + 1);
    }
  };

  return (
    <>
      <Stack
        tokens={{ root: { childrenGap: 20 } }}
        horizontal
        wrap
        justifyContent="flex-end"
        flexDirection="row"
        marginBottom={1}
      >
        <Stack horizontal grow flexDirection="row">
          <Label htmlFor="noi">Nature of Initiative</Label>
          <Dropdown
            id="noi"
            placeholder={
              dropdownLoading ? "Loading..." : "Select Nature of Initiative"
            }
            options={natureOfDemandOptions}
            selectedKey={selectedNatureOfDemandId}
            onChange={handleDropdownChange}
            disabled={dropdownLoading}
            styles={{
              root: {
                flexGrow: 1,
                // minWidth: "200px",
                maxWidth: "200px",
                margin: "0 1em 0 0.25em",
              },
            }}
          />
        </Stack>
        <Stack horizontal horizontalAlign="end" tokens={{ childrenGap: 10 }}>
          <DefaultButton
            text="Show"
            primary
            onClick={handleShowClick}
            disabled={!selectedNatureOfDemandId || loading || dropdownLoading}
          />
        </Stack>
      </Stack>
      
      <Table striped bordered hover ref={tableRef}>
        <thead>
          <tr>
            <th>Initiative Title</th>
            <th>Role</th>
            <th>FTE</th>
            <th>Skills</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                <TableSkeleton rows={2} columnWidths={columnWidths} />
              </td>
            </tr>
          ) : (
            <>
              {/* First row - Nature of Demand (Fixed) */}
              {data.natureOfDemand && (<tr style={{ backgroundColor: '#f8f9fa', fontWeight: 'bold' }}>
                <td colSpan="4" style={{ padding: '12px' }}>
                  {data.natureOfDemand}
                </td>
              </tr>)}
              
              {/* Dynamic rows - Resource data */}
              {data.resources && data.resources.length > 0 ? (
                data.resources.map((resource, index) => (
                  <tr key={resource.resourceDemandID || resource.ideaID || index}>
                    <td>{resource.title || 'N/A'}</td>
                    <td>{resource.roleDescription || 'N/A'}</td>
                    <td>{resource.resourceEffort || 'N/A'}</td>
                    <td>{resource.skills || 'N/A'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    There are no resource items to show in this view.
                  </td>
                </tr>
              )}
            </>
          )}
        </tbody>
      </Table>

      {/* Pagination Controls */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <IconButton
          onClick={handlePreviousPage}
          disabled={pagination.currentPage <= 1 || loading}
        >
          <ArrowBackIcon />
        </IconButton>
        
        <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
          Page {pagination.currentPage}
        </Typography>
        
        <IconButton
          onClick={handleNextPage}
          disabled={pagination.currentPage >= pagination.totalPages || loading}
        >
          <ArrowForwardIcon />
        </IconButton>
      </Box>
    </>
  );
};

export default ResourcePage;