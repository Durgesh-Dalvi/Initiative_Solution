import React, { useState, useEffect } from "react";
import {
  Box,
  Drawer,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import Table from "react-bootstrap/Table";
import CloseIcon from "@mui/icons-material/Close";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
import { DefaultButton } from "@fluentui/react";
import "./Prioritization.css";
import axios from "axios";
import { toast } from "react-toastify";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { usePermissions } from "../InitiativePrioritization/index";

const RatingsDrawer = ({ isOpen, onClose, data, onUpdate, employeeName }) => {
  const [ratings, setRatings] = useState({});
  const [initialRatings, setInitialRatings] = useState({});

  const { canEdit } = usePermissions();
console.log(data, "data");
  useEffect(() => {
    if (data) {
      const initial = {
        riskRating: data.riskRating || "-",
        costRating: data.costRating || "-",
        benefitRating: data.benefitRating || "gray",
        scheduleRating: data.scheduleRating || "gray",
        resourceRating: data.resourceRating || "gray",
      };
      setRatings(initial);
      setInitialRatings(initial);
    }
  }, [data]);

  const getIndicatorColor = (value) => {
    if (value === "green") return "#81cf09";
    if (value === "yellow") return "#F5C330";
    if (value === "red") return "#f55c30";
    return "gray";
  };

  const handleRatingClick = (type, color) => {
    setRatings((prevRatings) => ({
      ...prevRatings,
      [type]: color,
    }));
  };
  const handleSave = async () => {
    try {
      const payload = {
        // initiativeTitle: data.title,
        strRiskRating: ratings.riskRating,
        strCostRating: ratings.costRating,
        strBenifitRating: ratings.benefitRating,
        strScheduleRating: ratings.scheduleRating,
        strResourceRating: ratings.resourceRating,
        intRiskCount: data.riskcount,
        fltCost: data.cost,
        fltROI: data.roi,
        fltBenifit: data.benefit,
        fltResourceFTE: data.resourceFTE,
        fltSeedNumber: data.seedNumber,
        strFromDate: data.schedulefrom,
        strToDate: data.scheduleTo,
        userName: employeeName.userName,
        intInitiativeID: data.ideaID,
      };
      await AxiosInstance1.post(
        "/api/InitiativePrioritization/InsertUpdateInitPrioritizationRatingset",
        payload
      );
      // console.log("Save successful:", response.data);
      toast.success("Ratings updated successfully.");
      onUpdate();
      onClose();
    } catch (error) {
      console.error("Error saving ratings:", error);
      // alert("Failed to save ratings. Please try again.");
    }
  };

  const ratingParams = [
    {
      label: "Risk",
      value: data.riskcount,
      key: "riskRating",
      rating: data.riskRating,
    },
    {
      label: "Cost",
      value: (
        <>
          Cost: {data.cost}
          <br />
          ROI: {data.roi}
        </>
      ),
      key: "costRating",
      rating: data.costRating,
    },
    {
      label: "Benefit Rating",
      value: data.benefit,
      key: "benefitRating",
      rating: data.benefitRating,
    },
    {
      label: "Schedule",
      value: (
        <>
          From Date:{" "}
          {data.schedulefrom
            ? new Date(data.schedulefrom).toLocaleDateString("en-GB")
            : "NA"}
          <br />
          To Date:{" "}
          {data.scheduleTo
            ? new Date(data.scheduleTo).toLocaleDateString("en-GB")
            : "NA"}
        </>
      ),
      key: "scheduleRating",
      rating: data.scheduleRating,
    },
    {
      label: "Resource",
      value: data.resourceFTE,
      key: "resourceRating",
      rating: data.resourceRating,
    },
  ];

  console.log(data, "hghghg");
  return (
    <Drawer anchor="right" open={isOpen} onClose={onClose}>
      <Box>
        <Stack sx={{ width: "65vw", padding: 1, position: "relative" }}>
          <IconButton
            onClick={onClose}
            sx={{ position: "absolute", top: "0.2rem", right: 12 }}
          >
            <Tooltip title="Close">
              <CloseIcon />
            </Tooltip>
          </IconButton>
          <Typography
            variant="h6"
            style={{
              background: "#E7EDF0",
              width: "100%",
              paddingLeft: "0.8rem",
            }}
          >
            Set Rating
          </Typography>
        </Stack>
        <Stack
          horizontal
          tokens={{ childrenGap: 10 }}
          sx={{ margin: "0 0.5rem 0.2rem" }}
          direction="row-reverse"
        >
          {canEdit && <DefaultButton text="Save" primary onClick={handleSave} />}
        </Stack>
        <Stack
          horizontal
          spacing={5}
          direction="row"
          sx={{ margin: "0 0.5rem", justifyContent: "space-between" }}
        >
          <Stack horizontal wrap direction="row">
            <span className="me-1 d-flex align-items-center">
              <Tooltip title="Note">
                <FontAwesomeIcon
                  icon={faLightbulb}
                  data-bs-toggle="tooltip"
                  data-bs-original-title="Note"
                  style={{
                    color: "#ffd024",
                    borderRadius: "50%",
                    padding: "2px",
                    fontSize: "1.3em",
                  }}
                />
              </Tooltip>
            </span>
            <span className="text-primary d-flex align-items-center">
              Listed Initiative details are in sorted order of 'Seed'.
            </span>
          </Stack>
          <div>
            (<span className="text-danger">*</span>Mandatory)
          </div>
        </Stack>
        <Stack
          sx={{
            display: "flex",
            flexDirection: "row",
            margin: "0.5rem",
            background: "#E7EDF0",
            padding: "0 0.8rem",
            gap: 1,
          }}
        >
          <Typography variant="subtitle2">Initiative Title:</Typography>
          <Typography variant="subtitle2" style={{ fontWeight: 600 }}>
            {data.title}
          </Typography>
        </Stack>
        <div style={{ margin: "0 1em" }}>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Value</th>
                <th className="text-center">Select Rating</th>
                <th className="text-center">Rating</th>
              </tr>
            </thead>
            <tbody>
              {ratingParams.map((param) => (
                <tr key={param.key}>
                  <td>{param.label}</td>
                  <td>{param.value}</td>
                  <td>
                    <div className="d-flex justify-content-center">
                      {["green", "yellow", "red"].map((color) => (
                        <span
                          key={color}
                          className="rating-box stage"
                          style={{ backgroundColor: getIndicatorColor(color) }}
                          onClick={() => handleRatingClick(param.key, color)}
                        ></span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="d-flex justify-content-center">
                      <span
                        className="rating-box"
                        style={{
                          backgroundColor: getIndicatorColor(
                            ratings[param.key]
                          ),
                        }}
                      ></span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Box>
    </Drawer>
  );
};

export default RatingsDrawer;
