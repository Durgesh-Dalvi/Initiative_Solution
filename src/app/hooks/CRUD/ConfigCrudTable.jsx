import React from 'react';
import Table from 'react-bootstrap/Table';
import { mergeStyleSets } from "@fluentui/react/lib/Styling";
import { Paper } from '@mui/material';

const classNames = mergeStyleSets({
  tableContainer: {
    width: '100%',
    overflowX: 'hidden',
  },
  table: {
    minWidth: 650,
    width: '100%',
  },
  drawerHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px 20px',
    borderBottom: '1px solid grey',
  },
  drawerContent: {
    padding: '20px',
  },
  inputRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '20px',
    marginTop: '20px',
  },
  saveButtonRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: '20px',
  },
  stripedRow: {
    backgroundColor: '#f9f9f9',
  },
  grayArrow: {
    color: '#999 !important',
  },
});

const ConfigCrudTable = ({ columns, data, emptyMessage = "There are no items to show in this view." }) => {
  const actionColumnStyle = { textAlign: 'right', whiteSpace: 'nowrap' };

  // ✅ new helper to apply wrapping logic
  const getCellStyle = (col) => ({
    ...(col.isAction ? actionColumnStyle : {}),
    whiteSpace: col.textWrap ? 'normal' : 'nowrap',
    wordBreak: col.textWrap ? 'break-word' : 'normal',
    maxWidth: col.width || 'auto',
  });

  return (
    <Paper sx={{ p: 2, pt: 0, pb: 0}}>
    <Table className={`${classNames.table} table-hover`}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th
              key={col.field}
              style={{
                width: col.width || 'auto',
                textAlign: col.isAction ? 'right' : 'left',
              }}
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data && data.length > 0 ? (
          data.map((row, idx) => (
            <tr key={idx}>
              {columns.map((col) => (
                <td key={col.field} style={getCellStyle(col)}>
                  {col.isAction ? row.action || null : col.render ? col.render(row[col.field], row) : (row[col.field] || 'NA')}
                </td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length} style={{ textAlign: 'center' }}>
              {emptyMessage}
            </td>
          </tr>
        )}
      </tbody>
    </Table>
    </Paper>
  );
};

export default ConfigCrudTable;
