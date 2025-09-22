import React from "react";
import { Stack, Text } from "@fluentui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleNotch,
  faInbox,
  faPause,
  faClock,
  faPlaneSlash
} from "@fortawesome/free-solid-svg-icons";
 // Added By Madhuri.K on 22-04-2025
import { mergeStyles } from '@fluentui/react';
 // Added By Madhuri.K on 22-04-2025
const stackItemHoverStyle = mergeStyles({
  padding: 4,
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
const StatisticsCard = ({ userProfileData }) => {
  console.log("userProfileData", userProfileData);

  return (
    <Stack
      styles={{
        root: {
           // Style Added By Madhuri.K on 22-04-2025
          backgroundColor: "transparent",
          padding: "10px",
          marginTop: "10px",
          borderRadius: "8px",
          // boxShadow: "0 4px 8px rgba(130, 128, 128, 0.1)",
          width: "100%",
          boxSizing: "border-box",
          "@media (max-width: 768px)": {
            // Adjust padding for smaller screens
            padding: "8px"
          }
        }
      }}
    >
       {/* Commented and Code Added By Madhuri.K on 22-04-2025 */}
      {/* <Text variant="medium" styles={{ root: { fontWeight: "bold", marginBottom: "16px" } }}>
        <FontAwesomeIcon icon={faCircleNotch} /> Statistics{" "}
        <span style={{ color: "#6c757d" }}>(past 30 days)</span>
      </Text> */}

      <Stack
        horizontal
        wrap
        tokens={{ childrenGap: 20 }}
        styles={{ root: { textAlign: "center" } }}
      >
{/* Statistics */}
{/* ..Code Added By Madhuri.K on 22-04-2025 */}
        <Stack.Item grow>
          <Stack
            styles={{
              root: {
                backgroundColor: "white",
                padding: "16px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                boxSizing: "border-box",
                flex: 1,
                "@media (max-width: 768px)": {
                  // Make cards full-width on small screens
                  width: "100%",
                  marginBottom: "10px"
                }
              }
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >

              {/* <Text variant="large" styles={{ root: { fontWeight: "bold" } }}>
                {userProfileData?.inbox}
              </Text> */}
              <Text variant="medium" styles={{ root: { fontWeight: "bold", marginBottom: "16px" } }}>
                <FontAwesomeIcon icon={faCircleNotch} /> Statistics{" "}
                <span style={{ color: "#6c757d" }}>(past 30 days)</span>
              </Text>
              {/* <Text variant="small" styles={{ root: { color: "#6c757d" } }}>
                Inbox
              </Text> */}
            </Stack>
          </Stack>
        </Stack.Item>
        {/* Inbox */}
        <Stack.Item grow className={stackItemHoverStyle}>
          <Stack
            styles={{
              root: {
                backgroundColor: "white",
                padding: "16px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                boxSizing: "border-box",
                flex: 1,
                "@media (max-width: 768px)": {
                  // Make cards full-width on small screens
                  width: "100%",
                  marginBottom: "10px"
                }
              }
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >
              <FontAwesomeIcon
                icon={faInbox}
                className="box_icon"
                style={{ fontSize: "18px", color: "#0bcd4e", backgroundColor: "#0bcd4e2e", borderRadius: "10px", padding: "5px" }}
              />

              <Text variant="large" styles={{ root: { fontWeight: "bold", color: "#0bcd4e" } }}>
                {userProfileData?.inbox}
              </Text>
              {/* <Text variant="small" styles={{ root: { color: "#6c757d" } }}> */}
              <Text styles={{ root: { color: "#0bcd4e" , fontSize: "14px" , fontWeight:500} }}>
                Inbox
              </Text>
            </Stack>
          </Stack>
        </Stack.Item>

        {/* Draft */}
       {/* Class Added By Madhuri.K on 22-04-2025 */}
        <Stack.Item grow className={stackItemHoverStyle}>
          <Stack
            styles={{
              root: {
                backgroundColor: "white",
                padding: "16px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                boxSizing: "border-box",
                flex: 1,
                "@media (max-width: 768px)": {
                  // Make cards full-width on small screens
                  width: "100%",
                  marginBottom: "10px"
                }
              }
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >
              <FontAwesomeIcon icon={faPause} 
                              style={{ fontSize: "18px", color: "#ff8d0c", backgroundColor: "#ff8d0c33", borderRadius: "10px", padding: "5px" }} />
              <Text variant="large" styles={{ root: { fontWeight: "bold", color: "#ff8d0c" } }}>
                {userProfileData?.draft}
              </Text>
              {/* <Text variant="small" styles={{ root: { color: "#6c757d" } }}> */}
           {/* Commented and Code Added By Madhuri.K on 22-04-2025 */}
              <Text styles={{ root: { color: "#ff8d0c" , fontSize: "14px" , fontWeight:500} }}>
                Draft
              </Text>
            </Stack>
          </Stack>
        </Stack.Item>

        {/* Watchlist */}
        {/* Code Added By Madhuri.K on 22-04-2025 */}
        <Stack.Item grow className={stackItemHoverStyle}>
          <Stack
            styles={{
              root: {
                backgroundColor: "white",
                padding: "16px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                boxSizing: "border-box",
                flex: 1,
                "@media (max-width: 768px)": {
                  // Make cards full-width on small screens
                  width: "100%",
                  marginBottom: "10px"
                }
              }
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >
             {/* Code Added By Madhuri.K on 22-04-2025 */}
              <FontAwesomeIcon icon={faClock} 
                              style={{ fontSize: "18px", color: "#0078d4", backgroundColor: "#c5eaf8", borderRadius: "10px", padding: "5px" }} />
              <Text variant="large" styles={{ root: { fontWeight: "bold", color: "#0078d4" } }}>
                {userProfileData?.watchList}
              </Text>
               {/* Commented and Code Added By Madhuri.K on 22-04-2025 */}
              {/* <Text variant="small" styles={{ root: { color: "#6c757d" } }}> */}
              <Text styles={{ root: { color: "#0078d4" , fontSize: "14px" , fontWeight:500} }}>
                Watchlist
              </Text>
            </Stack>
          </Stack>
        </Stack.Item>

        {/* Ageing */}
        {/* Class Added By Madhuri.K on 22-04-2025 */}
        <Stack.Item grow className={stackItemHoverStyle}>
          <Stack
            styles={{
              root: {
                backgroundColor: "white",
                padding: "16px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                boxSizing: "border-box",
                flex: 1,
                "@media (max-width: 768px)": {
                  // Make cards full-width on small screens
                  width: "100%"
                }
              }
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >
              <FontAwesomeIcon icon={faPlaneSlash} 
                              style={{ fontSize: "18px", color: "#f52d2d", backgroundColor: "rgb(255 225 225)", borderRadius: "10px", padding: "5px" }}/>
              <Text variant="large" styles={{ root: { fontWeight: "bold", color: "#f52d2d" } }}>
                {userProfileData?.ageing}
              </Text>
              {/* <Text variant="small" styles={{ root: { color: "#6c757d" } }}> */}
              {/* Commented and Code Added By Madhuri.K on 22-04-2025 */}
              <Text styles={{ root: { color: "#f52d2d" , fontSize: "14px" , fontWeight:500} }}>
                Ageing
              </Text>
            </Stack>
          </Stack>
        </Stack.Item>
      </Stack>
    </Stack>
  );
};

export default StatisticsCard;
