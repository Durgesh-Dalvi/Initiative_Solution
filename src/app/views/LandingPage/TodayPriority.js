import React from "react";
import { Stack, Text } from "@fluentui/react";
import NotificationsIcon from "@mui/icons-material/Notifications";
import CommentIcon from "@mui/icons-material/Comment";
import FlagIcon from "@mui/icons-material/Flag";
import { Carousel } from "react-bootstrap"; // Import Carousel from react-bootstrap
import "./TodayPriority.css";
// Commented and Code Added By Madhuri.K on 22-04-2025
import { mergeStyles } from '@fluentui/react';
// Commented and Code Added By Madhuri.K on 22-04-2025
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
const TodayPriority = ({ tPriority }) => {
  console.log("tPriority", tPriority);

  const priorityItems = tPriority?.listLandingDBTPriority?.map((item) => ({
    title: item.type, // Using 'type' for the title
    description: item.content, // Using 'content' for the description
    initiative: item.initiative, // Including 'initiative' for more context
    status: item.status, // Including 'status'
    color: "#007bff",
    backgroundColor: getBackgroundColor(item.type),
    IconComponent: getIconComponent(item.type)
  }));
      // Added By Madhuri.K on 24-06-2025
const isEmpty = !priorityItems || priorityItems.length === 0;

  function getBackgroundColor(type) {
    switch (type) {
      case "Risk":
        return "#f8d7da"; // Light red
      case "Action":
        return "#fff3cd"; // Light yellow
      case "Initiative":
        return "#d4edda"; // Light green
      default:
        return "#f1f1f1"; // Light grey
    }
  }

  function getIconComponent(type) {
    switch (type) {
      case "Action": // Example type for Notification
        return NotificationsIcon;
      case "Risk": // Example type for Flag
        return FlagIcon;
      case "Initiative": // Example type for Comment
        return CommentIcon;
      default:
        return null; // Or return a default icon if needed
    }
  }

  // Helper to split the items into groups of 3 for the carousel slides
  const chunkArray = (arr, size) => {
    const result = [];
    for (let i = 0; i < arr?.length; i += size) {
      result.push(arr.slice(i, i + size));
    }
    return result;
  };

  const priorityItemGroups = chunkArray(priorityItems, 3); // Group the priority items into groups of 3

  return (
    <Stack tokens={{ childrenGap: 10 }}>
      {/* ID Added By Madhuri.K on 22-04-2025 */}
      <Stack id="custom-move-style"
        styles={{
          root: {
            // Commented By Madhuri.K on 22-04-2025
            // backgroundColor: "white",
            padding: "16px",
            borderRadius: "8px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            flex: 1,
            
          }
        }} 
        // Added By Madhuri.K on 22-04-2025
        className={stackItemHoverStyle}
      >
        <Text variant="medium" styles={{ root: { fontWeight: "bold", marginBottom: "16px" } }}>
          Today's Priority
        </Text>
             {/* Added By Madhuri.K on 24-06-2025 */}
{isEmpty ? (
  <Text variant="small" styles={{ root: { color: "#6c757d" } }}>
    No priorities for today
  </Text>
) : (
        <Carousel indicators={false} interval={3000} controls={true} prevIcon={null} nextIcon={null}>
          {/* Iterate over the grouped items */}
          {/* Commented and Code Added By Madhuri.K on 22-04-2025 */}
          {priorityItemGroups.map((group, groupIndex) => (
            <Carousel.Item key={groupIndex} className={stackItemHoverStyle}>
              <Stack tokens={{ childrenGap: 10 }} >
                {/* Stack 3 cards vertically */}
                {group.map((item, index) => (
                  <Stack
                    key={index}
                    horizontal={false} // Ensure stacking vertically
                    verticalAlign="center"
                    tokens={{ childrenGap: 10 }}
                    styles={{
                      root: {
                        backgroundColor: item.backgroundColor,
                        padding: "16px",
                        borderRadius: "8px",
                        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                        minWidth: "250px",
                        // height: "120px"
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
)}
      </Stack>
    </Stack>
  );
};

export default TodayPriority;
