import React, { useState, useEffect } from "react";
import { Stack, Text } from "@fluentui/react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../MyTimeline.css";
import { Modal, Box, Typography, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Tooltip from "@mui/material/Tooltip";

import { mergeStyles } from "@fluentui/react";

const stackItemHoverStyle = mergeStyles({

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

const getColorCode = (timelineEntry) => {
  if (timelineEntry.isRed) return "#f8d7da";
  if (timelineEntry.isGreen) return "#77e0b6";
  if (timelineEntry.isBlue) return "rgb(173, 216, 248)";
  return null;
};

const tileContent = ({ date, view }, highlightedDates) => {
  if (view === "month") {
    const matchingDate = highlightedDates?.find(
      (d) =>
        d.date.getDate() === date.getDate() &&
        d.date.getMonth() === date.getMonth() &&
        d.date.getFullYear() === date.getFullYear()
    );
    if (matchingDate) {
      return (
        <div className="highlighted-date">
          <div
            className="circle"
            style={{
              backgroundColor: matchingDate.color,
            }}
          >
            {date.getDate()}
          </div>
        </div>
      );
    }
  }
  return null;
};

const tileClassName = ({ date, view }, highlightedDates) => {
  if (view === "month") {
    const matchingDate = highlightedDates?.find(
      (d) =>
        d.date.getDate() === date.getDate() &&
        d.date.getMonth() === date.getMonth() &&
        d.date.getFullYear() === date.getFullYear()
    );
    if (matchingDate) {
      return "highlighted-date";
    }
  }
  return null;
};

const MyTimelineMobile = ({
  mTimeline,
  prevMonth,
  prevYear,
  setPrevMonth,
  setPrevYear,
}) => {
  const [date, setDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);

  useEffect(() => {}, [mTimeline]);

  const highlightedDates = mTimeline?.landingDBMTimeline
    ?.map((entry) => {
      const color = getColorCode(entry);
      if (color) {
        return {
          date: new Date(
            entry.year,
            new Date(Date.parse(entry.monthName + " 1, 2021")).getMonth(),
            entry.day
          ),
          color,
          initiativeTitle: entry.initiativeTitle,
        };
      }
      return null;
    })
    .filter(Boolean);

  const handleDateChange = (newDate) => {
    const newMonth = newDate.getMonth();
    const newYear = newDate.getFullYear();

    if (newMonth !== prevMonth || newYear !== prevYear) {
      console.log(`Month changed to: ${newMonth}`);
      console.log(`Year changed to: ${newYear}`);
      setPrevMonth(newMonth);
      setPrevYear(newYear);
    }

    const matchingDate = highlightedDates?.find(
      (d) =>
        d.date.getDate() === newDate.getDate() &&
        d.date.getMonth() === newDate.getMonth() &&
        d.date.getFullYear() === newDate.getFullYear()
    );

    if (matchingDate) {
      setSelectedEntry(matchingDate);
      setModalOpen(true);
    }

    setDate(newDate);
    console.log(`Selected Date: ${newDate.toDateString()}`);
  };

  const handleActiveStartDateChange = ({ activeStartDate }) => {
    const newMonth = activeStartDate.getMonth();
    const newYear = activeStartDate.getFullYear();

    if (newMonth !== prevMonth || newYear !== prevYear) {
      console.log(`Month changed to: ${newMonth + 1}`);
      console.log(`Year changed to: ${newYear}`);
      setPrevMonth(newMonth);
      setPrevYear(newYear);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedEntry(null);
  };

  return (

    <Stack
      id=""
      styles={{
        root: {

          padding: "16px",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
          flex: 1,
          maxWidth: "100%",

          boxSizing: "border-box",
          "@media (max-width: 768px)": {
            padding: "12px",
          },
        },
      }}

      className={stackItemHoverStyle}
    >
      <Text
        variant="medium"
        styles={{ root: { fontWeight: "bold", marginBottom: "16px" } }}
      >
        My Timeline
      </Text>
      <Stack>
        <div style={{ width: "100%" }}>
          <Stack
            horizontal
            verticalAlign="center"
            tokens={{ childrenGap: 20 }}
            styles={{
              root: {
                marginBottom: "16px",
                "@media (max-width: 768px)": {
                  flexDirection: "column",
                  childrenGap: 10,
                },
              },
            }}

            className={stackItemHoverStyle}
          >
            <Calendar
              onChange={handleDateChange}
              value={date}
              tileContent={(props) => tileContent(props, highlightedDates)}
              tileClassName={(props) => tileClassName(props, highlightedDates)}
              onActiveStartDateChange={handleActiveStartDateChange}
              style={{
                width: "100%",
                "@media (max-width: 768px)": {
                  width: "100%",
                },
              }}
            />
          </Stack>
        </div>
      </Stack>

      <Modal open={modalOpen} onClose={handleCloseModal}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: {
              xs: "90%", 
              sm: "80%", 
              md: 400, 
            },
            maxWidth: {
              xs: "350px", 
              sm: "500px", 
              md: "none", 
            },
            minWidth: {
              xs: "280px", 
              sm: "320px",
              md: "400px",
            },
            bgcolor: "background.paper",
            border: "1px solid #3d3d3d",
            boxShadow: 24,
            p: {
              xs: 2, 
              sm: 3, 
              md: 4, 
            },
            borderRadius: 2,
            maxHeight: {
              xs: "90vh", 
              sm: "85vh",
              md: "80vh",
            },
            overflow: "auto", 
          }}
        >
          <IconButton
            aria-label="close"
            onClick={handleCloseModal}
            sx={{
              position: "absolute",
              right: {
                xs: 4, 
                sm: 6, 
                md: 8, 
              },
              top: {
                xs: 4, 
                sm: 6, 
                md: 8, 
              },
              color: (theme) => theme.palette.grey[500],
              minWidth: {
                xs: "32px", 
                sm: "40px", 
              },
              minHeight: {
                xs: "32px",
                sm: "40px",
              },
            }}
          >
            <Tooltip title="Close">
              <CloseIcon
                sx={{
                  fontSize: {
                    xs: "18px", 
                    sm: "20px", 
                  },
                }}
              />
            </Tooltip>
          </IconButton>

          <Typography
            gutterBottom
            sx={{
              fontSize: {
                xs: "14px", 
                sm: "15px", 
                md: "16px", 
              },
              ml: {
                xs: "-4px", 
                sm: "-6px", 
                md: "-9px", 
              },
              pr: {
                xs: 5, 
                sm: 6,
                md: 7,
              },
              wordBreak: "break-word", 
            }}
          >
            {selectedEntry?.date.toDateString()}
          </Typography>

          {}
          <Box
            sx={{
              display: "flex",
              flexDirection: {
                xs: "row", 
                sm: "row", 
              },
              gap: {
                xs: 1, 

              },
              alignItems: {
                xs: "flex-start", 
                sm: "flex-start", 
              },
            }}
          >
            <Box
              sx={{
                flexShrink: 0, 
                width: {
                  xs: "auto", 
                  sm: "auto", 
                },
                textAlign: {
                  xs: "left", 
                  sm: "left", 
                },
              }}
            >
              <strong
                style={{
                  fontSize: "14px",
                  whiteSpace: "nowrap", 
                }}
              >
                Initiative:
              </strong>
            </Box>

            <Box
              sx={{
                flex: 1, 
                fontSize: "14px",
                wordWrap: "break-word",
                overflowWrap: "break-word",
                lineHeight: 1.4,
              }}
            >
              {selectedEntry?.initiativeTitle || "N/A"}
            </Box>
          </Box>
        </Box>
      </Modal>
    </Stack>
  );
};

export default MyTimelineMobile;