import React, { useState, useEffect } from "react";
import { Box, Tooltip } from "@mui/material";
import LensIcon from '@mui/icons-material/Lens';
import { Table } from "react-bootstrap";
import { Label, Stack, TextField } from "@fluentui/react";
// import Card from "react-bootstrap/Card";
import { Row, Col, Card } from "react-bootstrap";

const InitiativeScopeTable = ({ InitiativeScope, onValueChange }) => {
  const allowOnlyIntegers = (value) => {
    if (value === null || value === undefined) return "";
    return value.replace(/[^0-9]/g, ""); // remove anything except digits
  };
  
  return (
    <>
      <Table striped responsive>
        <tbody>
          {InitiativeScope?.map((item, index) => {
            return (
              <>
                <tr key={`scope-${index}`}>
                  <td style={{ verticalAlign: "middle" }}>
                    <LensIcon
                      style={{
                        color: "#0aa92a",
                        display: "block",
                        margin: "auto",
                      }}
                    />
                  </td>
                  <td className="text-end">Lower Range(Low)</td>
                  <td>
                    <TextField
                      maxLength={9}
                      styles={{ fieldGroup: { width: 120 } }}
                      name="lower_Low" // Ensure this is unique for low range inputs
                      placeholder="Enter Value"
                      value={item.lower_Low ?? ""}
                      onChange={(e, newValue) => {
                        const restricted = allowOnlyIntegers(newValue);
                        onValueChange(index, "lower_Low", restricted);
                      }}
                    />
                  </td>
                  <td className="text-end">Lower Range(High)</td>
                  <td>
                    <TextField
                      maxLength={9}
                      styles={{ fieldGroup: { width: 120 } }}
                      name="lower_High" // Ensure this is unique for high range inputs
                      placeholder="Enter Value"
                      value={item.lower_High ?? ""}
                      onChange={(e, newValue) => {
                        const restricted = allowOnlyIntegers(newValue);
                        onValueChange(index, "lower_High", restricted);
                      }}
                    />
                  </td>
                </tr>
                <tr key={`scope-${index}`}>
                  <td style={{ verticalAlign: "middle" }}>
                    <LensIcon
                      style={{
                        color: "#F5C330",
                        display: "block",
                        margin: "auto",
                      }}
                    />
                  </td>
                  <td className="text-end">Middle Range(Low)</td>
                  <td>
                    <TextField
                      maxLength={9}
                      styles={{ fieldGroup: { width: 120 } }}
                      name="middle_Low" // Ensure this is unique for low range inputs
                      placeholder="Enter Value"
                      value={item.middle_Low ?? ""}
                      onChange={(e, newValue) => {
                        const restricted = allowOnlyIntegers(newValue);
                        onValueChange(index, "middle_Low", restricted);
                      }}
                    />
                  </td>
                  <td className="text-end">Middle Range(High)</td>
                  <td>
                    <TextField
                      maxLength={9}
                      styles={{ fieldGroup: { width: 120 } }}
                      name="middle_High" // Ensure this is unique for high range inputs
                      placeholder="Enter Value"
                      value={item.middle_High ?? ""}
                      onChange={(e, newValue) => {
                        const restricted = allowOnlyIntegers(newValue);
                        onValueChange(index, "middle_High", restricted);
                      }}
                    />
                  </td>
                </tr>
                <tr key={`scope-${index}`}>
                  <td style={{ verticalAlign: "middle" }}>
                    <LensIcon
                      style={{
                        color: "#fa5828",
                        display: "block",
                        margin: "auto",
                      }}
                    />
                  </td>
                  <td className="text-end">Upper Range(Low)</td>
                  <td>
                    <TextField
                      maxLength={9}
                      styles={{ fieldGroup: { width: 120 } }}
                      name="upper_Low" // Ensure this is unique for low range inputs
                      placeholder="Enter Value"
                      value={item.upper_Low ?? ""}
                      onChange={(e, newValue) => {
                        const restricted = allowOnlyIntegers(newValue);
                        onValueChange(index, "upper_Low", restricted);
                      }}
                    />
                  </td>
                  <td className="text-end">Upper Range(High)</td>
                  <td>
                    <TextField
                      maxLength={9}
                      styles={{ fieldGroup: { width: 120 } }}
                      name="upper_High" // Ensure this is unique for high range inputs
                      placeholder="Enter Value"
                      value={item.upper_High ?? ""}
                      onChange={(e, newValue) => {
                        const restricted = allowOnlyIntegers(newValue);
                        onValueChange(index, "upper_High", restricted);
                      }}
                    />
                  </td>
                </tr>
              </>
            );
          })}
        </tbody>
      </Table>

      {/* Cards section */}
      <div className="mb-4">
        <Row className="g-3">
          {/* Scope Metric */}
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Scope Metric</Card.Header>
              <Card.Body>
                <Card.Text>
                  Change Request Metric = Number of Scope Change Requests per
                  Month, and Budget Impact per Change Request
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>

          {/* Frequency of reporting */}
          <Col sm={3} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Frequency of reporting</Card.Header>
              <Card.Body>
                <Card.Text>At predefined Milestones set by the PMO</Card.Text>
              </Card.Body>
            </Card>
          </Col>

          {/* Source */}
          <Col sm={3} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Source</Card.Header>
              <Card.Body>
                <Card.Text>Updated Change log</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="g-3 mt-2">
          {/* Data to be Collected */}
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Data to be Collected</Card.Header>
              <Card.Body>
                <ul className="mb-0">
                  <li>Number of Change Requests</li>
                  <li>Budget Impact for each Change Request</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>

          {/* Roles & Responsibilities */}
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Roles &amp; Responsibilities</Card.Header>
              <Card.Body>
                <p>Project Manager to:</p>
                <ul className="mb-0">
                  <li>
                    Analyze the impact of the change on cost, schedule, resource,
                    and deliverables
                  </li>
                  <li>Participate in CCR meetings</li>
                  <li>Develop / Implement Action plans</li>
                  <li>Submit updated plans for review to PMO at Milestones</li>
                  <li>
                    At Milestones, communicate the number of Change Requests
                    received and the Budget Impact for each Change Request
                  </li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default InitiativeScopeTable;
