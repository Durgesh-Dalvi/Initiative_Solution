import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  IconButton,
  Paper
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { Table } from "react-bootstrap";

const DeliveryUnitsTab = ({ OU_ID }) => {
  const [page, setPage] = useState(1);
  const [DeliveryUnitData, setDeliveryUnitData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [itemsPerPage] = useState(5);

  const fetchDeliveryUnitData = async (pageNumber = 1) => {
    try {
      const url = `/api/OrganizationMasters/GetDeliveryUnit?OUID=${OU_ID}&PageNo=${pageNumber}`;
      const response = await AxiosInstance1.get(url);

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response.data;
      console.log("NOI API Raw Response:", result);

      const DU_List = result?.data || [];
      setDeliveryUnitData(DU_List);

      const totalCountFromAPI = result?.pagination?.[0]?.totalRecords || 0;
      setTotalCount(totalCountFromAPI);

    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchDeliveryUnitData(currentPage);
  }, [currentPage, itemsPerPage]);
  
  const rowsPerPage = 5;
  const paginatedData = DeliveryUnitData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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
    <>
      {/* Table */}
      <Paper elevation={1}>
        <Table hover style={{ marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Delivery Unit Code</th>
              <th>Delivery Unit</th>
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
                  <td> {row.resourcePoolCode} </td>
                  <td> {row.resourcePoolName} </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} style={{ textAlign: "center", padding: "10px" }}>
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
    </>
  );
};

export default DeliveryUnitsTab;
