import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, IconButton, Stack } from "@mui/material";
import TableSkeleton from "app/views/InitiativeTracking/InitiativeProgress/TableSkeleton";
import { Table } from "react-bootstrap";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SchedulePage = () => {
  const [quarters, setQuarters] = useState([]);
  const [details, setDetails] = useState([]);
  const [detailsById, setDetailsById] = useState([]);
  const [costDetails, setCostDetails] = useState([]);
  const [selectedId, setSelectedId] = useState(0);
  console.log(selectedId, "selectedId");
  const [pagination1, setPagination1] = useState({
    currentPage: 1,
    totalPages: 1,
  });
  const [pagination2, setPagination2] = useState({
    currentPage: 1,
    totalPages: 1,
  });
  const [pagination3, setPagination3] = useState({
    currentPage: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const tableRef = useRef(null);
  const [columnWidths, setColumnWidths] = useState([]);

  // Measure column widths on initial render
  useEffect(() => {
    if (tableRef.current) {
      const widths = Array.from(tableRef.current.querySelectorAll("th")).map(
        (th) => th.offsetWidth || 100
      );
      setColumnWidths(widths);
    }
  }, [loading]);

  useEffect(() => {
    fetchInitiatives(pagination1.currentPage);
  }, [pagination1.currentPage]);

useEffect(() => {
  if (selectedId) {
    fetchDetailsById(selectedId, pagination2.currentPage);
  }
}, [selectedId, pagination2.currentPage]);

useEffect(() => {
  if (selectedId) {
    fetchCostDetails(selectedId, pagination3.currentPage);
  }
}, [selectedId, pagination3.currentPage]);

  const fetchInitiatives = async (page = 1) => {
    try {
      setLoading(true);
      const response = await AxiosInstance1.get(
        `api/InitiativePrioritization/GetScheduled?IntIdeaID=${selectedId || 0}&PageNumber=${page}&PageSize=5`
      );
      const data = response.data.data;
      const initiatives = data.initSchaduleDetails || [];

      setDetails(initiatives);
      setQuarters(data.initSchadulerQuaters || []);

      if (data.paginationEntities?.[0]) {
        setPagination1({
          currentPage: data.paginationEntities[0].currentPage,
          totalPages: data.paginationEntities[0].totalPages,
        });
      }

      // Auto-select first initiative
       if (initiatives.length > 0) {
      const firstId = initiatives[0].initiativeID;
      setSelectedId(firstId);
    //   fetchDetailsById(firstId, pagination2.currentPage); 
    //   fetchCostDetails(firstId, pagination3.currentPage);
    }
    } catch (error) {
      console.error("Error fetching initiatives:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDetailsById = async (id, page = 1) => {
    try {
      const response = await AxiosInstance1.get(
        `api/InitiativePrioritization/GetScheduledDetails?IntIdeaID=${id}&PageNumber=${page}`
      );
      const data = response.data.data || [];

      setDetailsById(data.initSchaduleDetailsbyids || []);

     const pagination = data.paginationEntities?.[0];
    if (pagination) {
      setPagination2({
        currentPage: pagination.currentPage,
        totalPages: pagination.totalPages,
      });
    }
    } catch (error) {
      console.error("Error fetching details by ID:", error.message);
    }
  };

  const fetchCostDetails = async (id, page = 1) => {
    try {
      const response = await AxiosInstance1.get(
        `api/InitiativePrioritization/GetScheduledCostDetails?IntIdeaID=${id}&PageNumber=${page}&pageSize=2`
      );
      const data = response.data.data || [];

      setCostDetails(data.initSchaduleCostDetails || []);

     const pagination = data.paginationEntities?.[0];
    if (pagination && pagination.totalPages >= page) {
      setPagination3({
        currentPage: pagination.currentPage,
        totalPages: pagination.totalPages,
      });
    } else {
      setPagination3({
        currentPage: 1,
        totalPages: 1,
      });
    }
    } catch (error) {
      console.error("Error fetching cost details:", error.message);
      setCostDetails([]);
    setPagination3({
      currentPage: 1,
      totalPages: 1,
    });
    }
  };

  const handlePageChange1 = (newPage) => {
    setPagination1((prev) => ({ ...prev, currentPage: newPage }));
  };

  const handlePageChange2 = (newPage) => {
    setPagination2((prev) => ({ ...prev, currentPage: newPage }));
  };

  const handlePageChange3 = (newPage) => {
    // setPagination3((prev) => ({ ...prev, currentPage: newPage }));
    if (newPage < 1 || newPage > pagination3.totalPages) return;
  fetchCostDetails(selectedId, newPage)
  };

  const handleRowSelect = (id) => {
    setSelectedId(id);
    setPagination2({ currentPage: 1, totalPages: 1 }); 
    setPagination3({ currentPage: 1, totalPages: 1 }); 
    setCostDetails([]); 
  };

  const renderTable1Body = () => {
    return details.map(
      (item) => (
        console.log(item, "reso"),
        console.log(item.initiativeID, "resID"),
        (
          <tr
            key={item.initiativeID}
            style={{
              cursor: "pointer",
              //   backgroundColor: Number(item.initiativeID) === Number(selectedId) ? "lightyellow !important" : "white"
            }}
            onClick={() => handleRowSelect(item.initiativeID)}
          >
            <td className="idea-title text-decoration-underline">{item.initiative}</td>
            {(() => {
  const monthKeys = [...Array(24)].map((_, i) => numberToWord(i + 1));
  const values = monthKeys.map((key) => item[key]);

  const first = values.indexOf(1);
  const last = values.lastIndexOf(1);

  const tds = [];

  for (let i = 0; i < first; i++) {
    tds.push(<td key={`empty-start-${i}`} />);
  }

  if (first !== -1 && last >= first) {
    tds.push(
      <td key="gantt-bar" colSpan={last - first + 1} className="align-content-center">
        <div
          style={{
            height: "8px",
            backgroundColor: "#0d6efd",
            borderRadius: "4px",
            width: "100%",
          }}
        />
      </td>
    );
  }

  for (let i = last + 1; i < 24; i++) {
    tds.push(<td key={`empty-end-${i}`} />);
  }

  return tds;
})()}

          </tr>
        )
      )
    );
  };

  const numberToWord = (num) => {
    const words = [
      "one",
      "two",
      "three",
      "four",
      "five",
      "six",
      "seven",
      "eight",
      "nine",
      "ten",
      "eleven",
      "twelve",
      "thirteen",
      "fourteen",
      "fifteen",
      "sixteen",
      "seventeen",
      "eighteen",
      "nineteen",
      "twenty",
      "twentyone",
      "twentytwo",
      "twentythree",
      "twentyfour",
    ];
    return words[num - 1];
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 1000); // simulate 1s load
    return () => clearTimeout(timeout);
  }, []);

  return (
    <>
      <>
        <Table bordered striped hover responsive>
          <thead>
            <tr>
              <th rowSpan={2} className="align-content-center">
                Initiative Title
              </th>
              {quarters?.map(
                (e, index) => (
                  console.log(e, "reso"),
                  (
                    <th colspan="3" key={index} className="text-center">
                      {e.quater.replace("-", "(") + ")"}
                    </th>
                  )
                )
              )}
            </tr>
            <tr>
              {quarters.map((quarter) =>
                quarter.initSchadulerMonths.map((month, mIdx) => (
                  <th key={`${quarter.quater}-${mIdx}`}>{month.months}</th>
                ))
              )}
            </tr>
          </thead>
          <tbody>{renderTable1Body()}</tbody>
        </Table>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          <IconButton
            disabled={pagination1.currentPage === 1}
            onClick={() => handlePageChange1(pagination1.currentPage - 1)}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
            Page {pagination1.currentPage}
          </Typography>
          <IconButton
            disabled={pagination1.currentPage === pagination1.totalPages}
            onClick={() => handlePageChange1(pagination1.currentPage + 1)}
          >
            <ArrowForwardIcon />
          </IconButton>
        </Box>
      </>
      <Stack
        sx={{
          marginBottom: "0.5rem",
          background: "#E7EDF0",
          padding: "0 0.8rem",
        }}
      >
        <Typography variant="subtitle1">Details</Typography>
      </Stack>
      <>
        <Table striped bordered hover ref={tableRef}>
          <thead>
            <tr>
              <th className="w-25">High Level Start Date</th>
              <th className="w-25">High Level End Date</th>
              <th>Comments</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
                  <TableSkeleton rows={5} columnWidths={columnWidths} />
                </td>
              </tr>
            ) : detailsById?.length > 0 ? (
              detailsById?.map((e, index) => (
                <tr key={index}>
                  <td>
                    {e.expectedStartDate
                      ? new Date(e.expectedStartDate).toLocaleDateString(
                          "en-GB"
                        )
                      : "NA"}
                  </td>
                  <td>
                    {e.expectedEndDate
                      ? new Date(e.expectedEndDate).toLocaleDateString("en-GB")
                      : "NA"}
                  </td>
                  <td>{e.conceptualizationComment}</td>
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

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          <IconButton
            onClick={() => handlePageChange2(pagination2.currentPage - 1)}
            disabled={pagination2.currentPage === 1}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
            {/* Page {currentPage} */}
            Page {pagination2.currentPage}
          </Typography>
          <IconButton
            onClick={() => handlePageChange2(pagination2.currentPage + 1)}
            disabled={pagination2.currentPage === pagination2.totalPages}
          >
            <ArrowForwardIcon />
          </IconButton>
        </Box>
      </>
      <>
        <Table striped bordered hover ref={tableRef}>
          <thead>
            <tr>
              <th>Cost Category</th>
              <th>Description</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
                  <TableSkeleton rows={5} columnWidths={columnWidths} />
                </td>
              </tr>
            ) : costDetails?.length > 0 ? (
              costDetails?.map(
                (e, index) => (
                  console.log(e.startDate, "resource12"),
                  (
                    <tr key={index}>
                      <td>{e.costCategory}</td>
                      <td>{e.description}</td>
                      <td>
                        {e.startDate
                          ? new Date(e.startDate).toLocaleDateString("en-GB")
                          : "NA"}
                      </td>
                      <td>
                        {e.endDate
                          ? new Date(e.endDate).toLocaleDateString("en-GB")
                          : "NA"}
                      </td>
                      <td>{e.amount}</td>
                    </tr>
                  )
                )
              )
            ) : (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  There are no items to show in this view.
                </td>
              </tr>
            )}
          </tbody>
        </Table>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
          }}
        >
          <IconButton
            onClick={() => handlePageChange3(pagination3.currentPage - 1)}
            disabled={pagination3.currentPage <= 1}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
            {/* Page {currentPage} */}
            Page {pagination3.currentPage}
          </Typography>
          <IconButton
            onClick={() => handlePageChange3(pagination3.currentPage + 1)}
            disabled={pagination3.currentPage >= pagination3.totalPages }
          >
            <ArrowForwardIcon />
          </IconButton>
        </Box>
      </>
    </>
  );
};

export default SchedulePage;
