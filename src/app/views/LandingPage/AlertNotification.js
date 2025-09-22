import React from "react";
import { Stack, Text } from "@fluentui/react";
import { Carousel } from "react-bootstrap";
import NotificationsIcon from "@mui/icons-material/Notifications";
import CommentIcon from "@mui/icons-material/Comment";
import FlagIcon from "@mui/icons-material/Flag";
import "./AlertNotification.css";
// Import By Madhuri.K on 22-04-2025
import { mergeStyles } from '@fluentui/react';
// Added By Madhuri.K on 22-04-2025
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

const AlertNotification = ({ alertNot }) => {
  console.log("alertNot", alertNot);
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date)) return ""; // handle invalid date
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const notifications =
    alertNot?.landingDBAlertNot?.map((item) => ({
      title: ` ${item.typeDescription}`,
      description: item.initiative ? item.initiative : "No initiative associated",
      // date: item.date ? item.date : "No date available",
      // Code Added By Madhuri.Kon 07-04-2025
      date:
        ["Alert", "Flag"].includes(item.alertType)
          ? `Due Date : ${item.dueDate ? formatDate(item.dueDate) : "No date available"}`
          : item.dueDate ? formatDate(item.dueDate) : "",


      color: getColor(item.alertType),
      backgroundColor: getBackgroundColor(item.alertType),
      IconComponent: getIconComponent(item.alertType)
    })) || [];
    // Added By Madhuri.K on 24-06-2025
const isEmpty = !notifications || notifications.length === 0;
  function getColor(alertType) {
    switch (alertType) {
      case "Alert":
        return "#dc3545";
      case "Flag":
        return "#ffc107";
      case "Comment":
        return "#28a745";
      default:
        return "#6c757d";
    }
  }

  function getBackgroundColor(alertType) {
    switch (alertType) {
      case "Alert":
        // Commented and Code Added By Madhuri.K on 22-04-2025
        // return "#f8d7da";
        return "#fff5d675";
      case "Flag":
        // Commented and Code Added By Madhuri.K on 22-04-2025
        // return "#fff3cd";
        return "#fff5d675";
      case "Comment":
        return "#d4edda";
      default:
        return "#f1f1f1";
    }
  }

  function getIconComponent(alertType) {
    switch (alertType) {
      case "Alert":
        return NotificationsIcon;
      case "Flag":
        return FlagIcon;
      case "Comment":
        return CommentIcon;
      default:
        return null; // You can return a default icon or null
    }
  }

  return (
    // Class Added By Madhuri.K on 22-04-2025
    <Stack className={stackItemHoverStyle}
      tokens={{ childrenGap: 20 }}
      styles={{
        root: {
          flex: 1,
          backgroundColor: "white",
          // Commented and Code Added By Madhuri.K on 22-04-2025
          // padding: "23px",
          padding: "12px",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
          "@media (max-width: 768px)": {
            padding: "12px"
          }
        }
      }}
    >
      {/* // Commented and Code Added By Madhuri.K on 22-04-2025 */}
      {/* <Text variant="large" styles={{ root: { fontWeight: "bold", marginBottom: "10px" } }}> */}
      <Text styles={{ root: { fontWeight: "bold", marginBottom: "1px", fontSize: "16px", color: "rgb(55 115 242)" } }}>
        Alert/Notification
      </Text>
          {/* Added By Madhuri.K on 24-06-2025 */}
      {isEmpty ? (
        <Text variant="small" styles={{ root: { color: "#6c757d" } }}>
          No alert/notification for today
        </Text>
      ) : (
      <Carousel
        indicators={false}
        controls={false}
        interval={3000}
        slide
        pause="hover"
        // Style Added By Madhuri.K on 22-04-2025
        className="vertical-carousel " style={{ marginTop: "1px" }} // Set height to 100% to fill the container
      >
        {notifications.map((notification, index) => (
          // <Carousel.Item key={index} >
          //   <Stack tokens={{ childrenGap: 2 }}>
          //     <Stack
          //       horizontal
          //       verticalAlign="center"
          //       tokens={{ childrenGap: 12 }}
          //       wrap
          //       styles={{
          //         root: {
          //           backgroundColor: notification.backgroundColor,
          //           padding: "0px",
          //           borderRadius: "8px",
          //           boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
          //           "@media (max-width: 768px)": {
          //             padding: "10px",
          //             flexDirection: "column",
          //             alignItems: "flex-start"
          //           }
          //         }
          //       }}
          //     >
          //         {/* Style Added By Madhuri.K on 22-04-2025 */}
          //       <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 7 }}>
          //         <notification.IconComponent style={{ color: "#ffc107", fontSize: 20 }} />
          //         <Text  styles={{ root: { color: notification.color, fontSize: 14} }}>
          //         {notification.title}
          //         </Text>
          //       </Stack>
          //       <Text styles={{ root: { color: "#6c757d", fontSize: 13 } }}>
          //       Initiative : {notification.description}
          //       </Text>
          //       <Text
          //         variant="smallPlus"
          //         styles={{
          //           root: {
          //             color: "#6c757d",
          //             marginLeft: "auto",
          //             "@media (max-width: 768px)": {
          //               marginLeft: 0,
          //               marginTop: "8px"
          //             }
          //           }
          //         }}
          //       >
          //         {notification.date}
          //       </Text>
          //     </Stack>
          //   </Stack>
          // </Carousel.Item>
          <Carousel.Item key={index}>
            <Stack tokens={{ childrenGap: 2 }}>
              <Stack
                horizontal
                tokens={{ childrenGap: 12 }}
                wrap
                verticalAlign="center"
                styles={{
                  root: {
                    backgroundColor: notification.backgroundColor,
                    padding: "0px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                    "@media (max-width: 768px)": {
                      padding: "10px",
                      flexDirection: "column",
                      alignItems: "flex-start"
                    }
                  }
                }}
              >
                {/* First row: Icon and Title */}
                <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 7 }} styles={{ root: { paddingLeft: "0.5em" } }}>
                  <notification.IconComponent style={{ color: "#ffc107", fontSize: 20 }} />
                  <Text styles={{ root: { color: notification.color, fontSize: 14 } }}>
                    {notification.title}
                  </Text>
                </Stack>

                {/* Second row: Initiative and Date */}
                <Stack tokens={{ childrenGap: 5 }} styles={{ root: { width: '100%', paddingLeft: "0.5em" } }}>
                  <Text
                    styles={{
                      root: {
                        color: "#6c757d",
                        fontSize: 14,
                        wordBreak: "break-word",
                        whiteSpace: "normal",
                        width: "100%"
                      }
                    }}
                  >
                    Initiative : {notification.description}
                  </Text>
                  <Text
                    variant="smallPlus"
                    styles={{
                      root: {
                        color: "#6c757d",
                        "@media (max-width: 768px)": {
                          marginTop: "8px"
                        }
                      }
                    }}
                  >
                    {notification.date}
                  </Text>
                </Stack>
              </Stack>
            </Stack>
          </Carousel.Item>

        ))}
      </Carousel>
      )}
    </Stack>
  );
};

export default AlertNotification;
