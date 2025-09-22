import React, { useState, useEffect } from "react";
import { Box, Tooltip } from "@mui/material";
import LensIcon from '@mui/icons-material/Lens';
import { Table } from "react-bootstrap";
import { Label, Stack, TextField } from "@fluentui/react";
import { Row, Col, Card } from "react-bootstrap";

const InitiativeRiskTable = ({ InitiativeRisk, onValueChange }) => {
  const allowOnlyIntegers = (value) => {
    if (value === null || value === undefined) return "";
    return value.replace(/[^0-9]/g, ""); // remove anything except digits
  };
  
  return (
    <>
      <Table striped responsive>
        <tbody>
          {InitiativeRisk?.map((item, index) => {
            return (
              <>
                <tr key={`risk-${index}`}>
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
                    {/* <Stack horizontal tokens={{ childrenGap: 6 }}> */}
                    {/* <Label>Lower Range(High)</Label> */}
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
                    {/* </Stack> */}
                  </td>
                </tr>
                <tr key={`risk-${index}`}>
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
                <tr key={`risk-${index}`}>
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
          {/* Risk Metric */}
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Risk Metric</Card.Header>
              <Card.Body>
                <Card.Text>
                  High Risk/Issue Factor = Number of High Risks or Issues open in the Project /
                  Total number of open Risks or Issues (low, med, high)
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
                <Card.Text>Updated Risk &amp; Issue Log</Card.Text>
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
                  <li>Number of High Risks/Issue</li>
                  <li>Total number of all open Risks/Issues</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>

          {/* Roles & Responsibilities */}
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Roles &amp; Responsibilities</Card.Header>
              <Card.Body>
                <ul className="mb-0">
                  <li>Project Manager will Identify all Project level Risks &amp; Issues</li>
                  <li>Project Manager will analyze and Prioritize the Risks &amp; Issues</li>
                  <li>Project Manager will develop / Implement Action plans</li>
                  <li>
                    Project Manager will monitor Risks &amp; Issues throughout the Project and continuously update the tracking list
                  </li>
                  <li>
                    Project Manager will report the status of High level Risks &amp; Issues to PMO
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

export default InitiativeRiskTable;
