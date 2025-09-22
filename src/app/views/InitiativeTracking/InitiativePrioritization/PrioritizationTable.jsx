import React, { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import "./Prioritization.css";
import { DefaultButton, Dropdown, Label, Stack } from "@fluentui/react";
import InitiativesTable from "./InitiativesTable";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";
import AxiosInstance from "app/hooks/AxiosInstance/AxiosInstance";
import { usePermissions } from "../InitiativePrioritization/index";

const PrioritizationTable = ({ activeTab }) => {
  const [dropdownData, setDropdownData] = useState([]);
  const [selectedValue, setSelectedValue] = useState("");
  const [selectedNature, setSelectedNature] = useState(null);
  const [tabIndex, setTabIndex] = useState(0);
  const [checkedItems, setCheckedItems] = useState({});
  const [seedValues, setSeedValues] = useState({});
  const [pageStates, setPageStates] = useState({ 0: 1, 1: 1 });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [natureOfDemandOptions, setNatureOfDemandOptions] = useState([]);
  const [selectedNatureOfDemandId, setSelectedNatureOfDemandId] = useState("");
  const [dropdownLoading, setDropdownLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata.employeeId;
  const tableRef = useRef();
  const currentPage = pageStates[activeTab] || 1;

  const { canEdit, canAdd, canDelete, canView } = usePermissions();

  useEffect(() => {
    setSelectedValue("");
    setCheckedItems({});
    setSeedValues({});
    setData([]);
    setPageStates((prev) => ({
      ...prev,
      [activeTab]: 1,
    }));

    // Auto-select first NOI
    if (natureOfDemandOptions.length > 0) {
      const first = natureOfDemandOptions[0];
      setSelectedNatureOfDemandId(first.key);
    }
  }, [activeTab]);

  // Trigger data fetch AFTER selectedNatureOfDemandId is set
  useEffect(() => {
    if (selectedNatureOfDemandId) {
      fetchData(1); // Call only if value is set
    }
  }, [selectedNatureOfDemandId]);

  const handleTabChange = (newTab) => {
    setTabIndex(newTab);
    setPageStates((prev) => ({ ...prev, [newTab]: 1 }));
    setSelectedNature(natureOfDemandOptions[0]); 
  };

  const handleShowClick = () => {
    fetchData(pageStates[activeTab] || 1);
  };

  const handleSelectionChange = (key, entry) => {
    setCheckedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));

    setSeedValues((prev) => ({
      ...prev,
      [key]: {
        ...entry,
        seedNumber: seedValues[key]?.seedNumber || entry.seedNumber,
      },
    }));
  };

  const handleSeedChange = (key, value, entry) => {
    setSeedValues((prev) => ({
      ...prev,
      [key]: {
        ...entry,
        seedNumber: value,
      },
    }));

    if (value !== "") {
      setCheckedItems((prev) => ({
        ...prev,
        [key]: true,
      }));
    }
  };

  const fetchData = async (page = 1) => {
    if (!selectedNatureOfDemandId) return;

    try {
      setLoading(true);
      const statusFilter = activeTab === "ready-for-conversion" ? "R" : "P";

      const response = await AxiosInstance1.get(
        `/api/InitiativePrioritization/GetInitiativePrioritization?strStatusFilter=${statusFilter}&strProgramID=${
          selectedValue || 0
        }&pageNumber=${page}&intNatureOfDemandID=${
          selectedNatureOfDemandId || 0
        }`
      );

      const result = response.data.data;
      setData(result.initiativePrioritizationEntity || []);

      const paginationData = result.paginationEntity?.[0] || {};
      setPagination({
        currentPage: paginationData.currentPage || 1,
        totalPages: paginationData.totalPages || 1,
      });

      setPageStates((prev) => ({
        ...prev,
        [activeTab]: page,
      }));

      setSeedValues({});
      setCheckedItems({});
    } catch (error) {
      console.error("Fetch error:", error.message);
      toast.error("Error fetching data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const selectedItems = Object.keys(checkedItems)
        .filter((key) => checkedItems[key])
        .map((key) => {
          const entry = seedValues[key] || {};
          return {
            initiativeID: entry.ideaID || 0,
            riskRating: entry.riskRating || "",
            riskCount: entry.riskcount || 0,
            costRating: entry.costRating || "",
            cost: entry.cost || 0,
            roi: entry.roi || 0,
            benefitRating: entry.benefitRating || "",
            benefit: entry.benefit || 0,
            scheduleRating: entry.scheduleRating || "",
            fromDate: entry.schedulefrom?.split("T")[0] || "",
            toDate: entry.scheduleTo?.split("T")[0] || "",
            resourceRating: entry.resourceRating || "",
            resourceFTE: entry.resourceFTE || 0,
            seedNumber: seedValues[key]?.seedNumber || 0,
            userName: userdata.userName,
          };
        });

      if (selectedItems.length === 0) {
        toast.warning("Please select at least one item to save.");
        return;
      }

      await AxiosInstance1.post(
        "/api/InitiativePrioritization/UpdSaveInitiativePrioritization",
        selectedItems
      );

      toast.success("Seed updated successfully.");
      await fetchData(1);
    } catch (error) {
      console.error("Error saving data", error);
      toast.error("Error saving data. Please try again.");
    }
  };

  useEffect(() => {
    const fetchNatureOfDemandData = async () => {
      try {
        setDropdownLoading(true);
        const response = await AxiosInstance1.get(
          `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=noi`
        );

        const options =
          response.data.data.listInitiativeDetailDropDownEntity.map((item) => ({
            key: item.id,
            text: item.name,
          }));

        setNatureOfDemandOptions(options);
      } catch (error) {
        console.error("Error fetching nature of demand data:", error);
      } finally {
        setDropdownLoading(false);
      }
    };

    fetchNatureOfDemandData();
  }, [employeeId]);

  // Program dropdown
  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const response = await AxiosInstance1.get(
          `/api/InitiativeDetail/GetDropDownDetails?userID=${employeeId}&FieldName=program_name`
        );

        const options =
          response.data.data.listInitiativeDetailDropDownEntity.map((item) => ({
            key: item.id,
            text: item.name,
          }));

        setDropdownData(options);
      } catch (error) {
        console.error("Error fetching dropdown data:", error);
      }
    };

    fetchDropdownData();
  }, [employeeId]);

  const handleSelectChange = (event, option) => {
    if (option) {
      setSelectedValue(option.key);
    }
  };

  const handleDropdownChange = (event, option) => {
    if (option) {
      setSelectedNatureOfDemandId(option.key);
      setData([]);
      setCheckedItems({});
      setSeedValues({});
    }
  };

  return (
    <>
      <Stack
        horizontal
        horizontalAlign="space-between"
        tokens={{ childrenGap: 20 }}
      >
        <Stack horizontal wrap>
          <span className="note-title me-1 d-flex align-items-center">
            <Tooltip title="Note">
              <FontAwesomeIcon
                icon={faLightbulb}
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
        <Stack tokens={{ childrenGap: 10 }} horizontal wrap>
          <Stack horizontal grow flexDirection="row">
            <Label htmlFor="noi">Nature of Initiative</Label>
            <Dropdown
              id="noi"
              placeholder={
                dropdownLoading ? "Loading..." : "Select Nature of Initiative"
              }
              options={natureOfDemandOptions}
              selectedKey={selectedNatureOfDemandId}
              onChange={handleDropdownChange}
              styles={{
                root: {
                  flexGrow: 1,
                  minWidth: "200px",
                  maxWidth: "200px",
                  margin: "0 1em 0 0.25em",
                },
              }}
            />
          </Stack>
          <Stack horizontal>
            <Label htmlFor="program">Select Program</Label>
            <Dropdown
              onChange={handleSelectChange}
              id="program"
              placeholder="Select Program"
              styles={{
                root: {
                  flexGrow: 1,
                  minWidth: "200px",
                  maxWidth: "300px",
                  marginLeft: "0.25em",
                },
              }}
              selectedKey={selectedValue}
              options={dropdownData}
            />
          </Stack>
          <Stack horizontal horizontalAlign="end" tokens={{ childrenGap: 10 }}>
            <DefaultButton text="Show" primary onClick={handleShowClick} />
            {canEdit && (<DefaultButton text="Save" primary onClick={handleUpdate} />)}
          </Stack>
        </Stack>
      </Stack>

      <InitiativesTable
        ref={tableRef}
        activeTab={activeTab}
        userdata={userdata}
        seedValues={seedValues}
        onSelectionChange={handleSelectionChange}
        onSeedChange={handleSeedChange}
        pageStates={pageStates}
        setPageStates={setPageStates}
        fetchData={fetchData}
        setSeedValues={setSeedValues}
        checkedItems={checkedItems}
        data={data}
        currentPage={currentPage}
        loading={loading}
        totalPages={totalPages}
        setLoading={setLoading}
        pagination={pagination}
      />
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          // marginTop: "20px",
          marginBottom: "20px",
        }}
      >
        <IconButton
          disabled={pagination.currentPage === 1}
          onClick={() => fetchData(pagination.currentPage - 1)}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography sx={{ margin: "0 10px", alignSelf: "center" }}>
          Page {pagination.currentPage}
        </Typography>
        <IconButton
          disabled={pagination.currentPage === pagination.totalPages}
          onClick={() => fetchData(pagination.currentPage + 1)}
        >
          <ArrowForwardIcon />
        </IconButton>
      </Box>
    </>
  );
};

export default PrioritizationTable;
