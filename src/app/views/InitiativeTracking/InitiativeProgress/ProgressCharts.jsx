import React, { useState, useEffect } from "react";
import { Card, Col, Row, Accordion, Spinner, Alert } from "react-bootstrap";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

// Register the components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const ProgressCharts = () => {
  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from API
  useEffect(() => {
    const fetchApiData = async () => {
      try {
        setLoading(true);
        const response = await AxiosInstance1.get(
          `/api/InitiativeProgress/GetInitiativesGraphData`
        );

        const result = response.data;
        console.log(result, "cvbn");
        setApiData(result.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching API data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchApiData();
  }, []);

  // Process API data for chart
  const processChartData = () => {
    if (!apiData?.GraphDataEntity) {
      return null;
    }

    const labels = apiData.GraphDataEntity.map((item) => item.metric);

    return {
      labels: labels,
      datasets: [
        {
          label: "Red (High Risk/Issues)",
          data: apiData.GraphDataEntity.map((item) => item.red_Count),
          backgroundColor: "#f55c30", // Bootstrap danger red
          borderColor: "#f55c30",
          borderWidth: 1,
          borderRadius: 3,
          borderSkipped: false,
        },
        {
          label: "Yellow (Medium Risk/Caution)",
          data: apiData.GraphDataEntity.map((item) => item.yellow_Count),
          backgroundColor: "#f5c330", // Bootstrap warning yellow
          borderColor: "#f5c330",
          borderWidth: 1,
          borderRadius: 3,
          borderSkipped: false,
        },
        {
          label: "Green (Low Risk/Good)",
          data: apiData.GraphDataEntity.map((item) => item.green_Count),
          backgroundColor: "#81cf09", // Bootstrap success green
          borderColor: "#81cf09",
          borderWidth: 1,
          borderRadius: 3,
          borderSkipped: false,
        },
      ],
    };
  };

  // Chart options for better visualization
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          usePointStyle: true,
          paddingBottom: 20, // Reduced from 60
          paddingTop: 10,    // Reduced from 30
          font: {
            size: 12,
            weight: "500",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#6c757d",
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${context.parsed.y} initiatives`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Metrics",
          font: {
            size: 14,
            weight: "bold",
          },
        },
        ticks: {
          font: {
            size: 11,
          },
        },
        grid: {
          display: false,
        },
      },
      y: {
        title: {
          display: true,
          text: "No. of Initiatives",
          font: {
            size: 14,
            weight: "bold",
          },
        },
        ticks: {
          callback: function (value) {
            return Number.isInteger(value) ? value : Math.round(value);
          },
          stepSize: 1,
          beginAtZero: true,
          min: 0,
          font: {
            size: 11,
          },
        },
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
          drawBorder: false,
        },
      },
    },
    elements: {
      bar: {
        borderRadius: 6,
        borderSkipped: false,
      },
    },
  };

  const chartData = processChartData();

  return (
    <div className="d-flex justify-content-center">
      <div style={{ width: "100%", maxWidth: "1200px" }}>
        <Accordion className="chartAccordion mb-3">
          <Accordion.Item eventKey="0">
            <Accordion.Header>
              <div className="d-flex align-items-center">
                <span>📊 View Progress Charts</span>
                {loading && <Spinner size="sm" className="ms-2" />}
              </div>
            </Accordion.Header>
            <Accordion.Body style={{ padding: "1rem" }}> {/* Reduced padding */}
              {error && (
                <Alert variant="danger" className="mb-3">
                  <strong>Error:</strong> {error}
                </Alert>
              )}

              <Row className="gx-3 gy-3 justify-content-center">
                <Col lg={10} md={12}>
                  <Card className="h-100 shadow-sm">
                    <Card.Header className="bg-primary text-white" style={{ padding: "0.75rem 1rem" }}> {/* Reduced padding */}
                      <h5 className="mb-0">
                        📈 Initiative Progress by Metrics
                      </h5>
                    </Card.Header>
                    <Card.Body
                      className="graphSection d-flex justify-content-center align-items-center"
                      style={{ 
                        height: "250px", 
                        padding: "1rem" 
                      }}
                    >
                      {loading ? (
                        <div className="text-center">
                          <Spinner
                            animation="border"
                            variant="primary"
                            size="lg"
                          />
                          <p className="mt-3">Loading chart data...</p>
                        </div>
                      ) : chartData ? (
                        <div style={{ width: "100%", height: "100%" }}>
                          <Bar data={chartData} options={chartOptions} />
                        </div>
                      ) : (
                        <div className="text-center text-muted">
                          <p>No data available to display</p>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </div>
    </div>
  );
};

export default ProgressCharts;