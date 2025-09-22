import React from "react";
import { Stack, Text } from "@fluentui/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleNotch,
  faInbox,
  faPause,
  faClock,
  faPlaneSlash,
} from "@fortawesome/free-solid-svg-icons";

import { mergeStyles } from "@fluentui/react";

const stackItemHoverStyle = mergeStyles({
  padding: 4,
  borderRadius: 8,
  transition: "box-shadow 0.3s ease, transform 0.2s ease",
  selectors: {
    ":hover": {
      boxShadow: "0 4px 12px rgba(63, 145, 231, 0.6)", 
      transform: "scale(1.02)",
      cursor: "pointer",
    },
  },
});
const StatisticsCardMobile = ({ userProfileData }) => {
  console.log("userProfileData", userProfileData);

  return (
    <Stack
      styles={{
        root: {
          backgroundColor: "transparent",
          padding: "10px",
          marginTop: "10px",
          borderRadius: "8px",

          width: "100%",
          boxSizing: "border-box",
          "@media (max-width: 768px)": {

            padding: "0",
          },
        },
      }}
    >
      <Stack
        horizontal
        wrap

        styles={{ root: { textAlign: "center" } }}
      >
        {}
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

                  width: "100%",
                  marginBottom: "10px",
                },
                "@media (max-width: 320px)": {
                  padding: "0.8rem",
                },
              },
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >
              {}
              <Text
                variant="medium"
                styles={{ root: { fontWeight: "bold", marginBottom: "12px" } }}
              >
                <FontAwesomeIcon icon={faCircleNotch} /> Statistics{" "}
                <span style={{ color: "#6c757d" }}>(past 30 days)</span>
              </Text>
              {}
            </Stack>
          </Stack>
        </Stack.Item>
      </Stack>

      <Stack
        horizontal
        wrap

        styles={{ root: { textAlign: "center" } }}
      >
        {}
        <Stack.Item
          grow
          className={stackItemHoverStyle}
          styles={{
            root: {
              "@media (max-width: 320px)": {
                padding: "4px 4px 4px 0",
              },
            },
          }}
        >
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

                  width: "100%",
                  marginBottom: "10px",
                },
                "@media (max-width: 320px)": {
                  padding: "0.8rem",
                },
              },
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
                style={{
                  fontSize: "18px",
                  color: "#0078d4",
                  backgroundColor: "#c5eaf8",
                  borderRadius: "10px",
                  padding: "5px",
                }}
              />

              <Text variant="large" styles={{ root: { fontWeight: "bold" } }}>
                {userProfileData?.inbox}
              </Text>
              {}
              <Text
                styles={{
                  root: { color: "#6c757d", fontSize: "14px", fontWeight: 500 },
                }}
              >
                Inbox
              </Text>
            </Stack>
          </Stack>
        </Stack.Item>

        {}
        <Stack.Item
          grow
          className={stackItemHoverStyle}
          styles={{
            root: {
              "@media (max-width: 320px)": {
                padding: "4px 0 4px 4px",
              },
            },
          }}
        >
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

                  width: "100%",
                  marginBottom: "10px",
                },
                "@media (max-width: 320px)": {
                  padding: "0.8rem",
                },
              },
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >
              <FontAwesomeIcon
                icon={faPause}
                style={{
                  fontSize: "18px",
                  color: "#0078d4",
                  backgroundColor: "#c5eaf8",
                  borderRadius: "10px",
                  padding: "5px",
                }}
              />
              <Text variant="large" styles={{ root: { fontWeight: "bold" } }}>
                {userProfileData?.draft}
              </Text>
              {}
              {}
              <Text
                styles={{
                  root: { color: "#6c757d", fontSize: "14px", fontWeight: 500 },
                }}
              >
                Draft
              </Text>
            </Stack>
          </Stack>
        </Stack.Item>
      </Stack>

      <Stack
        horizontal
        wrap

        styles={{ root: { textAlign: "center" } }}
      >
        {}
        <Stack.Item
          grow
          className={stackItemHoverStyle}
          styles={{
            root: {
              "@media (max-width: 320px)": {
                padding: "4px 4px 4px 0",
              },
            },
          }}
        >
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

                  width: "100%",
                  marginBottom: "10px",
                },
                "@media (max-width: 320px)": {
                  padding: "0.8rem",
                },
              },
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >
              {}
              <FontAwesomeIcon
                icon={faClock}
                style={{
                  fontSize: "18px",
                  color: "#0078d4",
                  backgroundColor: "#c5eaf8",
                  borderRadius: "10px",
                  padding: "5px",
                }}
              />
              <Text variant="large" styles={{ root: { fontWeight: "bold" } }}>
                {userProfileData?.watchList}
              </Text>
              {}
              {}
              <Text
                styles={{
                  root: { color: "#6c757d", fontSize: "14px", fontWeight: 500 },
                }}
              >
                Watchlist
              </Text>
            </Stack>
          </Stack>
        </Stack.Item>

        {}
        {}
        <Stack.Item
          grow
          className={stackItemHoverStyle}
          styles={{
            root: {
              "@media (max-width: 320px)": {
                padding: "4px 0 4px 4px",
              },
            },
          }}
        >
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

                  width: "100%",
                },
                "@media (max-width: 320px)": {
                  padding: "0.8rem",
                },
              },
            }}
          >
            <Stack
              horizontal
              verticalAlign="center"
              tokens={{ childrenGap: 10 }}
              styles={{ root: { textAlign: "center" } }}
            >
              <FontAwesomeIcon
                icon={faPlaneSlash}
                style={{
                  fontSize: "18px",
                  color: "#0078d4",
                  backgroundColor: "#c5eaf8",
                  borderRadius: "10px",
                  padding: "5px",
                }}
              />
              <Text variant="large" styles={{ root: { fontWeight: "bold" } }}>
                {userProfileData?.ageing}
              </Text>
              {}
              {}
              <Text
                styles={{
                  root: { color: "#6c757d", fontSize: "14px", fontWeight: 500 },
                }}
              >
                Ageing
              </Text>
            </Stack>
          </Stack>
        </Stack.Item>
      </Stack>
    </Stack>
  );
};

export default StatisticsCardMobile;