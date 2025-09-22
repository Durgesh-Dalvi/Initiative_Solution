import React from "react";
import { Card, Col, Row, ProgressBar, Accordion } from "react-bootstrap";
// Doughnut Added By Madhuri.K on 19-05-2025
import { Bar, Pie , Doughnut } from "react-chartjs-2";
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
// Imported By Madhuri.K on 19-05-2025
import "./InitiativeCharts.css"; // Import your CSS file for custom styles
// Register the components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ArcElement, Tooltip, Legend);

const InitiativeProgress = ({ nature, count, progressColor }) => {
  const maxCount = 10;
  const progressValue = (count / maxCount) * 100; // Calculate the percentage

  return (
    <div className="row mb-2">
      <div className="col-sm-6 pe-0">
        <span className="skyTxt iniTxt">{nature} : </span>
      </div>
      <div className="col-sm-6">
        <ProgressBar now={progressValue} label={`${count}`} style={{ height: "20px" }} 
        className="custom-progress"/>
      </div>
    </div>
  );
};


const InitiativeCharts = ({ Graph, NOIData, ByOUData }) => {
  // Replacing dummy data with actual data
  const topNaturesData = NOIData?.listWareHouseIniByNOIEntity?.map((item) => ({
    nature: item?.noi,
    count: item?.countOfInitiative,
    progressColor: "#28a745" // Customize colors as needed
  }));

  // const orgUnitBarData = {
  //   labels: Graph?.listWareHouseIniByStatusEntity?.map((item) => item.status),
  //   datasets: [
  //     {
  //       label: "Count of Initiatives",
  //       data: Graph?.listWareHouseIniByStatusEntity?.map((item) => item.countOfInitiative),
  //       backgroundColor: "rgba(75,192,192,0.6)"
  //     }
  //   ]
  // };


// const orgUnitBarData = {
//   labels: Graph?.listWareHouseIniByStatusEntity?.map((item) => item.status),
//   datasets: [
//     {
//       label: "Count of Initiatives",
//       data: Graph?.listWareHouseIniByStatusEntity?.map((item) => item.countOfInitiative),
//        backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF"],
//       borderRadius: 20,
//       borderSkipped: false
//     }
//   ]
// };
// const barOptions = {
//   indexAxis: "y",
//   responsive: true,
//   maintainAspectRatio: false,
//   plugins: {
//     legend: {
//       display: true, // Display the legend
//       position: "top" // Position the legend
//     },
//     title: {
//       display: true
//       // Text Changed By Madhuri.K On 16-Dec-2024
//     }
//   },
//   scales: {
//     x: {
//       title: {
//         display: true,
//         // Text Changed By Madhuri.K On 16-Dec-2024
//         text: "Initiatives" // Label for X-axis
//       }
//     },
//     y: {
//       title: {
//         display: true,
//         // Text Changed By Madhuri.K On 16-Dec-2024
//         text: "Status" // Label for Y-axis
//       }
//     }
//   }
// };

  const orgUnitBarData = {
    labels: Graph?.listWareHouseIniByStatusEntity?.map((item) => item.status),
    datasets: [
      {
        label: "Warehouse Initiatives",
        data: Graph?.listWareHouseIniByStatusEntity?.map((item) => item.countOfInitiative),
        // backgroundColor: "rgba(75,192,192,0.6)"
        backgroundColor: [
          "#cfe1fb", // Draft
          "#acc8f2", // On Hold
        ],
        borderRadius: 10,
        borderSkipped: false
        
      }
    ]
  };
  const datasetCount = orgUnitBarData.datasets.length;

  const dynamicBarOptions = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: "#444"
        }
      },
      title: {
        display: true
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Initiatives",
          color: "#2980b9",
          font: { size: 13}
        },
        ticks: {
          color: "#5c60e0e8",
          beginAtZero: true,
          stepSize: 1,
          callback: value => Math.round(value)
        }
      },
      y: {
        title: {
          display: true,
          text: "Status",
          color: "#2980b9",
          font: { size: 13}
        },
        ticks: {
          color: "#1c6de4e8"
        }
      }
    },
    ...(datasetCount < 3 && {
      elements: {
        bar: {
          barThickness: 3,
          maxBarThickness: 3,
          borderRadius:  20,
          borderSkipped: false
        }
      },
      layout: {
        padding: {
          top: 10,
          bottom: 15
        }
      }
    })
  };

  const pieData = {
    labels: ByOUData?.listWareHouseIniByMonthVM?.map((item) => item.monthName),
    datasets: [
      {
        data: ByOUData?.listWareHouseIniByMonthVM?.map((item) => item.countOfInitiative),
        backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF"]
      }
    ]
  };
  
  return (Graph?.listWareHouseIniByStatusEntity?.length > 0 && (
    // Accordion Section Added By Madhuri.K
    <Accordion className="chartAccordion mb-3">
      <Accordion.Item eventKey="0">
        <Accordion.Header>View Charts</Accordion.Header>
        <Accordion.Body>
          <Row className="gx-3 gy-3">
            <Col md={4}>
              <Card className="h-100 custom-highlight-card">
                <Card.Header className="txt_card1">By Status</Card.Header>
                {/* <Card.Body
                  className="graphSection"
                  style={{ display: "flex", justifyContent: "center" }}
                >
                  <Bar data={orgUnitBarData} options={barOptions} />
                </Card.Body> */}
                <Card.Body className="graphSection">
                  <Bar data={orgUnitBarData} options={dynamicBarOptions} />
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="h-100">
                <Card.Header>Top Nature of Initiatives</Card.Header>
                {/* Style added By Madhuri.K On 14-Nov-2024 */}
                <Card.Body className="graphSection">
                  <div className="topIniDiv">
                    {topNaturesData?.map((item, index) => (
                      <InitiativeProgress
                        key={index}
                        nature={item.nature}
                        count={item.count}
                        progressColor={item?.progressColor}
                      />
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="h-100">
                <Card.Header>Initiatives by Month</Card.Header>
                {/* Style added By Madhuri.K On 14-Nov-2024 */}
                <Card.Body
                  className="graphSection"
                  style={{ display: "flex", justifyContent: "center" }}
                >
                  <Pie data={pieData} />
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
