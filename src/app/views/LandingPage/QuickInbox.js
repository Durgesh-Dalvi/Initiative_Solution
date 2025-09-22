import React from "react";
import { Stack, Text } from "@fluentui/react";
import { PolarArea } from "react-chartjs-2";
import { Chart as ChartJS, RadialLinearScale, ArcElement, Tooltip, Legend } from "chart.js";
 //  Added By Madhuri.K on 22-04-2025
import { mergeStyles } from '@fluentui/react';
 // Code Added By Madhuri.K on 22-04-2025
const stackItemHoverStyle = mergeStyles({
  // padding: ,
  borderRadius: 8,
  transition: 'box-shadow 0.3s ease, transform 0.2s ease',
  selectors: {
    ':hover': {
      boxShadow: '0 4px 12px rgba(63, 145, 231, 0.6)', // light blue shadow
      transform: 'scale(1.02)',
      cursor: 'pointer',
    },
  },
});
// Register Chart.js components
ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend);

const QuickInbox = ({ qinbox }) => {
  console.log("qinbox", qinbox);

  // Extracting labels and data from qinbox.listLandingDBQinbox
  const labels = qinbox?.listLandingDBQinbox?.map((item) => item.natureofDemand) || [];
  const data = qinbox?.listLandingDBQinbox?.map((item) => item.countOfInitiative) || [];

  const polarAreaChartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: [
           // Colors Added By Madhuri.K on 22-04-2025
          "rgba(241, 74, 155, 0.6)", // Light red with transparency
          "rgba(32, 169, 227, 0.6)", // Blue with transparency
          "rgba(246, 242, 18, 0.6)", // Yellow with transparency
          "rgba(36, 227, 160, 0.6)" // Teal with transparency
        ],
        borderWidth: 1,
        borderColor: [
          "rgba(248, 215, 218, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)"
        ]
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom"
      },
      tooltip: {
        enabled: true
      }
    },
    scales: {
      r: {
        ticks: {
          display: true,
          backdropColor: "transparent",
          color: "#000", // Makes the ticks stand out
          z: 1,
          font: {
            size: 14
          },
          padding: 10
        },
        grid: {
          circular: true, // Keeps grid circular
          color: "#ccc" // Light grey for better visibility
        },
        angleLines: {
          color: "#999" // Slightly darker for better contrast with chart colors
        }
      }
    }
  };

  return (
     // ID Added By Madhuri.K on 22-04-2025
    <Stack id="custom-move-style"
      styles={{
        root: {
           // Style commented By Added By Madhuri.K on 22-04-2025
          // backgroundColor: "white",
          padding: "16px",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
          flex: 1
        }
      }} 
       // Class Added By Madhuri.K on 22-04-2025
      className={stackItemHoverStyle}
    >
      <Text variant="medium" styles={{ root: { fontWeight: "bold", marginBottom: "16px" } }}>
        Quick Glance (Nature of Initiative)
      </Text>
      <div style={{ width: "100%", height: "400px" }}>
        <PolarArea data={polarAreaChartData} options={options} />
      </div>
    </Stack>
  );
};

export default QuickInbox;
