import React, { useState, useEffect } from "react";
import LensIcon from '@mui/icons-material/Lens';
import { Table } from "react-bootstrap";
import { Label, Stack, TextField } from "@fluentui/react";
import { Row, Col, Card } from "react-bootstrap";

const InitiativeEffortTable = ({ InitiativeEffort, onValueChange }) => {
  // const handleInputChange = (e, option) => {
  //   const fieldId = e.target.id || e.target.name;
  //   const value = option?.key || e.target.value;

  //   setFormValues((prevValues) => ({
  //     ...prevValues,
  //     [fieldId]: value
  //   }));
  // };
  const allowOnlyIntegers = (value) => {
    if (value === null || value === undefined) return "";
    return value.replace(/[^0-9]/g, ""); // remove anything except digits
  };

  return (
    <>
      <Table striped responsive>
        <tbody>
          {InitiativeEffort?.map((item, index) => {
            return (
              <>
                <tr key={`effort-${index}`}>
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
                <tr key={`effort-${index}`}>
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
                <tr key={`effort-${index}`}>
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
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Effort Metric</Card.Header>
              <Card.Body>
                <Card.Text>
                  Effort Variance = ((Actual Person Hrs per Milestone - Planned Person Hrs per
                  Milestone) / Actual Person Hrs per Milestone) * 100
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>

          <Col sm={3} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Frequency of reporting</Card.Header>
              <Card.Body>
                <Card.Text>At predefined Milestones set by the PMO</Card.Text>
              </Card.Body>
            </Card>
          </Col>

          <Col sm={3} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Source</Card.Header>
              <Card.Body>
                <Card.Text>Updated Schedule</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="g-3 mt-2">
          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Data to be Collected</Card.Header>
              <Card.Body>
                <ul className="mb-0">
                  <li>Actual Person Hrs per Milestone</li>
                  <li>Planned Person Hrs per Milestone</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>

          <Col sm={6} className="d-flex">
            <Card className="w-100 h-100">
              <Card.Header>Roles &amp; Responsibilities</Card.Header>
              <Card.Body>
                <ul className="mb-0">
                  <li>
                    Team members to enter actual hours against their tasks and to update task
                    estimates
                  </li>
                  <li>
                    Team members are responsible for entering time against tasks on a daily basis
                    and submitting timesheets for approval on a weekly basis
                  </li>
                  <li>
                    Project Manager to approve the team members timesheets on a weekly basis
                  </li>
                  <li>
                    Project Manager to review estimates and task status and to reschedule based on
                    each week’s time entries
                  </li>
                  <li>Submit the Effort Metrics to PMO at Milestones</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default InitiativeEffortTable;
