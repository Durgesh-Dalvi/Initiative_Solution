import React from "react";
import { Tooltip, IconButton, Paper } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { Table } from "react-bootstrap";

const linkStyle = {
  color: "#0d6efd",
  cursor: "pointer",
  textDecoration: "none"
};

const ProgramListTable = ({ data = [], onEdit }) => {
  return (
    <Paper elevation={1}>
      <Table hover>
        <thead>
          <tr>
            <th>Program Name</th>
            <th>Abbreviated Name</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th className="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(data) && data.length > 0 ? (
            data.map((row, index) => (
              <tr
                key={row.programID || row.id || index}
                style={{ backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white" }}
              >
                <td>
                  <span style={linkStyle} onClick={() => onEdit && onEdit(row)}>
                    {row.programName || row.ProgramName || row.title || "N/A"}
                  </span>
                </td>
                <td>
                  <span style={linkStyle} onClick={() => onEdit && onEdit(row)}>
                    {row.abbrivatedName || row.abbreviatedName || row.AbbrName || row.code || "N/A"}
                  </span>
                </td>
                <td>
                  {row.startDate
                    ? new Date(row.startDate).toLocaleDateString("en-GB")
                    : row.FromDate
                    ? new Date(row.FromDate).toLocaleDateString("en-GB")
                    : "N/A"}
                </td>
                <td>
                  {row.endDate
                    ? new Date(row.endDate).toLocaleDateString("en-GB")
                    : row.ToDate
                    ? new Date(row.ToDate).toLocaleDateString("en-GB")
                    : "N/A"}
                </td>
                <td className="text-center">
                  <Tooltip title="Edit">
                    <IconButton size="small" className="icon-button" onClick={() => onEdit && onEdit(row)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                There are no items to show in this view.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </Paper>
  );
};

export default ProgramListTable;
