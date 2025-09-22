import React from "react";
import { Stack, Text, Persona, PersonaSize } from "@fluentui/react";
import { Carousel } from "react-bootstrap";
import NotificationsIcon from "@mui/icons-material/Notifications";
import CommentIcon from "@mui/icons-material/Comment";
import FlagIcon from "@mui/icons-material/Flag";
import "bootstrap/dist/css/bootstrap.min.css";

import { mergeStyles } from "@fluentui/react";

const stackItemHoverStyle = mergeStyles({
  padding: "19px 14px",
  marginTop: "7px",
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

const getIconAndColor = (typeID) => {
  switch (typeID) {
    case 3:
    case 5:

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
        bannerColor: "#fff5d675",
      };
    case 4:

      return {
        icon: (
          <FlagIcon
            style={{
              color: "#ffc107",
              border: "solid 1px rgb(254, 205, 57)",
              padding: "3px",
            }}
          />
        ),
        bannerColor: "#f8d7da47",
      };
    case 1:
    case 2:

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
        bannerColor: "#d4edda30",
      };
    default:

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

const ProfileCardMobile = ({ usermessage }) => {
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

    styles={{
      root: {
        padding: "16px",
        marginTop: "7px",
        backgroundColor: "white",
        borderRadius: "8px",
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
        flexDirection: "row",
        alignItems: "center", 
        "@media (max-width: 768px)": {
          flexDirection: "column",
          textAlign: "center",
          padding: 'auto',
          gap: "0.5rem", 
        },
      },
    }}
    className={stackItemHoverStyle}
  >
    {}
    <Stack
      styles={{
        root: {
          flexShrink: 0, 
          "@media (max-width: 768px)": {
            alignItems: "center",
            display: "block"
          },
        }
      }}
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
              alignItems: "center",
              display: "block"
            },
          },
        }}
      />
    </Stack>

    {}
    <Stack 
      verticalAlign="center"
      horizontalAlign="center"
      styles={{ 
        root: { 
          flex: 1, 
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          "@media (max-width: 768px)": {
            marginLeft: "0",
          },
        } 
      }}
    >
      <Text styles={{ root: { fontSize: "1rem", fontWeight: 600, margin: 0 } }}>
        Welcome {user?.employeeName},
      </Text>
      <Text
        styles={{ 
          root: { 
            color: "#6c757d", 
            fontSize: 15, 
            fontWeight: 400,
            margin: 0,

          } 
        }}
      >
        Have a Wonderful Day!
      </Text>
    </Stack>

    {}
    <Stack
      verticalAlign="center"
      horizontalAlign="center"
      styles={{
        root: {
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          "@media (max-width: 768px)": {
            textAlign: "center",
            marginLeft: "0",
            width: "100%",
          },
        },
      }}
    >
      <div style={{ width: "100%", maxWidth: "300px" }}>
        <Carousel
          indicators={false}
          controls={false}
          interval={5000}
          style={{ 
            height: "120px", 
            width: "100%"
          }}
        >
          {carouselItems?.map((item, index) => (
            <Carousel.Item key={index}>
              <Stack
                verticalAlign="center"
                horizontalAlign="center"
                tokens={{ childrenGap: 8 }}
                styles={{
                  root: {
                    backgroundColor: item.bannerColor,
                    padding: "12px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    textAlign: "center",
                  },
                }}
              >
                <Stack
                  horizontal
                  verticalAlign="center"
                  horizontalAlign="center"
                  tokens={{ childrenGap: 8 }}
                  styles={{
                    root: {
                      justifyContent: "center",
                      alignItems: "center",
                    }
                  }}
                >
                  {item.icon}
                  <Text 
                    variant="large" 
                    styles={{ 
                      root: { 
                        color: "black",
                        margin: 0,
                        textAlign: "center"
                      } 
                    }}
                  >
                    {item.title}
                  </Text>
                </Stack>
                <Text
                  variant="small"
                  styles={{
                    root: {
                      color: "black",
                      marginTop: "4px",
                      textAlign: "center",
                      margin: 0,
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

export default ProfileCardMobile;