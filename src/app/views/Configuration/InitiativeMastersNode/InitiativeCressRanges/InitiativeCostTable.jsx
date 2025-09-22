import React, { useState, useEffect } from "react";
import { Box, Tooltip } from "@mui/material";
import LensIcon from '@mui/icons-material/Lens';
import { Table } from "react-bootstrap";
import { Label, Stack, Text, TextField } from "@fluentui/react";
import { Row, Col, Card } from "react-bootstrap";

const InitiativeCostTable = ({ InitiativeCost, onValueChange  }) => {
  const allowOnlyIntegers = (value) => {
    if (value === null || value === undefined) return "";
    return value.replace(/[^0-9]/g, ""); // remove anything except digits
  };

  return (
    <>
      <Table striped responsive>
        <tbody>
          {InitiativeCost?.map((item, index) => {
            return (
              <>
                <tr key={`cost-${index}`}>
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
                    {/* <Stack horizontal tokens={{ childrenGap: 6 }}> */}
                      {/* <Label>Lower Range(Low)</Label> */}
                      <TextField
                        maxLength={9}
                        styles={{ fieldGroup: { width: 120 } }} 
                        name="lower_Low" // Ensure this is unique for low range inputs
                        placeholder="Enter Value"
                        value={item.lower_Low ?? ""}
                        // onChange={(e, newValue) => onValueChange(index, "lower_Low", newValue)}
                        onChange={(e, newValue) => {
                          const restricted = allowOnlyIntegers(newValue);
                          onValueChange(index, "lower_Low", restricted);
                        }}
                      />
                    {/* </Stack> */}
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
                        // onChange={(e, newValue) => onValueChange(index, "lower_High", newValue)}
                        onChange={(e, newValue) => {
                          const restricted = allowOnlyIntegers(newValue);
                          onValueChange(index, "lower_High", restricted);
                        }}
                      />
                    {/* </Stack> */}
                  </td>
                </tr>
                <tr key={`cost-${index}`}>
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
                      // onChange={(e, newValue) => onValueChange(index, "middle_Low", newValue)}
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
                      // onChange={(e, newValue) => onValueChange(index, "middle_High", newValue)}
                      onChange={(e, newValue) => {
                        const restricted = allowOnlyIntegers(newValue);
                        onValueChange(index, "middle_High", restricted);
                      }}
                    />
                  </td>
                </tr>
                <tr key={`cost-${index}`}>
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
                      // onChange={(e, newValue) => onValueChange(index, "upper_Low", newValue)}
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
                      // onChange={(e, newValue) => onValueChange(index, "upper_High", newValue)}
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
        {/* Top Row → 3 cards */}
        <Row className="g-3">
          {/* Cost Metric */}
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Cost Metric</Card.Header>
              <Card.Body>
                <Card.Text>
                  Budgeted Cost Vs Estimate at Completion at Chartering Stage
                </Card.Text>
                <Card.Text>
                  Baseline Cost Vs Estimate at Completion - at CTD Stage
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
                <Card.Text>Project Management / Costing System</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Bottom Row → 2 cards */}
        <Row className="g-3 mt-2">
          {/* Data to be Collected */}
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Data to be Collected</Card.Header>
              <Card.Body>
                <ul className="mb-0">
                  <li>Budgeted Cost</li>
                  <li>Baseline Cost</li>
                  <li>Actual Cost</li>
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
                  <li>
                    Project Manager will enter projected budget costs in the Costing system
                  </li>
                  <li>
                    At milestones, Project Manager will analyze the cost data and submit the Cost Metrics to the PMO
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

export default InitiativeCostTable;
