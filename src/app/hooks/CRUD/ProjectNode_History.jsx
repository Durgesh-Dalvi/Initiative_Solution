import React, { useState, useEffect } from 'react';
import { Box, IconButton, Typography } from "@mui/material";
import { Dropdown } from '@fluentui/react';
import { Table } from 'react-bootstrap';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';

const InitiativeMaster_History = ({ 
  auditType = "Impact",
  refId,
  projectId,
  pageSize = 5,
}) => {
  const [selectedField, setSelectedField] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [historyData, setHistoryData] = useState([]);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, currentPage: 1, pageSize });
  const [allDataForDropdowns, setAllDataForDropdowns] = useState([]);

  // ---- helpers --------------------------------------------------------------

  const getColumnName = (row) =>
    row?.modifiedField ?? row?.ModifiedField ?? row?.columnName ?? row?.ColumnName ?? '';

  const getModifiedBy = (row) =>
    row?.modifiedBy
    ?? row?.ModifiedBy
    ?? row?.modified_by
    ?? row?.modifiedByInitials
    ?? row?.modifiedByName
    ?? row?.modifiedby
    ?? '';

  const getUniqueValues = (data, pick) => {
    const set = new Set();
    for (const r of data || []) {
      const v = pick(r);
      if (v) set.add(String(v).trim());
    }
    return Array.from(set);
  };

  const makeOptions = (values) =>
    values
      .map(v => ({ key: v, text: v }))
      .sort((a, b) => a.text.localeCompare(b.text, undefined, { sensitivity: 'base' }));

  // ---- fetch all pages once (for dropdowns) --------------------------------

  useEffect(() => {
    if (!refId) return;

    const fetchAllPages = async () => {
      try {
        // First call to discover total pages
        const first = await AxiosInstance1.get('/api/Program/GetProjectHealthAuditTrail', {
          params: { auditType, CressID: refId, ProjectId: projectId, PageNumber: 1, PageSize: 10 }
        });

        const firstRows = first?.data?.data?.auditTrails || [];
        const pageInfo = (first?.data?.paginationEntities || [])[0] || {};
        const totalPages = Number(pageInfo.totalPages || 1);

        // If only 1 page, we're done
        if (totalPages <= 1) {
          setAllDataForDropdowns(firstRows);
          return;
        }

        // Fetch remaining pages 2..N in parallel
        const promises = [];
        for (let p = 2; p <= totalPages; p++) {
          promises.push(
            AxiosInstance1.get('/api/Program/GetProjectHealthAuditTrail', {
              params: { auditType, CressID: refId, ProjectId: projectId, PageNumber: p, PageSize: 10 }
            })
          );
        }

        const results = await Promise.all(promises);
        const restRows = results.flatMap(r => r?.data?.data?.auditTrails || []);
        const allRows = [...firstRows, ...restRows];

        setAllDataForDropdowns(allRows);
      } catch (e) {
        console.error('Error fetching all pages for dropdowns:', e);
        setAllDataForDropdowns([]);
      }
    };

    fetchAllPages();
  }, [auditType, refId, projectId]);

  // ---- fetch paginated data for table --------------------------------------

  useEffect(() => {
    if (!refId) return;

    const fetchPage = async () => {
      try {
        // If filters are applied, fetch all data and do client-side pagination
        if (selectedField || selectedUser) {
          // Fetch all data for client-side filtering and pagination
          const res = await AxiosInstance1.get('/api/Program/GetProjectHealthAuditTrail', {
            params: {
              auditType,
              CressID: refId,
              ProjectId: projectId,
              PageNumber: 1,
              PageSize: 1000, // Fetch large number to get all data
            }
          });

          let allRows = res?.data?.data?.auditTrails || [];

          // Apply client-side filters
          const norm = (v) => String(v ?? '').trim().toLowerCase();
          if (selectedField) {
            allRows = allRows.filter(r => norm(getColumnName(r)) === norm(selectedField));
          }
          if (selectedUser) {
            allRows = allRows.filter(r => norm(getModifiedBy(r)) === norm(selectedUser));
          }

          // Client-side pagination
          const startIndex = (currentPage - 1) * pageSize;
          const endIndex = startIndex + pageSize;
          const paginatedRows = allRows.slice(startIndex, endIndex);

          setHistoryData(paginatedRows);

          // Calculate pagination based on filtered results
          const totalPages = Math.ceil(allRows.length / pageSize) || 1;
          setPagination({
            totalRecords: allRows.length,
            totalPages: totalPages,
            currentPage: currentPage,
            pageSize: pageSize,
          });
        } else {
          // No filters - use server-side pagination
          const res = await AxiosInstance1.get('/api/Program/GetProjectHealthAuditTrail', {
            params: {
              auditType,
              CressID: refId,
              ProjectId: projectId,
              PageNumber: currentPage,
              PageSize: pageSize,
            }
          });

          const rows = res?.data?.data?.auditTrails || [];
          setHistoryData(rows);

          const pageInfo = (res?.data?.paginationEntities || [])[0] || {};
          setPagination({
            totalRecords: Number(pageInfo.totalRecords || rows.length || 0),
            totalPages: Number(pageInfo.totalPages || 1),
            currentPage: Number(pageInfo.currentPage || 1),
            pageSize: Number(pageInfo.pageSize || pageSize),
          });
        }
      } catch (e) {
        console.error('Error fetching history page:', e);
        setHistoryData([]);
      }
    };

    fetchPage();
  }, [auditType, refId, projectId, selectedField, selectedUser, currentPage, pageSize]);

  // ---- columns --------------------------------------------------------------

  const columns = [
    { label: 'Modified Field', key: 'modifiedField' },
    { label: 'Modified Date', key: 'modifiedDate' },
    { label: 'Old Value', key: 'oldValue' },
    { label: 'New Value', key: 'newValue' },
    { label: 'Modified By', key: 'modifiedBy' },
  ];

  // ---- pagination handlers --------------------------------------------------

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const handleNextPage = () => {
    if (currentPage < pagination.totalPages) setCurrentPage((p) => p + 1);
  };

  // ---- dropdown data (built from ALL pages) ---------------------------------

  const modifiedFieldOptions = makeOptions(
    getUniqueValues(allDataForDropdowns, getColumnName)
  );

  const modifiedByOptions = makeOptions(
    getUniqueValues(allDataForDropdowns, getModifiedBy)
  );

  // ---- render ---------------------------------------------------------------

  return (
    <div>
      {/* Filters */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <div>
          <div>Modified Field</div>
          <Dropdown
            placeholder="Select Modified Field"
            styles={{ dropdown: { width: 220 } }}
            options={[{ key: '', text: 'Select Modified Field' }, ...modifiedFieldOptions]}
            selectedKey={selectedField}
            onChange={(e, option) => {
              setSelectedField(option?.key || '');
              setCurrentPage(1);
            }}
          />
        </div>

        <div>
          <div>Modified By</div>
          <Dropdown
            placeholder="Select Modified By"
            styles={{ dropdown: { width: 220 } }}
            options={[{ key: '', text: 'Select Modified By' }, ...modifiedByOptions]}
            selectedKey={selectedUser}
            onChange={(e, option) => {
              setSelectedUser(option?.key || '');
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {/* Table */}
      <Table striped responsive>
        <thead>
          <tr>{columns.map(col => (<th key={col.key}>{col.label}</th>))}</tr>
        </thead>
        <tbody>
          {historyData.length > 0 ? historyData.map((row, idx) => (
            <tr key={idx}>
              <td>{getColumnName(row) || "NA"}</td>
              <td>{row?.modifiedDate ? new Date(row.modifiedDate).toLocaleDateString("en-GB") : "N/A"}</td>
              <td>{row?.oldValue ?? "NA"}</td>
              <td>{row?.newValue ?? "NA"}</td>
              <td>{getModifiedBy(row) || "NA"}</td>
            </tr>
          )) : (
            <tr>
              <td colSpan={columns.length} align="center">
                There are no items to show in this view.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Pagination */}
      <Box sx={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
        <IconButton onClick={handlePreviousPage} disabled={currentPage === 1}>
          <ArrowBackIcon />
        </IconButton>
        <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
          Page {currentPage}
        </Typography>
        <IconButton onClick={handleNextPage} disabled={currentPage >= pagination.totalPages}>
          <ArrowForwardIcon />
        </IconButton>
      </Box>
    </div>
  );
};

export default InitiativeMaster_History;
