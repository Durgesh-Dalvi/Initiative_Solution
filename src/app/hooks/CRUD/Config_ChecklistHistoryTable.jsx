import React, { useState, useEffect, useMemo } from 'react';
import { Box, IconButton, Typography } from "@mui/material";
import { Dropdown } from '@fluentui/react';
import { Table } from 'react-bootstrap';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AxiosInstance1 from 'app/hooks/AxiosInstance/AxiosInstance1';

const Config_ChecklistHistoryTable = ({
  auditType = "Impact",
  refId,
  pageSize = 5,
}) => {
  const [selectedField, setSelectedField] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [allData, setAllData] = useState([]);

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

  // ---- fetch all pages once (for table + dropdowns) -------------------------

  useEffect(() => {
    if (!refId) return;

    const fetchAllPages = async () => {
      try {
        const first = await AxiosInstance1.get('/api/ChecklistMasters/GetChecklistSection_ItemHistory', {
          params: { auditType, refId, PageNumber: 1, PageSize: 10 }
        });

        const firstRows = first?.data?.data || [];
        const pageInfo = (first?.data?.pagination || [])[0] || {};
        const totalPages = Number(pageInfo.totalPages || 1);

        if (totalPages <= 1) {
          setAllData(firstRows);
          return;
        }

        const promises = [];
        for (let p = 2; p <= totalPages; p++) {
          promises.push(
            AxiosInstance1.get('/api/ChecklistMasters/GetChecklistSection_ItemHistory', {
              params: { auditType, refId, PageNumber: p, PageSize: 10 }
            })
          );
        }

        const results = await Promise.all(promises);
        const restRows = results.flatMap(r => r?.data?.data || []);
        const allRows = [...firstRows, ...restRows];

        setAllData(allRows);
      } catch (e) {
        console.error('Error fetching all pages:', e);
        setAllData([]);
      }
    };

    fetchAllPages();
  }, [auditType, refId]);

  // ---- filter + paginate on client side ------------------------------------

  const filteredData = useMemo(() => {
    const norm = (v) => String(v ?? '').trim().toLowerCase();
    return allData.filter(row => {
      const matchField = selectedField ? norm(getColumnName(row)) === norm(selectedField) : true;
      const matchUser = selectedUser ? norm(getModifiedBy(row)) === norm(selectedUser) : true;
      return matchField && matchUser;
    });
  }, [allData, selectedField, selectedUser]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));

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
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  };

  // ---- dropdown options -----------------------------------------------------

  const modifiedFieldOptions = makeOptions(getUniqueValues(allData, getColumnName));
  const modifiedByOptions = makeOptions(getUniqueValues(allData, getModifiedBy));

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
              setCurrentPage(1); // reset to first page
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
              setCurrentPage(1); // reset to first page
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
          {paginatedData.length > 0 ? paginatedData.map((row, idx) => (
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
        <IconButton onClick={handleNextPage} disabled={currentPage >= totalPages}>
          <ArrowForwardIcon />
        </IconButton>
      </Box>
    </div>
  );
};

export default Config_ChecklistHistoryTable;
