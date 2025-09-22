import React from "react";
import { Stack, Text } from "@fluentui/react";
import NotificationsIcon from "@mui/icons-material/Notifications";
import CommentIcon from "@mui/icons-material/Comment";
import FlagIcon from "@mui/icons-material/Flag";
import { Carousel } from "react-bootstrap"; 
import "../TodayPriority.css";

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
const TodayPriorityMobile = ({ tPriority }) => {
  console.log("tPriority", tPriority);

  const priorityItems = tPriority?.listLandingDBTPriority?.map((item) => ({
    title: item.type, 
    description: item.content, 
    initiative: item.initiative, 
    status: item.status, 
    color: "#007bff",
    backgroundColor: getBackgroundColor(item.type),
    IconComponent: getIconComponent(item.type)
  }));

  function getBackgroundColor(type) {
    switch (type) {
      case "Risk":
        return "#f8d7da"; 
      case "Action":
        return "#fff3cd"; 
      case "Initiative":
        return "#d4edda"; 
      default:
        return "#f1f1f1"; 
    }
  }

  function getIconComponent(type) {
    switch (type) {
      case "Action": 
        return NotificationsIcon;
      case "Risk": 
        return FlagIcon;
      case "Initiative": 
        return CommentIcon;
      default:
        return null; 
    }
  }

  const chunkArray = (arr, size) => {
    const result = [];
    for (let i = 0; i < arr?.length; i += size) {
      result.push(arr.slice(i, i + size));
    }
    return result;
  };

  const priorityItemGroups = chunkArray(priorityItems, 3); 

  return (
    <Stack tokens={{ childrenGap: 10 }}>
      {}
      <Stack id=""
        styles={{
          root: {

            padding: "16px",
            borderRadius: "8px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            flex: 1,

          }
        }} 

        className={stackItemHoverStyle}
      >
        <Text variant="medium" styles={{ root: { fontWeight: "bold", marginBottom: "16px" } }}>
          Today's Priority
        </Text>

        <Carousel indicators={false} interval={3000} controls={true} prevIcon={null} nextIcon={null}>
          {}
          {}
          {priorityItemGroups.map((group, groupIndex) => (
            <Carousel.Item key={groupIndex} className={stackItemHoverStyle}>
              <Stack tokens={{ childrenGap: 10 }} >
                {}
                {group.map((item, index) => (
                  <Stack
                    key={index}
                    horizontal={false} 
                    verticalAlign="center"
                    tokens={{ childrenGap: 10 }}
                    styles={{
                      root: {
                        backgroundColor: item.backgroundColor,
                        padding: "16px",
                        borderRadius: "8px",
                        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                        minWidth: "250px",

                      }
                    }}
                  >
                    <Stack horizontal tokens={{ childrenGap: 8 }} verticalAlign="center">
                      {item.IconComponent && (
                        <item.IconComponent style={{ color: "#ffc107", fontSize: 23 }} />
                      )}
                      <Text variant="medium" styles={{ root: { color: item.color } }}>
                        {item.title}
                      </Text>
                    </Stack>
                    <Stack>
                      {item.description.split(",").map((line, idx) => (
                        <Text key={idx} variant="small" styles={{ root: { color: "#6c757d" } }}>
                          {line.trim()}
                        </Text>
                      ))}

                      <Text variant="small" styles={{ root: { color: "#6c757d" } }}>
                        Initiative -  {item.initiative} | Status: {item.status}
                      </Text>
                    </Stack>

                  </Stack>
                ))}
              </Stack>
            </Carousel.Item>
          ))}
        </Carousel>
      </Stack>
    </Stack>
  );
};

export default TodayPriorityMobile;