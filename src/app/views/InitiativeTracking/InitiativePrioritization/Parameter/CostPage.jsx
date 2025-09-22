import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, IconButton, Stack } from "@mui/material";
import TableSkeleton from "app/views/InitiativeTracking/InitiativeProgress/TableSkeleton";
import { Table } from "react-bootstrap";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import IndeterminateCheckBoxIcon from "@mui/icons-material/IndeterminateCheckBox";
import AddBoxIcon from "@mui/icons-material/AddBox";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

const CostPage = () => {
  const [quarters, setQuarters] = useState([]);
  const [initiativeTitles, setInitiativeTitles] = useState([]);
  const [expandedQuarters, setExpandedQuarters] = useState(new Set());
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });
  const [chartData, setChartData] = useState([]);
  const [selectedInitiativeIndex, setSelectedInitiativeIndex] = useState(0);
  const tableRef = useRef(null);
  const [columnWidths, setColumnWidths] = useState([]);

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const res = await AxiosInstance1.get(
        `api/InitiativePrioritization/GetCostROIAnalysis?PageNumber=${page}`
      );
      console.log(res.data.data.rOIAnalysisInitiativeTitles, "redddddd");
      const data = res.data.data;
      setQuarters(data.rOIAnalysisCostQuaters || []);
      setInitiativeTitles(data.rOIAnalysisInitiativeTitles || []);

      if (data.paginationEntities?.[0]) {
        setPagination({
          currentPage: data.paginationEntities[0].currentPage,
          totalPages: data.paginationEntities[0].totalPages,
        });
      }
    } catch (error) {
      console.error("Fetch error:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(pagination.currentPage);
    // Reset to first initiative when page changes
    setSelectedInitiativeIndex(0);
  }, [pagination.currentPage]);

  const toggleQuarter = (qtr) => {
    const newSet = new Set(expandedQuarters);
    if (newSet.has(qtr)) newSet.delete(qtr);
    else newSet.add(qtr);
    setExpandedQuarters(newSet);
  };

  const roiTypes = ["Cost", "ROI", "Value"];

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, currentPage: newPage }));
  };

  const handleRowClick = (initiativeIndex) => {
    setSelectedInitiativeIndex(initiativeIndex);
  };

  // Process table data for initiatives
  useEffect(() => {
    if (initiativeTitles.length > 0) {
      const formattedData = [];

      initiativeTitles.forEach((initiative, initiativeIndex) => {
        roiTypes.forEach((type) => {
          const typeData = initiative.roiAnalysisType.find(
            (t) => t.type === type
          );
          if (typeData) {
            const quarterData = {};
            const monthData = {};

            // Process each year's data
            typeData.rOIAnalysisInitiatives.forEach((item) => {
              const year = item.intYear;

              // Store quarterly totals
              quarterData[`Q1-${year}`] = item.q1Total;
              quarterData[`Q2-${year}`] = item.q2Total;
              quarterData[`Q3-${year}`] = item.q3Total;
              quarterData[`Q4-${year}`] = item.q4Total;

              // Store monthly data for expanded quarters
              monthData[`Q1-${year}`] = {
                Jan: item.m1,
                Feb: item.m2,
                Mar: item.m3,
              };
              monthData[`Q2-${year}`] = {
                Apr: item.m4,
                May: item.m5,
                Jun: item.m6,
              };
              monthData[`Q3-${year}`] = {
                Jul: item.m7,
                Aug: item.m8,
                Sep: item.m9,
              };
              monthData[`Q4-${year}`] = {
                Oct: item.m10,
                Nov: item.m11,
                Dec: item.m12,
              };
            });

            formattedData.push({
              initiativeTitle: initiative.initiativeTitle,
              initiativeIndex: initiativeIndex,
              type: type,
              quarterData,
              monthData,
            });
          }
        });
      });

      setTableData(formattedData);
    }
  }, [initiativeTitles]);

  // Process chart data based on selected initiative
  useEffect(() => {
    if (initiativeTitles.length > 0 && selectedInitiativeIndex < initiativeTitles.length) {
      const selectedInitiative = initiativeTitles[selectedInitiativeIndex];
      const chartDataFormatted = [];

      // Get data for each quarter for the selected initiative
      quarters.forEach((quarter) => {
        const quarterData = {
          quarter: quarter.quater,
          Cost: 0,
          ROI: 0,
          Value: 0,
        };

        // Find data for each type (Cost, ROI, Value) for this initiative
        roiTypes.forEach((type) => {
          const typeData = selectedInitiative.roiAnalysisType.find(
            (t) => t.type === type
          );
          if (typeData) {
            // Find the year data that matches this quarter
            const [qName, year] = quarter.quater.split("-");
            const yearData = typeData.rOIAnalysisInitiatives.find(
              (item) => item.intYear.toString() === year
            );
            if (yearData) {
              const quarterValue = yearData[`q${qName.charAt(1)}Total`];
              quarterData[type] = Math.round((quarterValue || 0) * 1000) / 1000;
            }
          }
        });

        chartDataFormatted.push(quarterData);
      });

      setChartData(chartDataFormatted);
    }
  }, [quarters, initiativeTitles, selectedInitiativeIndex]);

  const quarterToMonths = {
    Q1: ["Jan", "Feb", "Mar"],
    Q2: ["Apr", "May", "Jun"],
    Q3: ["Jul", "Aug", "Sep"],
    Q4: ["Oct", "Nov", "Dec"],
  };

  const formatNumber = (value) => {
    if (value === null || value === undefined || value === 0) return "0";
    return Math.round(value * 1000) / 1000;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: "white",
            border: "1px solid #ccc",
            borderRadius: "4px",
            padding: "10px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <p
            style={{ fontWeight: "bold", margin: "0 0 5px 0" }}
          >{`Quarter: ${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color, margin: "2px 0" }}>
              {`${entry.dataKey}: ${formatNumber(entry.value)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return <TableSkeleton />;
  }

  // Group table data by initiative for row selection
  const groupedTableData = [];
  const uniqueInitiatives = [...new Set(tableData.map(row => row.initiativeIndex))];
  
  uniqueInitiatives.forEach(initiativeIndex => {
    const initiativeRows = tableData.filter(row => row.initiativeIndex === initiativeIndex);
    groupedTableData.push(...initiativeRows);
  });

  return (
    <>
      <Table borderless striped hover responsive>
        <thead>
          <tr>
            <th
              rowSpan={2}
              style={{ alignContent: "center", minWidth: "200px" }}
            >
              Initiative Title
            </th>
            <th
              rowSpan={2}
              style={{ alignContent: "center", minWidth: "80px" }}
            >
              Type
            </th>

            {quarters.map((q) => {
              const [qName, year] = q.quater.split("-");
              const isExpanded = expandedQuarters.has(q.quater);

              return isExpanded ? (
                <th
                  key={q.quater}
                  colSpan={3}
                  onClick={() => toggleQuarter(q.quater)}
                  style={{
                    cursor: "pointer",
                    textAlign: "center",
                    alignContent: "center",
                    minWidth: "180px",
                  }}
                >
                  {q.quater}{" "}
                  <IndeterminateCheckBoxIcon style={{ fontSize: 12 }} />
                </th>
              ) : (
                <th
                  key={q.quater}
                  rowSpan={2}
                  onClick={() => toggleQuarter(q.quater)}
                  style={{
                    cursor: "pointer",
                    textAlign: "center",
                    alignContent: "center",
                    minWidth: "120px",
                  }}
                >
                  {q.quater} <AddBoxIcon style={{ fontSize: 12 }} />
                </th>
              );
            })}
          </tr>

          <tr>
            {quarters.map((q) => {
              const [qName] = q.quater.split("-");
              const isExpanded = expandedQuarters.has(q.quater);

              return isExpanded
                ? quarterToMonths[qName].map((month) => (
                    <th
                      key={`${q.quater}-${month}`}
                      style={{ textAlign: "center", minWidth: "60px" }}
                    >
                      {month}
                    </th>
                  ))
                : null;
            })}
          </tr>
        </thead>

        <tbody>
          {groupedTableData.map((row, index) => {
            const isFirstRowOfInitiative = row.type === "Cost";
            const isSelected = row.initiativeIndex === selectedInitiativeIndex;
            
            return (
              <tr 
                key={index}
                onClick={() => isFirstRowOfInitiative && handleRowClick(row.initiativeIndex)}
                style={{
                  cursor: isFirstRowOfInitiative ? "pointer" : "default",
                  backgroundColor: isSelected && isFirstRowOfInitiative ? "#e3f2fd" : "transparent"
                }}
              >
                {isFirstRowOfInitiative ? <td className="idea-title text-decoration-underline">{row.initiativeTitle}</td> : <td></td>}
                <td>{row.type}</td>

                {quarters.map((q) => {
                  const isExpanded = expandedQuarters.has(q.quater);
                  const [qName] = q.quater.split("-");

                  if (isExpanded) {
                    // Show monthly data
                    return quarterToMonths[qName].map((month) => (
                      <td
                        key={`${q.quater}-${month}`}
                        style={{ textAlign: "right", padding: "8px" }}
                      >
                        {formatNumber(row.monthData[q.quater]
                          ? row.monthData[q.quater][month]
                          : 0)}
                      </td>
                    ));
                  } else {
                    // Show quarterly total
                    return (
                      <td
                        key={q.quater}
                        style={{ textAlign: "right", padding: "8px" }}
                      >
                        {formatNumber(row.quarterData[q.quater] || 0)}
                      </td>
                    );
                  }
                })}
              </tr>
            );
          })}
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
          disabled={pagination.currentPage === 1}
          onClick={() => handlePageChange(pagination.currentPage - 1)}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
          Page {pagination.currentPage}
        </Typography>
        <IconButton
          disabled={pagination.currentPage === pagination.totalPages}
          onClick={() => handlePageChange(pagination.currentPage + 1)}
        >
          <ArrowForwardIcon />
        </IconButton>
      </Box>
      <Stack
        sx={{
          marginBottom: "0.5rem",
          background: "#E7EDF0",
          padding: "0 0.8rem",
          display: "flex",
          flexDirection: "row"
        }}
      >
        <Typography variant="subtitle2">
          Details: 
        </Typography>{" "}
        <Typography variant="subtitle2" fontWeight={600}>{initiativeTitles[selectedInitiativeIndex]?.initiativeTitle || ""}</Typography>
      </Stack>
      <Box sx={{ width: "100%", height: 400, marginBottom: "2rem" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 60,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="quarter"
              angle={-45}
              textAnchor="end"
              height={80}
              interval={0}
            />
            <YAxis tickFormatter={formatNumber} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <ReferenceLine y={0} stroke="#000" strokeWidth={1} />
            <Bar
              dataKey="Cost"
              fill="#F5C330"
              name="Cost"
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="ROI"
              fill="#F55D30"
              name="ROI"
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="Value"
              fill="#03BA28"
              name="Value"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </>
  );
};

export default CostPage;