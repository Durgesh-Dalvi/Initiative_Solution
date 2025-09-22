import React from "react";
import { Card, Col, Row, ProgressBar, Accordion } from "react-bootstrap";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import "./InitiativeCharts.css"; // Import your CSS file for custom styles
// Register the components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ArcElement, Tooltip, Legend);

const InitiativeCharts = ({ RoleData }) => {
  const rolePieData = {
    labels: RoleData?.map((item) => item.roleDescription) || [],
    datasets: [
      {
        data: RoleData?.map((item) => item.total) || [],
        backgroundColor: [
          "#3498db", "#e74c3c", "#2ecc71", "#9b59b6", "#f1c40f",
          "#1abc9c", "#e67e22", "#34495e", "#ff9ff3", "#ff6b6b",
          "#48dbfb", "#10ac84", "#576574", "#5f27cd", "#c8d6e5"
        ], // enough colors to cover roles
        borderWidth: 1,
      },
    ],
  };

  console.log("RoleData in InitiativeCharts:", RoleData);
  return (RoleData?.length > 0 && (
    <Accordion className="chartAccordion my-3">
      <Accordion.Item eventKey="0">
        <Accordion.Header>View Charts</Accordion.Header>
        <Accordion.Body>
          <Row className="gx-3 gy-3">
            <Col md={6}>
              <Card className="h-100 custom-highlight-card">
                <Card.Header className="txt_card1">Resources by Role</Card.Header>
                <Card.Body className="graphSection" style={{ height: "300px" }}>
                  <Pie data={rolePieData} />
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>)
  );
};

export default InitiativeCharts;
