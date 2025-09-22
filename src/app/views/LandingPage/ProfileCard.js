import React from "react";
import { Stack, Text, Persona, PersonaSize } from "@fluentui/react";
import { Carousel } from "react-bootstrap";
import NotificationsIcon from "@mui/icons-material/Notifications";
import CommentIcon from "@mui/icons-material/Comment";
import FlagIcon from "@mui/icons-material/Flag";
import "bootstrap/dist/css/bootstrap.min.css";
//Added By Madhuri.K on 22-04-2025
import { mergeStyles } from "@fluentui/react";
// Code Added By Madhuri.K on 22-04-2025
const stackItemHoverStyle = mergeStyles({
  padding: "19px 14px",
  marginTop: "7px",
  borderRadius: 8,
  transition: "box-shadow 0.3s ease, transform 0.2s ease",
  selectors: {
    ":hover": {
      boxShadow: "0 4px 12px rgba(63, 145, 231, 0.6)", // light blue shadow
      transform: "scale(1.02)",
      cursor: "pointer",
    },
  },
});
// Function to map typeID to icon and bannerColor
const getIconAndColor = (typeID) => {
  switch (typeID) {
    case 3:
    case 5:
      // Style Added By Madhuri.K on 22-04-2025
      return {
        icon: (
          <NotificationsIcon
            style={{
              color: "#ffc107",
              border: "solid 1px rgb(254, 205, 57)",
              padding: "3px",
            }}
          />
        ),
        bannerColor: "#ff748047",
      };
    case 4:
      // Style Added By Madhuri.K on 22-04-2025
      return {
        icon: (
          <FlagIcon
            style={{
              color: "#fe5c5c",
              border: "solid 1px #fe5c5c",
              padding: "3px",
            }}
          />
        ),
        bannerColor: "rgb(253 136 147 / 37%)",
      };
    case 1:
    case 2:
      // Style Added By Madhuri.K on 22-04-2025
      return {
        icon: (
          <CommentIcon
            style={{
              color: "#ffc107",
              border: "solid 1px rgb(254, 205, 57)",
              padding: "3px",
            }}
          />
        ),
        bannerColor: "rgb(255 241 197 / 97%)",
      };
    default:
      // Style Added By Madhuri.K on 22-04-2025
      return {
        icon: (
          <NotificationsIcon
            style={{
              color: "#ffc107",
              border: "solid 1px rgb(254, 205, 57)",
              padding: "3px",
            }}
          />
        ),
        bannerColor: "#e2e3e5a",
      };
  }
};

const ProfileCard = ({ usermessage }) => {
  const storedImage = sessionStorage.getItem("UserProfilePic");
  const carouselItems = usermessage?.listLandingDBMessage?.map((message) => {
    const { icon, bannerColor } = getIconAndColor(message.typeID);
    return {
      title: message.typeDescription,
      text: message.content.replace(/<br\s*\/?>/gi, "\n"),
      icon,
      bannerColor,
    };
  });

  const user = JSON.parse(sessionStorage.getItem("user"));
  console.log("user", user);

  return (
    <Stack
      horizontal
      verticalAlign="center"
      tokens={{ childrenGap: 20 }}
      styles={{
        root: {
          padding: "22px 17px",
          marginTop: "7px",
          backgroundColor: "white",
          padding: "16px",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
          flexDirection: "row",
          "@media (max-width: 768px)": {
            flexDirection: "column",
            textAlign: "center",
          },
        },
      }}
      // Class Added By Madhuri.K on 22-04-2025
      className={stackItemHoverStyle}
    >
      <Persona
        text={user?.employeeName}
        secondaryText={user?.department}
        size={PersonaSize.size72}
        imageUrl={storedImage}
        imageAlt="User"
        styles={{
          primaryText: { display: "none" },
          secondaryText: { display: "none" },
          root: {
            "@media (max-width: 768px)": {
              alignSelf: "center",
            },
          },
        }}
      />
      <Stack styles={{ root: { flex: 1 } }}>
        <Text styles={{ root: { fontSize: 20, fontWeight: 600 } }}>
          Welcome {user?.employeeName},
        </Text>
        <Text
          styles={{ root: { color: "#6c757d", fontSize: 15, fontWeight: 400 } }}
        >
          {/* Have a Wonderful Day! */}
          {/* Commented By Madhuri.K on 17-06-2025 */}
          Wishing you a fantastic day ahead!
        </Text>
      </Stack>
      <Stack
        verticalAlign="center"
        horizontalAlign="center" // Center-align carousel horizontally
        styles={{
          root: {
            flex: 1,
            display: "flex",
            justifyContent: "center", // Center horizontally
            alignItems: "center", // Center vertically
            textAlign: "center",
            "@media (max-width: 768px)": {
              textAlign: "center",
              marginTop: "16px",
            },
          },
        }}
      >
        <div className="mt-2">
          <Carousel
            indicators={false}
            controls={false}
            interval={5000}
            // Style Added By Madhuri.K on 22-04-2025
            style={{ height: "100%", width: "100%" }} // Fixed height and full width
          >
            {carouselItems?.map((item, index) => (
              <Carousel.Item key={index}>
                <Stack
                  verticalAlign="center"
                  tokens={{ childrenGap: 10 }}
                  styles={{
                    root: {
                      backgroundColor: item.bannerColor,
                      padding: "10px",
                      borderRadius: "8px",
                      boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                      height: "100%", // Ensure the item takes up full carousel height
                      display: "flex",
                      justifyContent: "center", // Vertically center content
                      alignItems: "center", // Horizontally center content
                    },
                  }}
                >
                  <Stack
                    horizontal
                    verticalAlign="center"
                    horizontalAlign="center"
                    tokens={{ childrenGap: 10 }}
                  >
                    {item.icon}
                    <Text variant="large" styles={{ root: { color: "black" } }}>
                      {item.title}
                    </Text>
                  </Stack>
                  <Text
                    variant="small"
                    styles={{
                      root: {
                        color: "black",
                        marginTop: "8px",
                        textAlign: "center",
                      },
                    }}
                  >
                    {item.text}
                  </Text>
                </Stack>
              </Carousel.Item>
            ))}
          </Carousel>
        </div>
      </Stack>
    </Stack>
  );
};

export default ProfileCard;
