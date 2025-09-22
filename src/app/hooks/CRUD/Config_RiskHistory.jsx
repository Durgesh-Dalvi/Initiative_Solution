import React, { useState, useEffect } from 'react';
import { Box, IconButton, Typography, Tooltip } from "@mui/material";
import { Dropdown } from '@fluentui/react';
import { Table } from 'react-bootstrap';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';

const Config_RiskHistory = ({
  auditType = "Impact",
  RiskCategoryID,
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

  // Helper to truncate + tooltip
  const renderCell = (value) => {
    if (!value) return "NA";
    const str = value.toString();
    return str.length > 20 ? (
      <Tooltip title={str} arrow>
        <span>{str.substring(0, 20) + "..."}</span>
      </Tooltip>
    ) : (
      str
    );
  };

  // ---- fetch all pages once (for dropdowns) --------------------------------

  useEffect(() => {
    if (!RiskCategoryID) return;

    const fetchAllPages = async () => {
      try {
        // First call to discover total pages
        const first = await AxiosInstance1.get('/api/RiskMaster/GetCatHistory', {
          params: { auditType, RiskCategoryID, PageNumber: 1, PageSize: 10 }
        });

        const firstRows = first?.data?.auditRecords || [];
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
            AxiosInstance1.get('/api/RiskMaster/GetCatHistory', {
              params: { auditType, RiskCategoryID, PageNumber: p, PageSize: 10 }
            })
          );
        }

        const results = await Promise.all(promises);
        const restRows = results.flatMap(r => r?.data?.auditRecords || []);
        const allRows = [...firstRows, ...restRows];

        setAllDataForDropdowns(allRows);
      } catch (e) {
        console.error('Error fetching all pages for dropdowns:', e);
        setAllDataForDropdowns([]);
      }
    };

    fetchAllPages();
  }, [auditType, RiskCategoryID]);

  // ---- fetch paginated data for table --------------------------------------

  useEffect(() => {
    if (!RiskCategoryID) return;

    const fetchPage = async () => {
      try {
        const res = await AxiosInstance1.get('/api/RiskMaster/GetCatHistory', {
          params: {
            auditType,
            RiskCategoryID,
            columnName: selectedField || undefined,
            modifiedBy: selectedUser || undefined,
            PageNumber: currentPage,
            PageSize: pageSize,
          }
        });

        let rows = res?.data?.auditRecords || [];

        // Client-side fallback filter (if API ignores filters)
        const norm = (v) => String(v ?? '').trim().toLowerCase();
        if (selectedField) {
          rows = rows.filter(r => norm(getColumnName(r)) === norm(selectedField));
        }
        if (selectedUser) {
          rows = rows.filter(r => norm(getModifiedBy(r)) === norm(selectedUser));
        }

        setHistoryData(rows);

        const pageInfo = (res?.data?.paginationEntities || [])[0] || {};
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
  }, [auditType, RiskCategoryID, selectedField, selectedUser, currentPage, pageSize]);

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
              <td>{renderCell(getColumnName(row))}</td>
              <td>{row?.modifiedDate ? new Date(row.modifiedDate).toLocaleDateString("en-GB") : "N/A"}</td>
              <td>{renderCell(row?.oldValue)}</td>
              <td>{renderCell(row?.newValue)}</td>
              <td>{renderCell(getModifiedBy(row))}</td>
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

export default Config_RiskHistory;