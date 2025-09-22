import React, { useEffect, useMemo, useState } from "react";
import {
  Paper,
  Box,
  Grid,
  Autocomplete,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Typography,
  IconButton,
  Tooltip,
  CircularProgress,
  Divider,
  Button,
  Select,
  MenuItem,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import RefreshIcon from "@mui/icons-material/Refresh";
// If you already use a configured axios instance, keep this import.
// Otherwise swap to: import axios from "axios";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

function ProgramHistoryDrawer({
  // REQUIRED
  programId,
  auditType = "ProgramMaster",
  pageSize = 5,
  endpoint = "/api/Program/GetProgramAuditTrail",

  // Dropdown options come from your list view (unique values)
  modifiedFieldOptions = [],
  modifiedByOptions = [],
}) {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [serverPaginated, setServerPaginated] = useState(true);

  // Filters (from dropdowns)
  const [selectedField, setSelectedField] = useState(null);
  const [selectedBy, setSelectedBy] = useState(null);
  const [ModifiedFieldOptions, setModifiedFieldOptions] = useState(null);
  const [ModifiedByOptions, setModifiedByOptions] = useState(null);

  const fetchAllHistoryForDropdowns = async () => {
    try {
      const params = {
        AuditType: auditType,
        ProgramID: programId,
        PageNumber: 1,
        PageSize: 9999,
      };

      const response = await AxiosInstance1.get(endpoint, { params })
      const allData = response?.data?.data?.auditTrails ?? [];

      const uniqueFields = [...new Set(allData.map(item => item.modifiedField).filter(Boolean))];
      // setModifiedFieldOptions([{ key: "", text: "Select Modified Field" },
      // ...uniqueFields.map(f => ({ key: f, text: f }))]);
      setModifiedFieldOptions(uniqueFields); 

      const uniqueBy = [...new Set(allData.map(item => item.modifiedBy).filter(Boolean))];
      // setModifiedByOptions([{ key: "", text: "Select Modified By" },
      // ...uniqueBy.map(b => ({ key: b, text: b }))]);
      setModifiedByOptions(uniqueBy);  
    } catch (err) {
      console.error("Error fetching all history for dropdowns", err);
    }
  };

  useEffect(() => {
    fetchAllHistoryForDropdowns();  // run once on mount
  }, [programId]);

  const fmtDate = (iso) => {
    if (!iso) return "N/A";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const fetchHistoryPage = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const params = {
        AuditType: auditType,
        ProgramID: programId,
        ModifiedField: selectedField || "", // blank = no filter
        ModifiedBy: selectedBy || "",       // blank = no filter
        PageNumber: pageNumber,
        PageSize: pageSize,
      };

      const res = await AxiosInstance1.get(endpoint, { params });
      const list = res?.data?.data?.auditTrails ?? [];

      // Get unique ModifiedField + ModifiedBy values
      // const fieldValues = Array.from(new Set(list.map(item => item.modifiedField).filter(Boolean)));
      // const byValues = Array.from(new Set(list.map(item => item.modifiedBy).filter(Boolean)));

      // Save dropdown options
      // setModifiedFieldOptions(fieldValues);
      // setModifiedByOptions(byValues);

      // Try to read total count from common server meta fields
      const totalFromPagination =
        res?.data?.paginationEntities?.[0]?.totalRecords ??
        res?.data?.data?.totalCount ??
        0;

      setServerPaginated(!!totalFromPagination);
      setTotalCount(totalFromPagination || list.length);
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error("History fetch error:", e);
      setRows([]);
      setTotalCount(0);
      setServerPaginated(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryPage(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, selectedField, selectedBy, programId, auditType, pageSize, endpoint]);

  // Client-side fall-back pagination (if server doesn't send totals)
  const viewRows = serverPaginated
    ? rows
    : rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const totalPages =
    (serverPaginated
      ? Math.ceil((totalCount || 0) / pageSize)
      : Math.ceil((rows?.length || 0) / pageSize)) || 1;

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const resetFilters = () => {
    setSelectedField(null);
    setSelectedBy(null);
    setCurrentPage(1);
  };

  const cellCommon = {
    py: 1.25,
    verticalAlign: "top",
    fontSize: 14,
  };

  return (
    <Paper elevation={0} sx={{ p: 2, border: "1px solid #e0e0e0", borderRadius: 2 }}>
      {/* Filter Row */}
      <Grid container spacing={2} sx={{ mb: 1 }}>
        <Grid item xs={12} md={6}>
          <Autocomplete
            value={selectedField}
            onChange={(_, v) => {
              setSelectedField(v);
              setCurrentPage(1);
            }}
            options={ModifiedFieldOptions}
            clearOnEscape
            renderInput={(params) => (
              <TextField {...params} label="Modified Field" placeholder="Select Modified Field" />
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Autocomplete
            value={selectedBy}
            onChange={(_, v) => {
              setSelectedBy(v);
              setCurrentPage(1);
            }}
            options={ModifiedByOptions}
            clearOnEscape
            renderInput={(params) => (
              <TextField {...params} label="Modified By" placeholder="Select Modified By" />
            )}
          />
        </Grid>
      </Grid>

      {/* <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        <Typography variant="body2" sx={{ color: "#6b7280" }}>
          {selectedField || selectedBy ? "Filters applied" : "No filters"}
        </Typography>
        <Tooltip title="Reset filters">
          <span>
            <IconButton size="small" onClick={resetFilters} disabled={loading}>
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Box> */}

      <Divider sx={{ mb: 1 }} />

      {/* Table */}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
              <TableCell sx={{ fontWeight: 700, color: "#374151", pl: 1 }}>Modified Field</TableCell>
              <TableCell sx={{ fontWeight: 700, color: "#374151", width: 150 }}>Modified Date</TableCell>
              <TableCell sx={{ fontWeight: 700, color: "#374151" }}>Old Value</TableCell>
              <TableCell sx={{ fontWeight: 700, color: "#374151" }}>New Value</TableCell>
              <TableCell sx={{ fontWeight: 700, color: "#374151", width: 160 }}>Modified By</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : viewRows.length ? (
              viewRows.map((r) => (
                <TableRow key={r.auditTrailID} sx={{ "& td": { borderBottom: "1px solid #eee" } }}>
                  <TableCell sx={{ ...cellCommon, pl: 1 }}>
                    {r.modifiedField || "N/A"}
                  </TableCell>
                  <TableCell sx={cellCommon}>{fmtDate(r.modifiedDate)}</TableCell>
                  <TableCell
                    sx={{
                      ...cellCommon,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      color: "#374151",
                    }}
                  >
                    {r.oldValue || "N/A"}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...cellCommon,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      color: "#111827",
                      // fontWeight: 600,
                    }}
                  >
                    {r.newValue || "N/A"}
                  </TableCell>
                  <TableCell sx={{ ...cellCommon }}>{r.modifiedBy || "N/A"}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4, color: "#6b7280" }}>
                  There are no items to show in this view.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <Box
        sx={{
          mt: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <Tooltip title="Previous">
          <span>
            <IconButton
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={!canPrev || loading}
            >
              <ArrowBackIcon />
            </IconButton>
          </span>
        </Tooltip>

        <Typography variant="body2" sx={{ color: "#6b7280" }}>
          Page {currentPage} of {totalPages}
        </Typography>

        <Tooltip title="Next">
          <span>
            <IconButton
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={!canNext || loading}
            >
              <ArrowForwardIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {/* Optional: force refresh current page */}
      <Box sx={{ textAlign: "center", mt: 1 }}>
        <Button
          size="small"
          onClick={() => fetchHistoryPage(currentPage)}
          startIcon={<RefreshIcon />}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>
    </Paper>
  );
}

export default ProgramHistoryDrawer;
