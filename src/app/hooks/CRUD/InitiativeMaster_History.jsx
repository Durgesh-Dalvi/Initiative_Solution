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
    row?.columnName ?? row?.ColumnName ?? '';

  const getModifiedBy = (row) =>
    row?.modifiedBy
    ?? row?.ModifiedBy
    ?? row?.modified_by
    ?? row?.modifiedByInitials
    ?? row?.modifiedByName
    ?? row?.modifiedby
    ?? '';

  // Helper function to detect and format date values
  const formatValue = (value) => {
    if (!value || value === "NA") return value;
    
    const stringValue = String(value).trim();
    
    // Check if the value matches date format "YYYY-MM-DD 00:00:00" or "YYYY-MM-DD"
    const datePattern = /^\d{4}-\d{2}-\d{2}(\s+00:00:00)?$/;
    
    if (datePattern.test(stringValue)) {
      try {
        // Extract just the date part (YYYY-MM-DD)
        const datePart = stringValue.split(' ')[0];
        const [year, month, day] = datePart.split('-');
        
        // Format as DD/MM/YYYY
        return `${day}/${month}/${year}`;
      } catch (error) {
        console.error('Error formatting date:', error);
        return value; // Return original value if formatting fails
      }
    }
    
    return value; // Return original value if it's not a date
  };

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
        const first = await AxiosInstance1.get('/api/InitiativeMaster/GetInitiativeMasterAuditHistory', {
          params: { auditType, refId, PageNumber: 1, PageSize: 10 }
        });

        const firstRows = first?.data?.data?.InitiativeMasterHistoryEntity || [];
        const pageInfo = (first?.data?.data?.PaginationEntity || [])[0] || {};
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
            AxiosInstance1.get('/api/InitiativeMaster/GetInitiativeMasterAuditHistory', {
              params: { auditType, refId, PageNumber: p, PageSize: 10 }
            })
          );
        }

        const results = await Promise.all(promises);
        const restRows = results.flatMap(r => r?.data?.data?.InitiativeMasterHistoryEntity || []);
        const allRows = [...firstRows, ...restRows];

        setAllDataForDropdowns(allRows);
      } catch (e) {
        console.error('Error fetching all pages for dropdowns:', e);
        setAllDataForDropdowns([]);
      }
    };

    fetchAllPages();
  }, [auditType, refId]);

  // ---- fetch paginated data for table --------------------------------------

  useEffect(() => {
    if (!refId) return;

    const fetchPage = async () => {
      try {
        const res = await AxiosInstance1.get('/api/InitiativeMaster/GetInitiativeMasterAuditHistory', {
          params: {
            auditType,
            refId,
            columnName: selectedField || undefined,
            modifiedBy: selectedUser || undefined,
            PageNumber: currentPage,
            PageSize: pageSize,
          }
        });

        let rows = res?.data?.data?.InitiativeMasterHistoryEntity || [];

        // Client-side fallback filter (if API ignores filters)
        const norm = (v) => String(v ?? '').trim().toLowerCase();
        if (selectedField) {
          rows = rows.filter(r => norm(getColumnName(r)) === norm(selectedField));
        }
        if (selectedUser) {
          rows = rows.filter(r => norm(getModifiedBy(r)) === norm(selectedUser));
        }

        setHistoryData(rows);

        const pageInfo = (res?.data?.data?.PaginationEntity || [])[0] || {};
        setPagination({
          totalRecords: Number(pageInfo.totalRecords || rows.length || 0),
          totalPages: Number(pageInfo.totalPages || 1),
          currentPage: Number(pageInfo.currentPage || 1),
          pageSize: Number(pageInfo.pageSize || pageSize),
        });
        setCurrentPage(Number(pageInfo.currentPage || 1));
      } catch (e) {
        console.error('Error fetching history page:', e);
        setHistoryData([]);
      }
    };

    fetchPage();
  }, [auditType, refId, selectedField, selectedUser, currentPage, pageSize]);

  // ---- columns --------------------------------------------------------------

  const columns = [
    { label: 'Modified Field', key: 'columnName' },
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
              <td>{formatValue(row?.oldValue) ?? "NA"}</td>
              <td>{formatValue(row?.newValue) ?? "NA"}</td>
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
