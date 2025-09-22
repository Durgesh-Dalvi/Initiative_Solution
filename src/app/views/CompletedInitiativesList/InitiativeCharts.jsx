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
      {/* Class Added By Madhuri.K on 19-05-2025 */}
      <div className="col-sm-6 pe-0 ps-0">
        <ProgressBar now={progressValue} label={`${count}`} style={{ height: "20px" }} 
         className="custom-progress"/>
      </div>
    </div>
  );
};
{/* Commented By Madhuri.K on 19-05-2025 */}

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
//       // text: "By Organization Unit"
//     }
//   },
//   scales: {
//     x: {
//       title: {
//         display: true,
//         text: "Initiatives", // Label for X-axis
       
//       },
//       ticks: {
//         // Ensure ticks are whole numbers
//         callback: function (value) {
//           return Number.isInteger(value) ? value : Math.round(value); // Round to the nearest whole number
//         },
//         stepSize: 1, // Set step size to 1 for whole numbers
//         beginAtZero: true, // Ensure the axis starts from 0
//         min: 0, // Set the minimum value for the x-axis to be 0
//         color: "#7008d6", // X-axis labels color
//       }
//     },
//     y: {
//       title: {
//         display: true,
//         text: "Organization Unit" // Label for Y-axis
//       },
//       ticks: {
//         color: "#7008d6", // Y-axis labels color
//         font: {
//           size: 12 // Font size for Y-axis labels
//         }
//       },
//     }
//   }
// };
const barOptions = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      // position: "top",
      labels: {
        color: "#444" // Legend label color
      }
    },
    title: {
      display: true,
    }
  },
  scales: {
    x: {
      title: {
        display: true,
        text: "Initiatives",
        color: "#1c6de4e8", // X-axis title color (red)
        font: {
          size: 14,
          weight: "bold"
        }
      },
      ticks: {
        color: "#5c60e0e8", // X-axis labels (orange)
        beginAtZero: true,
        stepSize: 1,
        callback: function (value) {
          return Math.round(value);
        }
      }
    },
    y: {
      title: {
        display: true,
        text: "Organization Unit",
        color: "#2980b9", // Y-axis title color (blue)
        font: {
          size: 14,
          weight: "bold"
        }
      },
      ticks: {
        color: "#1c6de4e8" // Y-axis labels (green)
      }
    }
  },
  // elements: {
  //   bar: {
  //     barThickness: 5,      // Fixed bar height for all bars
  //     maxBarThickness: 5,   // Prevent oversized bar if only one
  //     borderRadius: 20,
  //     borderSkipped: false
  //   }
  // },
  // layout: {
  //   padding: {
  //     top: 20,
  //     bottom: 20
  //   }
  // }
};




const InitiativeCharts = ({ Graph, NOIData, ByOUData }) => {
  console.log("Graph-cc4", Graph, NOIData, ByOUData);
  // Replacing dummy data with actual data
  const topNaturesData = NOIData?.listCompletedIniByNOIEntity?.map((item) => ({
    nature: item?.natureofDemand,
    count: item?.countOfInitiative,
    progressColor: "#28a745" // Customize colors as needed
  }));
  console.log("Graph-cc12", topNaturesData);

  const orgUnitBarData = {
    labels: Graph?.listCompletedIniByOUEntity?.map((item) => item.location),
    datasets: [
      {
        label: "Completed Initiatives",
        data: Graph?.listCompletedIniByOUEntity?.map((item) => item.countOfInitiative),
        // backgroundColor: "rgba(75,192,192,0.6)"
        backgroundColor: [
          "#cfe1fb", // Bengaluru
          "#acc8f2", // Chennai
          "#7eacf2", // London
          "#488bf3", // New York
          "#1563dc"  // Pune
        ],
        borderRadius: 20,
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
          text: "Organization Unit",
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
          barThickness: 5,
          maxBarThickness: 5,
          borderRadius: 20,
          borderSkipped: false
        }
      },
      layout: {
        padding: {
          top: 20,
          bottom: 20
        }
      }
    })
  };

  const pieData = {
    labels: ByOUData?.listCompletedIniByConvertedToEntity?.map((item) => item.convertedTo ?? 'N/A'),
    datasets: [
      {
        data: ByOUData?.listCompletedIniByConvertedToEntity?.map((item) => item.countOfInitiative),
        backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF"]
      }
    ]
  };
  
  return (Graph?.listCompletedIniByOUEntity?.length > 0 && (
    <Accordion className="chartAccordion mb-3">
      <Accordion.Item eventKey="0">
        <Accordion.Header>View Charts</Accordion.Header>
        <Accordion.Body>
          <Row className="gx-3 gy-3">
            <Col md={4}>
            {/* Class Added By Madhuri.K on 19-05-2025 */}
              <Card className="h-100 custom-highlight-card">
                <Card.Header className="txt_card1">By Organization Unit</Card.Header>
                {/* <Card.Body className="graphSection">
                  <Bar data={orgUnitBarData} options={barOptions} />
                </Card.Body> */}
                <Card.Body className="graphSection">
                  <Bar data={orgUnitBarData} options={dynamicBarOptions} />
                </Card.Body>

              </Card>
            </Col>
            <Col md={4}>
            {/* Class Added By Madhuri.K on 19-05-2025 */}
              <Card className="h-100 custom-highlight-card">
                <Card.Header className="text_card2">Top 5 Nature of Initiative</Card.Header>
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
            {/* Class Added By Madhuri.K on 19-05-2025 */}
              <Card className="h-100 custom-highlight-card">
                <Card.Header className="text_card3">Converted to Project / Milestone / Deliverable / Module</Card.Header>
                <Card.Body
                  className="graphSection"
                  style={{ display: "flex", justifyContent: "center" }}
                >
                  {/* Pie chart To Doughnut Added By Madhuri.K on 19-05-2025 */}
                 <Doughnut data={pieData} />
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
