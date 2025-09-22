import React from 'react';
import Table from 'react-bootstrap/Table';
import { mergeStyleSets } from "@fluentui/react/lib/Styling";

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

const InitiativeAccessTable = ({ columns, data }) => {
  const actionColumnStyle = { textAlign: 'right' };
  
  return (
    <Table className={`${classNames.table} table-hover`}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.field} style={col.isAction ? actionColumnStyle : {}}>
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
                <td key={col.field} style={col.isAction ? actionColumnStyle : {}}>
                  {col.isAction 
                    ? (row.action || null) 
                    : col.render 
                      ? col.render(row[col.field], row) 
                      : (row[col.field] || 'NA')
                  }
                </td>
              ))}
            </tr> 
          ))
        ) : (
          <tr>
            <td colSpan={columns.length} style={{ textAlign: 'center' }}>
              There are no items to show in this view.
            </td>
          </tr>
        )}
      </tbody>
    </Table>
  );
};

export default InitiativeAccessTable;
