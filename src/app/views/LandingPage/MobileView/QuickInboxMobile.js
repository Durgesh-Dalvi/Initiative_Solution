import React from "react";
import { Stack, Text } from "@fluentui/react";
import { PolarArea } from "react-chartjs-2";
import { Chart as ChartJS, RadialLinearScale, ArcElement, Tooltip, Legend } from "chart.js";

import { mergeStyles } from '@fluentui/react';

const stackItemHoverStyle = mergeStyles({

  borderRadius: 8,
  transition: 'box-shadow 0.3s ease, transform 0.2s ease',
  selectors: {
    ':hover': {
      boxShadow: '0 4px 12px rgba(63, 145, 231, 0.6)', 
      transform: 'scale(1.02)',
      cursor: 'pointer',
    },
  },
});

ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend);

const QuickInboxMobile = ({ qinbox }) => {
  console.log("qinbox", qinbox);

  const labels = qinbox?.listLandingDBQinbox?.map((item) => item.natureofDemand) || [];
  const data = qinbox?.listLandingDBQinbox?.map((item) => item.countOfInitiative) || [];

  const polarAreaChartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: [

          "rgba(241, 74, 155, 0.6)", 
          "rgba(32, 169, 227, 0.6)", 
          "rgba(246, 242, 18, 0.6)", 
          "rgba(36, 227, 160, 0.6)" 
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
          color: "#000", 
          z: 1,
          font: {
            size: 14
          },
          padding: 10
        },
        grid: {
          circular: true, 
          color: "#ccc" 
        },
        angleLines: {
          color: "#999" 
        }
      }
    }
  };

  return (

    <Stack id=""
      styles={{
        root: {

          padding: "16px",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
          flex: 1
        }
      }} 

      className={stackItemHoverStyle}
    >
      <Text variant="medium" styles={{ root: { fontWeight: "bold", marginBottom: "16px" } }}>
        Quick inbox (Nature of Initiative)
      </Text>
      <div style={{ width: "100%", height: "400px" }}>
        <PolarArea data={polarAreaChartData} options={options} />
      </div>
    </Stack>
  );
};

export default QuickInboxMobile;