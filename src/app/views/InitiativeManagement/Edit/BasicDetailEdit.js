import React, { useState, useEffect } from "react";
import {
  DefaultButton,
  PrimaryButton,
  IconButton,
} from "@fluentui/react/lib/Button";
import moment from "moment";
import { Modal } from "@fluentui/react/lib/Modal";
import {
  getTheme,
  mergeStyleSets,
  mergeStyles,
} from "@fluentui/react/lib/Styling";
import "bootstrap/dist/css/bootstrap.min.css";
import currentstage from "../../../../assets/img/currentstage.svg";
// Added By Madhuri.K On 08-07-2025
import DelegatedTo from "../../../../assets/img/Assign_TO.svg";
import useSubmitAction from "../../../hooks/Editpage/useSubmitAction";
import axios from "axios";
import { toast } from "react-toastify";
import { Stack, Image, TextField, Dropdown, DatePicker } from "@fluentui/react";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InitiativeDetailsModal from "app/views/InitiativeManagement/InitiativeDetailsModal";
import { ImageFit } from "@fluentui/react/lib/Image";
import PrioritizationCheckList from "./PrioritizationCheckList";
import WorkflowInfo from "./WorkflowInfo";
import ActionItems from "./ActionItem";
// Divider Added By Madhuri.K On 08-07-2025
import { Divider, Tooltip } from "@mui/material";
import "./basicDetailEdit.css";
import CloseIcon from "@mui/icons-material/Close";
import WorkflowDrawer from "./WorkflowDrawer";
import InitiativeHistoryDrawer12 from "./InitiativeHistoryDrawer12";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
// Added By Madhuri.K On 08-07-2025
import DelegatedAccessModal from "./DelegatedAccessModal";
const theme = getTheme();

const profilePictureContainerStyles = mergeStyles({
  position: "relative",
  display: "inline-block",
});

const editIconStyles = mergeStyles({
  position: "absolute",
  bottom: 0,
  right: 0,
  // backgroundColor: "#ffffff",
  borderRadius: "50%",
  cursor: "pointer",
  padding: 5,
  fontSize: 24,
  color: "#000000",
  zIndex: 10,
});

const buttonGroupStyles = mergeStyles({
  position: "absolute",
  top: 20,
  right: 20,
  zIndex: 10,
});

const profilePictureStyles = mergeStyles({
  borderRadius: "50%",
  width: 72,
  height: 72,
  objectFit: "cover",
  border: "2px solid #e1dfdd",
});

const fieldContainerStyles = mergeStyles({
  display: "flex",
  alignItems: "flex-start",
  gap: 20,
});

const fieldGroupStyles = mergeStyles({
  flexBasis: "48%",
});
const classNames = mergeStyleSets({
  modalWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)", // backdrop effect
  },
  modal: {
    width: "40vw",
    maxHeight: "80vh",
    backgroundColor: theme.palette.white, // Ensure modal has a white background
    padding: theme.spacing.m,
    borderRadius: theme.effects.roundedCorner2,
    boxShadow: theme.effects.elevation16,
    overflowY: "auto",
    position: "relative", // For the close button
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: `${theme.spacing.s1} ${theme.spacing.m}`,
    borderBottom: `1px solid ${theme.palette.neutralLight}`,
  },
  body: {
    padding: theme.spacing.m,
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    padding: `${theme.spacing.s1} ${theme.spacing.m}`,
    borderTop: `1px solid ${theme.palette.neutralLight}`,
  },
  closeButton: {
    position: "absolute",
    right: theme.spacing.s1,
    top: theme.spacing.s1,
  },
});

{
  /* Passed initiativesData by Gauri for manage workflow stages on 24 Mar 2025 */
}
function BasicDetailEdit({
  initiativesID,
  image,
  // Added By Madhuri.K On 08-07-2025
  natureofDemandID,
  natureOfDemandRevisionID,
  natureofDemand,
  initiativeLinkAccess,
  initiativeDetail = {},
  handleFieldChange,
  handleGoBack,
  setRefresh1,
  refresh,
  refresh12,
  setRefresh12,
  prioritizationCheckList,
  initiativeActioItems,
  initiativesData,
  setInitiativeDetail,
}) {
  const [formDataState, setFormDataState] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [comments, setComments] = useState("");
  const [loading, setLoading] = useState(false); // Loading state for the submit button
  const { submitAction, loading1 } = useSubmitAction();
  const [openDetailsModal, setOpenDetailsModal] = useState(false);
  // Added By Madhuri.K On 08-07-2025
  const [DelegatedToModal, setDelegatedToModal] = useState(false);
  // Assuming these are fetched from somewhere, hardcoded for now:
  const ideaID = initiativesID;
  let pimage = "";
  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeId = userdata?.employeeId;
  const userID = userdata?.employeeId;
  const [aopen, setAOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [open1, setOpen1] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [initiativeWorkFlow, setInitiativeWorkFlow] = useState();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedInitiativeId, setSelectedInitiativeId] = useState(null);
  // const [iniData, setIniData] = useState(null);
  const [stageDetails, setStageDetails] = useState(null);
  const [isFormInitialized, setIsFormInitialized] = useState(false);
  const [businessUnitData, setBusinessUnitData] = useState([]);
  const [deliveryUnitData, setDeliveryUnitData] = useState([]);
  const [deliveryTeamData, setDeliveryTeamData] = useState([]);
  // const NodID = initiativesData?.natureofDemandID;
  // const NodRevID = initiativesData?.natureOfDemandRevisionID;
  const handleOpenDrawer = () => {
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };
  useEffect(() => {
    if (
      !isFormInitialized &&
      initiativeDetail?.data?.listInitiativeDetailEntity
    ) {
      const initialData = {};
      initiativeDetail.data.listInitiativeDetailEntity.forEach((field) => {
        const { actualFieldName, controlValue } = field;

        if (actualFieldName.includes("Date") && controlValue) {
          // const parsedDate = moment(controlValue, [
          //   "MMM D YYYY h:mmA",
          //   moment.ISO_8601,
          // ]);
          // initialData[actualFieldName] = parsedDate.isValid()
          //   ? parsedDate.toISOString()
          //   : controlValue;

          // const parsedDate = controlValue
          //   ? moment(controlValue, [
          //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
          //     "MMM DD YYYY h:mmA",
          //   ])
          //     .startOf("day")
          //     .utc()
          //     .toDate()
          //   : null;

          const parsedDate = controlValue
            ? moment
                .utc(
                  formDataState["ExpectedStartDate"],
                  ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
                )
                .isValid()
              ? moment
                  .utc(
                    formDataState["ExpectedStartDate"],
                    ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
                  )
                  .toDate()
              : null
            : null;

          initialData[actualFieldName] = parsedDate ? parsedDate : controlValue;
        } else {
          initialData[actualFieldName] = controlValue || "";
        }
      });

      setFormDataState(initialData);
      setIsFormInitialized(true); // ✅ Don't re-run this again
    }
  }, [initiativeDetail, setRefresh12, isFormInitialized]);

  // Added by Parth.G for dependent dropdowns issue on 08/04/2025
  const fetchBusineesDDL = async () => {
    try {
      const response = await AxiosInstance1.get(
        // https://pms.whizible.com/APIWithJWTToken/api/InitiativeListFilter/GetDUDT
        `/api/InitiativeListFilter/GetBGOUDUDT`,
        // {
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
        //   },
        // }
      );
      const result = response.data;
      setBusinessUnitData(result?.data?.listBusinessGroupEntity);

      // Initialize form data state
    } catch (error) {
      console.error("Error fetching control data:", error);
    } finally {
    }
  };
  useEffect(() => {
    fetchBusineesDDL();
  }, []);
  useEffect(() => {
    const businessUnitID = formDataState["BusinessUnitID"];
    const organizationUnitID = formDataState["OrganizationUnit"];
    const deliveryUnitID = formDataState["DeliveryUnit"];

    // Update OrganizationUnit dropdown based on BusinessUnit selection
    if (businessUnitID && businessUnitData.length > 0) {
      const selectedUnit = businessUnitData.find(
        (unit) => `${unit.businessGroupID}` === businessUnitID
      );

      // setDeliveryUnitData(selectedUnit?.listOrganizationUnitEntity || []);

      setDeliveryUnitData((prevDeliveryUnitData) => {
        const newDeliveryUnits = selectedUnit?.listOrganizationUnitEntity || [];

        // Check if the new value is different from the current state
        if (
          prevDeliveryUnitData.length === newDeliveryUnits.length &&
          prevDeliveryUnitData.every(
            (item, index) =>
              item.id === newDeliveryUnits[index]?.id &&
              item.name === newDeliveryUnits[index]?.name
          )
        ) {
          return prevDeliveryUnitData; // No change needed
        }

        return newDeliveryUnits; // Only update if different
      });

      const newOrganizationUnits =
        selectedUnit?.listOrganizationUnitEntity?.map((team) => ({
          fieldName: "OrganizationUnit",
          id: team?.locationID.toString(),
          name: team?.location,
        })) || [];

      setInitiativeDetail((prevData) => {
        if (!prevData?.data?.listInitiativeDetailEntity) return prevData;

        const currentItem = prevData.data.listInitiativeDetailEntity.find(
          (item) => item.actualFieldName === "OrganizationUnit"
        );

        const existingDropdown =
          currentItem?.initiativeDetailDropDownEntity || [];

        const isSame =
          existingDropdown.length === newOrganizationUnits.length &&
          existingDropdown.every(
            (opt, index) =>
              opt.id === newOrganizationUnits[index]?.id &&
              opt.name === newOrganizationUnits[index]?.name
          );

        if (isSame) return prevData;

        const updatedList = prevData.data.listInitiativeDetailEntity.map(
          (item) =>
            item.actualFieldName === "OrganizationUnit"
              ? {
                  ...item,
                  initiativeDetailDropDownEntity: newOrganizationUnits,
                }
              : item
        );

        return {
          ...prevData,
          data: {
            ...prevData.data,
            listInitiativeDetailEntity: updatedList,
          },
        };
      });
    }

    // Update DeliveryUnit dropdown based on OrganizationUnit selection
    if (organizationUnitID && deliveryUnitData.length > 0) {
      const selectedUnit = deliveryUnitData.find(
        (unit) => `${unit.locationID}` === organizationUnitID
      );

      setDeliveryTeamData((prevDeliveryTeamData) => {
        const newDeliveryUnits = selectedUnit?.listDeliveryUnitEntity || [];

        // Check if the new value is different from the current state
        if (
          prevDeliveryTeamData.length === newDeliveryUnits.length &&
          prevDeliveryTeamData.every(
            (item, index) =>
              item.id === newDeliveryUnits[index]?.id &&
              item.name === newDeliveryUnits[index]?.name
          )
        ) {
          return prevDeliveryTeamData; // No change needed
        }

        return newDeliveryUnits; // Only update if different
      });

      const newDeliveryUnits =
        selectedUnit?.listDeliveryUnitEntity?.map((team) => ({
          fieldName: "DeliveryUnit",
          id: team?.resourcePoolID.toString(),
          name: team?.resourcePoolName,
        })) || [];

      setInitiativeDetail((prevData) => {
        if (!prevData?.data?.listInitiativeDetailEntity) return prevData;

        const currentItem = prevData.data.listInitiativeDetailEntity.find(
          (item) => item.actualFieldName === "DeliveryUnit"
        );

        const existingDropdown =
          currentItem?.initiativeDetailDropDownEntity || [];

        const isSame =
          existingDropdown.length === newDeliveryUnits.length &&
          existingDropdown.every(
            (opt, index) =>
              opt.id === newDeliveryUnits[index]?.id &&
              opt.name === newDeliveryUnits[index]?.name
          );

        if (isSame) return prevData;

        const updatedList = prevData.data.listInitiativeDetailEntity.map(
          (item) =>
            item.actualFieldName === "DeliveryUnit"
              ? {
                  ...item,
                  initiativeDetailDropDownEntity: newDeliveryUnits,
                }
              : item
        );

        return {
          ...prevData,
          data: {
            ...prevData.data,
            listInitiativeDetailEntity: updatedList,
          },
        };
      });
    }
    if (deliveryUnitID && deliveryTeamData.length > 0) {
      const selectedUnit = deliveryTeamData.find(
        (unit) => `${unit.resourcePoolID}` === deliveryUnitID
      );

      const newDeliveryUnits =
        selectedUnit?.listDeliveryTeamEntity?.map((team) => ({
          fieldName: "DeliveryTeam",
          id: team?.groupID.toString(),
          name: team?.groupName,
        })) || [];

      setInitiativeDetail((prevData) => {
        if (!prevData?.data?.listInitiativeDetailEntity) return prevData;

        const currentItem = prevData?.data?.listInitiativeDetailEntity.find(
          (item) => item.actualFieldName === "DeliveryTeam"
        );

        const existingDropdown =
          currentItem?.initiativeDetailDropDownEntity || [];

        const isSame =
          existingDropdown.length === newDeliveryUnits.length &&
          existingDropdown.every(
            (opt, index) =>
              opt.id === newDeliveryUnits[index]?.id &&
              opt.name === newDeliveryUnits[index]?.name
          );

        if (isSame) return prevData;

        const updatedList = prevData.data.listInitiativeDetailEntity.map(
          (item) =>
            item.actualFieldName === "DeliveryTeam"
              ? {
                  ...item,
                  initiativeDetailDropDownEntity: newDeliveryUnits,
                }
              : item
        );

        return {
          ...prevData,
          data: {
            ...prevData?.data,
            listInitiativeDetailEntity: updatedList,
          },
        };
      });
    }
  }, [
    businessUnitData,

    formDataState["BusinessUnitID"],
    formDataState["OrganizationUnit"],
    formDataState["DeliveryUnit"],
    formDataState["DeliveryTeam"],
    // initiativeDetail,
  ]);

  // Initialize BusinessUnit dropdown
  useEffect(() => {
    if (!initiativeDetail || businessUnitData.length === 0) return;

    setInitiativeDetail((prevData) => {
      if (!prevData?.data?.listInitiativeDetailEntity) return prevData;

      let isChanged = false;

      const updatedList = prevData.data.listInitiativeDetailEntity.map(
        (item) => {
          if (item.actualFieldName === "BusinessUnitID") {
            const newDropDownData = businessUnitData.map((unit) => ({
              id: unit?.businessGroupID.toString(),
              name: `${unit?.businessGroup}`,
              fieldName: "BusinessUnitID",
            }));

            const oldString = JSON.stringify(
              item.initiativeDetailDropDownEntity || []
            );
            const newString = JSON.stringify(newDropDownData);

            if (oldString !== newString) {
              isChanged = true;
              return {
                ...item,
                initiativeDetailDropDownEntity: newDropDownData,
              };
            }
          }
          return item;
        }
      );

      if (!isChanged) return prevData;

      return {
        ...prevData,
        data: {
          ...prevData.data,
          listInitiativeDetailEntity: updatedList,
        },
      };
    });
  }, [businessUnitData, initiativeDetail]);

  const getFieldValue = (field) => {
    return (
      formDataState[field.actualFieldName] ||
      formDataState[field.fieldName] ||
      ""
    );
  };

  const openModal = (action) => {
    setModalTitle(action); // Set the modal title as the action (Submit, Approve, Reject)
    setIsModalOpen(true);
  };
  const openModal1 = (action) => {
    setModalTitle(action); // Set the modal title as the action (Submit, Approve, Reject)
    setIsModalOpen(true);
    // handleSubmitAction1();
  };
  const handleOpenDetailsModal = () => {
    setOpenDetailsModal(true);
  };

  const handleClose = () => {
    setOpenDetailsModal(false);
  };
  // Added By Madhuri.K On 08-07-2025
  const handleOpenDelegatedToModal = () => {
    setDelegatedToModal(true);
  };

  const handleDelegatedClose = () => {
    setDelegatedToModal(false);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setComments("");
  };
  const monthToNumber = (month) => {
    const months = {
      Jan: "01",
      Feb: "02",
      Mar: "03",
      Apr: "04",
      May: "05",
      Jun: "06",
      Jul: "07",
      Aug: "08",
      Sep: "09",
      Oct: "10",
      Nov: "11",
      Dec: "12",
    };
    return months[month] || "00"; // Return '00' if month is not found
  };

  const getDateOrNull = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date.toISOString();
  };

  const parseDate = (dateString) => {
    if (!dateString) return null; // Return null if dateString is empty
    // Normalize the date string (replace multiple spaces with a single space)
    const normalizedDateString = dateString.trim().replace(/\s+/g, " ");

    // Split the date string
    const [month, day, year, time] = normalizedDateString.split(" ");

    // Ensure day is zero-padded
    const paddedDay = String(day).padStart(2, "0");

    // Convert AM/PM time to 24-hour format
    const [hour, minute] = time.slice(0, -2).split(":");
    const period = time.slice(-2); // Get AM/PM

    let adjustedHour = parseInt(hour, 10);
    if (period === "PM" && adjustedHour < 12) {
      adjustedHour += 12; // Convert PM hour to 24-hour format
    }
    if (period === "AM" && adjustedHour === 12) {
      adjustedHour = 0; // Convert midnight hour to 0
    }

    // Create a formatted date string
    const formattedDateString = `${year}-${monthToNumber(
      month
    )}-${paddedDay}T${String(adjustedHour).padStart(2, "0")}:${minute}:00`;

    // Create a new Date object
    const parsedDate = new Date(formattedDateString);

    // Check if the date is valid
    return isNaN(parsedDate) ? null : parsedDate; // Return null if the date is invalid
  };

  // Function to validate mandatory fields
  const validateMandatoryFields = () => {
    const mandatoryFields =
      initiativeDetail?.data?.listInitiativeDetailEntity.filter(
        (field) => field.mandatory === 1 && field.isEditable === 1
      );

    for (const field of mandatoryFields) {
      if (!formDataState[field.actualFieldName]) {
        toast.error(`${field.label} should not be left blank`);
        return false; // Stop further validation after the first error
      }
    }

    return true;
  };
  // Added By Madhuri.K On 01-04-2025
  const validateDateFields = () => {
    const mandatoryFields =
      initiativeDetail?.data?.listInitiativeDetailEntity.filter((field) =>
        [
          "ExpectedStartDate",
          "ExpectedEndDate",
          "PlannedExecutionStartDate",
          "PlannedExecutionEndDate",
          "ConceptualizationStartDate",
          "ConceptualizationEndDate",
          "PlannedAcceptanceStartDate",
          "PlannedAcceptanceEndDate",
          "PlannedHandoverStartDate",
          "PlannedHandoverEndDate",
          "PlannedSolutioningStartdate",
          "PlannedSolutioningEndDate",
        ].includes(field.actualFieldName)
      );

    let dateFields = {};

    // Validate missing fields
    for (const field of mandatoryFields) {
      const fieldValue = formDataState[field.actualFieldName];
      const parsedDate = fieldValue
        ? moment
            .utc(fieldValue, ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"])
            .isValid()
          ? moment
              .utc(fieldValue, [
                "YYYY-MM-DDTHH:mm:ss.SSSZ",
                "MMM DD YYYY h:mmA",
              ])
              .toDate()
          : null
        : null;
      // First Change
      // dateFields[field.actualFieldName] = {
      //   value: new Date(parsedDate),
      //   field,
      // };
      dateFields[field.actualFieldName] = {
        value: parsedDate ? new Date(parsedDate) : null, // Ensure null is assigned if date is invalid
        field,
      };
    }

    // Compare start and end dates
    const datePairs = [
      ["ExpectedStartDate", "ExpectedEndDate"],
      ["PlannedExecutionStartDate", "PlannedExecutionEndDate"],
      ["ConceptualizationStartDate", "ConceptualizationEndDate"],
      ["PlannedAcceptanceStartDate", "PlannedAcceptanceEndDate"],
      ["PlannedHandoverStartDate", "PlannedHandoverEndDate"],
      ["PlannedSolutioningStartdate", "PlannedSolutioningEndDate"],
    ];

    for (const [startField, endField] of datePairs) {
      const start = dateFields[startField]?.value;
      const end = dateFields[endField]?.value;

      // Compare only the date parts (ignore time)
      if (start && end) {
        const startDateOnly = moment(start).format("YYYY-MM-DD");
        const endDateOnly = moment(end).format("YYYY-MM-DD");

        if (startDateOnly > endDateOnly) {
          toast.error(
            `${dateFields[startField].field.label} should not be greater than ${dateFields[endField].field.label}`
          );
          return false;
        }
      }
    }

    return true;
  };
  // Added By Madhuri.K on 05-04-2025
  const validateNumericFields = () => {
    const numericFields = [
      "ResourceEffort",
      "CustomFieldNumeric1",
      "CustomFieldNumeric2",
      "CustomFieldNumeric3",
      "CustomFieldNumeric4",
      "CustomFieldNumeric5",
    ];

    const visibleNumericFields =
      initiativeDetail?.data?.listInitiativeDetailEntity
        .filter(
          (field) =>
            field.applicable === 1 &&
            numericFields.includes(field.actualFieldName) &&
            field.controlType !== "Combo Box"
        )
        .map((field) => field.actualFieldName);

    for (const fieldName of visibleNumericFields) {
      const fieldConfig =
        initiativeDetail?.data?.listInitiativeDetailEntity.find(
          (field) => field.actualFieldName === fieldName
        );
      const fieldValue = formDataState[fieldName];

      if (
        fieldConfig.mandatory === 1 &&
        (!fieldValue || fieldValue.trim() === "")
      ) {
        toast.error(`'${fieldConfig.label}' should not be left blank.`);
        return false;
      }

      if (
        fieldValue &&
        (isNaN(fieldValue) || fieldValue.trim().match(/[^\d.-]/))
      ) {
        toast.error(
          `Please enter only positive numeric values for '${fieldConfig.label}'.`
        );
        return false;
      }

      if (fieldValue && Number(fieldValue) < 0) {
        toast.error(
          `Please enter only positive numeric values for '${fieldConfig.label}'.`
        );
        return false;
      }
    }

    return true; // Passed all checks
  };

  const handleSave = async () => {
    const missingFields = [];

    if (!validateMandatoryFields()) {
      return; // Stop execution if mandatory fields are missing
    }

    if (!validateDateFields()) {
      return; // Stop execution if mandatory fields are missing
    }
    if (!validateNumericFields()) {
      return; // Stop execution if mandatory fields are missing
    }

    // Check if the title already exists
    const existingTitle =
      initiativeDetail?.data?.listInitiativeDetailEntity.find(
        (item) =>
          item.fieldName === "Title" &&
          item.controlValue === formDataState["Initiative Title"]
      );

    if (existingTitle) {
      toast.error("Initiative Title already exists");
      return; // Stop further execution
    }

    const formDataToSave = {
      projectManager: Number(formDataState["ProjectManager"]),
      ideaID: initiativesID,
      title: formDataState["Initiative Title"],
      title: getFieldValue({
        actualFieldName: "Title",
        fieldName: "Initiative Title",
      }),
      // Changed By Madhuri.K On 22-04-2025
      organizationUnit: formDataState["OrganizationUnit"]
        ? parseInt(formDataState["OrganizationUnit"])
        : 0,
      deliveryUnit: formDataState["Delivery Unit"]
        ? parseInt(formDataState["Delivery Unit"])
        : 0,
      description: getFieldValue({
        actualFieldName: "Description",
        fieldName: "Initiative Description",
      }),
      businessUnitID: getFieldValue({
        actualFieldName: "BusinessUnitID",
        fieldName: "Business Unit",
      }),
      //Commented by Parth.G to get actual formData
      // organizationUnit: getFieldValue({
      //   actualFieldName: "OrganizationUnit",
      //   fieldName: "OrganizationUnit",
      // }),
      deliveryUnit: getFieldValue({
        actualFieldName: "DeliveryUnit",
        fieldName: "DeliveryUnit",
      }),
      conceptualizationComment: getFieldValue({
        actualFieldName: "ConceptualizationComment",
        fieldName: "ConceptualizationComment",
      }),
      requestTypeID: getFieldValue({
        actualFieldName: "RequestTypeID",
        fieldName: "Initiative Type",
      }),

      resourceapproachid: getFieldValue({
        actualFieldName: "ResourceApproachID",
        fieldName: "Resource Approach",
      }),
      vendorid: getFieldValue({
        actualFieldName: "VendorID",
        fieldName: "Vendor",
      }),
      priorityID: getFieldValue({
        actualFieldName: "PriorityID",
        fieldName: "Priority",
      }),
      //   Second Change
      PracticeID: getFieldValue({
        actualFieldName: "PracticeID",
        fieldName: "Practice",
      }),
      resourceEffort: getFieldValue({
        actualFieldName: "ResourceEffort",
        fieldName: "Resource Effort",
      }),

      bgRepresentatives: getFieldValue({
        actualFieldName: "BGRepresentatives",
        fieldName: "BGRepresentatives",
      }),

      // expectedStartDate: formDataState["ExpectedStartDate"] || null,

      expectedStartDate: formDataState["ExpectedStartDate"]
        ? moment
            .utc(
              formDataState["ExpectedStartDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["ExpectedStartDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      // expectedStartDate: formDataState["ExpectedStartDate"]
      //   ? moment(formDataState["ExpectedStartDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      // expectedEndDate: formDataState["ExpectedEndDate"]
      //   ? moment(formDataState["ExpectedEndDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      expectedEndDate: formDataState["ExpectedEndDate"]
        ? moment
            .utc(
              formDataState["ExpectedEndDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["ExpectedEndDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      // customFieldDate1: formDataState["CustomFieldDate1"]
      //   ? moment(formDataState["CustomFieldDate1"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      customFieldDate1: formDataState["CustomFieldDate1"]
        ? moment
            .utc(
              formDataState["CustomFieldDate1"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["CustomFieldDate1"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      deliveryUnit: formDataState["DeliveryUnit"]
        ? parseInt(formDataState["DeliveryUnit"])
        : 0,
      deliveryTeam: formDataState["DeliveryTeam"]
        ? parseInt(formDataState["DeliveryTeam"])
        : 0,
      // Label for Sponsor
      bgRepresentatives: formDataState["BGRepresentatives"],
      // Label Overall Initiative Effort (PD)
      resourceEffort: formDataState["ResourceEffort"]
        ? parseFloat(formDataState["ResourceEffort"])
        : 0,
      priorityID: formDataState["PriorityID"]
        ? parseInt(formDataState["PriorityID"])
        : 0,
      requestTypeID: formDataState["RequestTypeID"]
        ? parseInt(formDataState["RequestTypeID"])
        : 0,
      PracticeID: formDataState["PracticeID"]
        ? parseInt(formDataState["PracticeID"])
        : 0,
      //  resourceapproachid: formDataState["ResourceApproachID"],
      // Changed By Madhuri.K On 22-04-2025
      resourceapproachid: formDataState["ResourceApproachID"]
        ? parseInt(formDataState["ResourceApproachID"])
        : 0,
      frequency: formDataState["Frequency"],
      productLineId: formDataState["Product Line ID"]
        ? parseInt(formDataState["Product Line ID"])
        : 0,
      productID: formDataState["Product ID"]
        ? parseInt(formDataState["Product ID"])
        : 0,

      vendorid: formDataState["VendorID"]
        ? parseInt(formDataState["VendorID"])
        : 0,
      reason: formDataState["Reason"] ? formDataState["Reason"] : "",
      // initiationDate: formDataState["InitiationDate"]
      //   ? moment(formDataState["InitiationDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      initiationDate: formDataState["InitiationDate"]
        ? moment
            .utc(
              formDataState["InitiationDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["InitiationDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      originalRequester: formDataState["OriginalRequester"]
        ? parseInt(formDataState["OriginalRequester"])
        : 0,
      objectives: formDataState["Objectives"],

      // conceptualizationStartDate: formDataState["ConceptualizationStartDate"]
      //   ? moment(formDataState["ConceptualizationStartDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,
      conceptualizationStartDate: formDataState["ConceptualizationStartDate"]
        ? moment
            .utc(
              formDataState["ConceptualizationStartDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["ConceptualizationStartDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,
      // conceptualizationEndDate: formDataState["ConceptualizationEndDate"]
      //   ? moment(formDataState["ConceptualizationEndDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      conceptualizationEndDate: formDataState["ConceptualizationEndDate"]
        ? moment
            .utc(
              formDataState["ConceptualizationEndDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["ConceptualizationEndDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      conceptualizationComment: formDataState["ConceptualizationComment"],

      // plannedSolutioningStartdate: formDataState["PlannedSolutioningStartdate"]
      //   ? moment(formDataState["PlannedSolutioningStartdate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      plannedSolutioningStartdate: formDataState["PlannedSolutioningStartdate"]
        ? moment
            .utc(
              formDataState["PlannedSolutioningStartdate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["PlannedSolutioningStartdate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      // plannedSolutioningEndDate: formDataState["PlannedSolutioningEndDate"]
      //   ? moment(formDataState["PlannedSolutioningEndDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      plannedSolutioningEndDate: formDataState["PlannedSolutioningEndDate"]
        ? moment
            .utc(
              formDataState["PlannedSolutioningEndDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["PlannedSolutioningEndDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      solutioningComment: formDataState["SolutioningComment"],

      // plannedExecutionStartDate: formDataState["PlannedExecutionStartDate"]
      //   ? moment(formDataState["PlannedExecutionStartDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      plannedExecutionStartDate: formDataState["PlannedExecutionStartDate"]
        ? moment
            .utc(
              formDataState["PlannedExecutionStartDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["PlannedExecutionStartDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      // plannedExecutionEndDate: formDataState["PlannedExecutionEndDate"]
      //   ? moment(formDataState["PlannedExecutionEndDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      plannedExecutionEndDate: formDataState["PlannedExecutionEndDate"]
        ? moment
            .utc(
              formDataState["PlannedExecutionEndDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["PlannedExecutionEndDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,
      executionComment: formDataState["ExecutionComment"],
      // plannedAcceptanceStartDate: formDataState["PlannedAcceptanceStartDate"]
      //   ? moment(formDataState["PlannedAcceptanceStartDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      plannedAcceptanceStartDate: formDataState["PlannedAcceptanceStartDate"]
        ? moment
            .utc(
              formDataState["PlannedAcceptanceStartDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["PlannedAcceptanceStartDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      plannedAcceptanceEndDate: formDataState["PlannedAcceptanceEndDate"]
        ? moment
            .utc(
              formDataState["PlannedAcceptanceEndDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["PlannedAcceptanceEndDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      // plannedAcceptanceEndDate: formDataState["PlannedAcceptanceEndDate"]
      //   ? moment(formDataState["PlannedAcceptanceEndDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,
      acceptanceComment: formDataState["AcceptanceComment"],
      // plannedHandoverStartDate: formDataState["PlannedHandoverStartDate"]
      //   ? moment(formDataState["PlannedHandoverStartDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      plannedHandoverStartDate: formDataState["PlannedHandoverStartDate"]
        ? moment
            .utc(
              formDataState["PlannedHandoverStartDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["PlannedExecutionStartDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      // plannedHandoverEndDate: formDataState["PlannedHandoverEndDate"]
      //   ? moment(formDataState["PlannedHandoverEndDate"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,

      plannedHandoverEndDate: formDataState["PlannedHandoverEndDate"]
        ? moment
            .utc(
              formDataState["PlannedHandoverEndDate"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["PlannedHandoverEndDate"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,

      handoverComment: formDataState["HandoverComment"],
      systemAffected: formDataState["SystemAffected"],
      customFieldText1: formDataState["CustomFieldText1"],
      customFieldText2: formDataState["CustomFieldText2"],
      customFieldText3: formDataState["CustomFieldText3"],
      customFieldText4: formDataState["CustomFieldText4"],
      customFieldText5: formDataState["CustomFieldText5"],
      // Added By Madhuri.K On 16-04-2025
      customTextArea1: formDataState["CustomTextArea1"],
      customTextArea2: formDataState["CustomTextArea2"],
      customTextArea3: formDataState["CustomTextArea3"],
      // customFieldDate1: formDataState["CustomFieldDate1"]
      //   ? moment(formDataState["CustomFieldDate1"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,
      customFieldDate1: formDataState["CustomFieldDate1"]
        ? moment
            .utc(
              formDataState["CustomFieldDate1"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["CustomFieldDate1"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,
      // customFieldDate2: formDataState["CustomFieldDate2"]
      //   ? moment(formDataState["CustomFieldDate2"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,
      customFieldDate2: formDataState["CustomFieldDate2"]
        ? moment
            .utc(
              formDataState["CustomFieldDate2"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["CustomFieldDate2"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,
      // customFieldDate3: formDataState["CustomFieldDate3"]
      //   ? moment(formDataState["CustomFieldDate3"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,
      customFieldDate3: formDataState["CustomFieldDate3"]
        ? moment
            .utc(
              formDataState["CustomFieldDate3"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["CustomFieldDate3"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,
      customFieldNumeric1: formDataState["CustomFieldNumeric1"]
        ? parseFloat(formDataState["CustomFieldNumeric1"])
        : 0,
      customFieldNumeric2: formDataState["CustomFieldNumeric2"]
        ? parseFloat(formDataState["CustomFieldNumeric2"])
        : 0,
      customFieldNumeric3: formDataState["CustomFieldNumeric3"]
        ? parseFloat(formDataState["CustomFieldNumeric3"])
        : 0,
      customFieldNumeric4: formDataState["CustomFieldNumeric4"]
        ? parseFloat(formDataState["CustomFieldNumeric4"])
        : 0,
      customFieldNumeric5: formDataState["CustomFieldNumeric5"]
        ? parseFloat(formDataState["CustomFieldNumeric5"])
        : 0,
      // customFieldDate4: formDataState["CustomFieldDate4"]
      //   ? moment(formDataState["CustomFieldDate4"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,
      customFieldDate4: formDataState["CustomFieldDate4"]
        ? moment
            .utc(
              formDataState["CustomFieldDate4"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["CustomFieldDate4"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,
      // customFieldDate5: formDataState["CustomFieldDate5"]
      //   ? moment(formDataState["CustomFieldDate5"], [
      //     "YYYY-MM-DDTHH:mm:ss.SSSZ",
      //     "MMM DD YYYY h:mmA",
      //   ])
      //     .startOf("day")
      //     .utc()
      //     .toDate()
      //   : null,
      customFieldDate5: formDataState["CustomFieldDate5"]
        ? moment
            .utc(
              formDataState["CustomFieldDate5"],
              ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Handle both formats
            )
            .isValid()
          ? moment
              .utc(
                formDataState["CustomFieldDate5"],
                ["YYYY-MM-DDTHH:mm:ss.SSSZ", "MMM DD YYYY h:mmA"] // Use same formats
              )
              .toDate()
          : null
        : null,
      modifiedBy: employeeId,
      modifiedDate: new Date().toISOString(),
    };

    const accessToken = sessionStorage.getItem("access_token");
    const url = `/api/InitiativeAddNew/UpdInitiativeDetails`;

    try {
      // const response = await axios.put(url, formDataToSave, {
      //   headers: {
      //     Authorization: `Bearer ${accessToken}`,
      //     "Content-Type": "application/json"
      //   }
      // });
      const response = await AxiosInstance1.put(url, formDataToSave, {
        headers: {
          // Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 200) {
        const result = response.data;

        if (result.data?.length > 0 && result.data[0].result === "Success") {
          // toast.success("Initiative details updated successfully !");
          if (modalTitle !== "Submit" && modalTitle !== "Approve") {
            toast.success("Initiative details updated successfully !");
          }
        } else {
          toast.error(result.data?.[0]?.result || "Unexpected error occurred.");
        }

        // if (
        //   result.data &&
        //   result.data.length > 0 &&
        //   result.data[0].result === "Success"
        // ) {
        //   toast.success("Data saved successfully!");
        // } else {
        //   toast.error(`${result.data?.[0]?.result || "Unexpected error"}`);
        // }

        // toast.success("Data saved successfully!");

        // Fetch updated initiative details again
        setRefresh1(!refresh);
      } else {
        toast.error("Failed to save data. Please try again.");
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error("An error occurred while saving data.");
    }
  };

  const MAX_IMAGE_SIZE = 10 * 1024; // 10 KB in bytes
  const renderFormElements = () => {
    const handleImageUpload = async (event) => {
      const file = event.target.files[0];
      event.target.value = null; // ✅ allow same file to be selected again

      const allowedTypes = ["image/jpeg", "image/png"];
      const MAX_IMAGE_SIZE = 10 * 1024; // 10 KB

      if (!file) {
        toast.error("No file selected. Please choose an image.");
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error("Only JPG and PNG files are allowed.");
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        toast.error("File size exceeds 10 KB.");
        return;
      }

      const formData = new FormData();
      formData.append("formFile", file, file.name);

      const iniID = initiativesID; // Replace with dynamic IniID
      // const url = `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/FileUpDown/IniIconUpload?IniID=${iniID}&EmpID=${employeeId}`;
      const url = `/api/FileUpDown/IniIconUpload?IniID=${iniID}&EmpID=${employeeId}&t=${new Date().getTime()}`;
      const accessToken = sessionStorage.getItem("access_token");

      try {
        const response = await AxiosInstance1.put(url, formData, {
          headers: {
            // Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        });

        // const reader = new FileReader();
        // reader.onloadend = () => {
        //   const base64Image = reader.result;
        //   setFormDataState({
        //     ...formDataState,
        //     profileImage: base64Image,
        //   });
        // };
        // reader.readAsDataURL(file);

        // setRefresh12(!refresh12);
        setRefresh12((prev) => !prev);
        setTimeout(() => {
          setRefresh1(!refresh);
        }, 2000);

        toast.success("Image uploaded successfully!");
      } catch (error) {
        console.error("Image upload error:", error);
        toast.error("Failed to upload image. Please try again.");
      }
    };

    if (initiativeDetail) {
      const fields = Array.isArray(
        initiativeDetail?.data?.listInitiativeDetailEntity
      )
        ? [...initiativeDetail?.data?.listInitiativeDetailEntity]
        : [];

      const applicableFields = fields.filter((field) => field.applicable === 1);
      const groupedFields = applicableFields.reduce((acc, field) => {
        if (!acc[field.pageRoWNo]) {
          acc[field.pageRoWNo] = [];
        }
        acc[field.pageRoWNo].push(field);
        return acc;
      }, {});

      Object.keys(groupedFields).forEach((rowNo) => {
        groupedFields[rowNo].sort((a, b) => a.pageOrderNo - b.pageOrderNo);
      });

      const sortedRows = Object.keys(groupedFields).sort((a, b) => a - b);
      const isValidDate = (dateString) => {
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
      };

      return (
        <>
          {/* Render the rest of the form */}
          {sortedRows.map((rowNo) => (
            <div className="row" key={rowNo}>
              {groupedFields[rowNo].map((field, index) => {
                if (field.id == -1) {
                  pimage = field.controlValue;
                }

                const isRequired = field.mandatory === 1; // This should only return true if mandatory is 1
                const isEditable = field.isEditable === 1;
                const options = field.initiativeDetailDropDownEntity.map(
                  (item) => ({
                    key: item.id,
                    text: item.name,
                  })
                );

                // Render the image and TextField on the same line for pageRoWNo: 1 and pageOrderNo: 1
                if (field.pageRoWNo === 1 && field.pageOrderNo === 1) {
                  return (
                    <div
                      key={index}
                      className="col-md-12 d-flex align-items-center mt-2"
                    >
                      <div className={profilePictureContainerStyles}>
                        <Image
                          src={pimage || "https://via.placeholder.com/72"}
                          alt="Profile Picture"
                          className={profilePictureStyles}
                          imageFit={ImageFit.cover}
                          width={72}
                          height={72}
                        />
                        <Tooltip title="Upload Image">
                          <EditOutlinedIcon
                            className={editIconStyles}
                            onClick={() =>
                              document.getElementById("uploadImage").click()
                            }
                          />
                        </Tooltip>
                        <input
                          type="file"
                          id="uploadImage"
                          style={{ display: "none" }}
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                      </div>
                      <TextField
                        label={<>{field.label}</>}
                        // placeholder={field.controlValue || ""}
                        className="ml-4"
                        // value={formDataState[field.actualFieldName] || ""} // Use actualFieldName
                        //  Added By Madhuri.K On 06-Feb-2025 for value is showing as placeholder start here
                        placeholder={field.placeholder || ""} // Use a separate placeholder if needed
                        value={
                          formDataState[field.actualFieldName] !== undefined
                            ? formDataState[field.actualFieldName]
                            : field.controlValue || ""
                        } // Ensure controlValue is shown when no user input is available
                        //  Added By Madhuri.K On 06-Feb-2025 for value is showing as placeholder end here
                        onChange={(ev, newValue) => {
                          setFormDataState({
                            ...formDataState,
                            [field.actualFieldName]: newValue, // Use actualFieldName
                          });
                          handleFieldChange(newValue, field.actualFieldName); // Use actualFieldName
                        }}
                        // required={isRequired}
                        disabled={!isEditable}
                        style={{
                          marginLeft: "20px",
                          flex: 1,
                          "& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline":
                            {
                              borderColor: "rgba(0, 0, 0, 0.23)", // Set default border color
                            },
                          "&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline":
                            {
                              borderColor: "rgba(0, 0, 0, 0.5)", // Set hover border color
                            },
                          "&.Mui-focused .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline":
                            {
                              borderColor: "rgba(0, 0, 0, 0.87)", // Set focused border color
                            },
                        }}
                        InputProps={{
                          style: {
                            borderColor: "rgba(0, 0, 0, 0.23)", // Set default border color for InputProps
                          },
                          classes: {
                            notchedOutline: "Custom-notched-outline", // Optional: Add a custom class if needed
                          },
                        }} // Adjust margin and flex properties
                      />
                    </div>
                  );
                }
                const isRequired1 = field.mandatory === 1;
                // Handle other field render logic
                switch (field.controlType) {
                  case "Text Box":
                    return (
                      <div
                        key={index}
                        className={`col-md-4 mt-2 form-group row-${field.pageRoWNo}`}
                      >
                        <TextField
                          // Commented By Madhuri.K on 06-Feb-2025
                          label={<>{field.label}</>}
                          // placeholder={field.controlValue || ""}
                          // value={formDataState[field.actualFieldName] || ""} // Use actualFieldName

                          //  Added By Madhuri.K On 06-Feb-2025 for value is showing as placeholder start here
                          placeholder={field.placeholder || ""} // Use a separate placeholder if needed
                          value={
                            formDataState[field.actualFieldName] !== undefined
                              ? formDataState[field.actualFieldName]
                              : field.controlValue || ""
                          } // Ensure controlValue is shown when no user input is available
                          //  Added By Madhuri.K On 06-Feb-2025 for value is showing as placeholder end here
                          onChange={(ev, newValue) => {
                            setFormDataState({
                              ...formDataState,
                              [field.actualFieldName]: newValue, // Use actualFieldName
                            });
                            handleFieldChange(newValue, field.actualFieldName); // Use actualFieldName
                          }}
                          required={field.mandatory === 1}
                          disabled={!isEditable}
                          sx={{
                            marginLeft: "20px",
                            flex: 1,
                            "& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline":
                              {
                                borderColor: "rgba(0, 0, 0, 0.23)",
                              },
                            "&:hover .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline":
                              {
                                borderColor: "rgba(0, 0, 0, 0.5)",
                              },
                            "&.Mui-focused .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline":
                              {
                                borderColor: "rgba(0, 0, 0, 0.87)",
                              },
                            "& .MuiInputLabel-root": {
                              color: "black !important",
                            },
                            "& .Mui-disabled .MuiInputLabel-root": {
                              color: "black !important",
                            },
                          }}
                        />
                      </div>
                    );

                  case "Combo Box":
                    const defaultOption = {
                      key: null,
                      text: `Select ${field.label}`,
                    };

                    const dropdownOptions = [
                      defaultOption,
                      ...field.initiativeDetailDropDownEntity.map((option) => ({
                        key: `${option.id}`,
                        text: `${option.name}`,
                      })),
                    ];

                    return (
                      <div
                        key={index}
                        className={`col-md-4 mt-2 form-group row-${field.pageRoWNo}`}
                      >
                        <Dropdown
                          label={<>{field.label}</>}
                          placeholder={`Select ${field.label}`} // Placeholder text for the dropdown
                          options={dropdownOptions}
                          selectedKey={
                            formDataState[field.actualFieldName] ?? null
                          } // Use actualFieldName
                          onChange={(ev, item) => {
                            const value = item ? item.key : null;

                            if (field.actualFieldName === "BusinessUnitID") {
                              const selectedUnit = businessUnitData.find(
                                (unit) => `${unit.businessGroupID}` === value
                              );

                              // formDataState["OrganizationUnit"] = null;
                              formDataState["OrganizationUnit"] = null;
                              formDataState["DeliveryUnit"] = null;
                              formDataState["DeliveryTeam"] = null;

                              if (formDataState["BusinessUnitID"] === null) {
                                setInitiativeDetail((prevData) => {
                                  const updatedList =
                                    prevData?.data?.listInitiativeDetailEntity.map(
                                      (item) =>
                                        item.actualFieldName ===
                                        "OrganizationUnit"
                                          ? {
                                              ...item,
                                              initiativeDetailDropDownEntity:
                                                [],
                                            }
                                          : item
                                    );

                                  return {
                                    ...prevData,
                                    data: {
                                      ...prevData.data,
                                      listInitiativeDetailEntity: updatedList,
                                    },
                                  };
                                });
                              }
                              if (formDataState["OrganizationUnit"] === null) {
                                setInitiativeDetail((prevData) => {
                                  const updatedList =
                                    prevData?.data?.listInitiativeDetailEntity.map(
                                      (item) =>
                                        item.actualFieldName === "DeliveryUnit"
                                          ? {
                                              ...item,
                                              initiativeDetailDropDownEntity:
                                                [],
                                            }
                                          : item
                                    );

                                  return {
                                    ...prevData,
                                    data: {
                                      ...prevData.data,
                                      listInitiativeDetailEntity: updatedList,
                                    },
                                  };
                                });
                              }
                              if (formDataState["DeliveryUnit"] === null) {
                                setInitiativeDetail((prevData) => {
                                  const updatedList =
                                    prevData?.data?.listInitiativeDetailEntity.map(
                                      (item) =>
                                        item.actualFieldName === "DeliveryTeam"
                                          ? {
                                              ...item,
                                              initiativeDetailDropDownEntity:
                                                [],
                                            }
                                          : item
                                    );

                                  return {
                                    ...prevData,
                                    data: {
                                      ...prevData.data,
                                      listInitiativeDetailEntity: updatedList,
                                    },
                                  };
                                });
                                // setDeliveryTeamData([]);
                              }

                              const newDeliveryTeams = selectedUnit
                                ? selectedUnit?.listOrganizationUnitEntity?.map(
                                    (team) => ({
                                      fieldName: "OrganizationUnit",
                                      id: team?.locationID.toString(),
                                      name: team?.location,
                                    })
                                  )
                                : [];

                              // setDeliveryUnitData(
                              //   selectedUnit.listOrganizationUnitEntity?.flatMap(
                              //     (team) => team?.listDeliveryUnitEntity
                              //   ) || []
                              // );
                              setDeliveryUnitData(
                                selectedUnit?.listOrganizationUnitEntity || []
                              );

                              setInitiativeDetail((prevData) => {
                                const updatedList =
                                  prevData.data.listInitiativeDetailEntity.map(
                                    (item) =>
                                      item.actualFieldName ===
                                      "OrganizationUnit"
                                        ? {
                                            ...item,
                                            initiativeDetailDropDownEntity:
                                              newDeliveryTeams,
                                          }
                                        : item
                                  );

                                return {
                                  ...prevData,
                                  data: {
                                    ...prevData.data,
                                    listInitiativeDetailEntity: updatedList,
                                  },
                                };
                              });
                            }

                            // error state set wrong
                            if (field.actualFieldName === "OrganizationUnit") {
                              const selectedUnit = deliveryUnitData.find(
                                (unit) => `${unit.locationID}` === value
                              );
                              formDataState["DeliveryUnit"] = null;
                              formDataState["DeliveryTeam"] = null;

                              if (formDataState["OrganizationUnit"] === null) {
                                setInitiativeDetail((prevData) => {
                                  const updatedList =
                                    prevData?.data?.listInitiativeDetailEntity.map(
                                      (item) =>
                                        item.actualFieldName === "DeliveryUnit"
                                          ? {
                                              ...item,
                                              initiativeDetailDropDownEntity:
                                                [],
                                            }
                                          : item
                                    );

                                  return {
                                    ...prevData,
                                    data: {
                                      ...prevData.data,
                                      listInitiativeDetailEntity: updatedList,
                                    },
                                  };
                                });
                              }
                              if (formDataState["DeliveryUnit"] === null) {
                                setInitiativeDetail((prevData) => {
                                  const updatedList =
                                    prevData?.data?.listInitiativeDetailEntity.map(
                                      (item) =>
                                        item.actualFieldName === "DeliveryTeam"
                                          ? {
                                              ...item,
                                              initiativeDetailDropDownEntity:
                                                [],
                                            }
                                          : item
                                    );

                                  return {
                                    ...prevData,
                                    data: {
                                      ...prevData.data,
                                      listInitiativeDetailEntity: updatedList,
                                    },
                                  };
                                });
                                // setDeliveryTeamData([]);
                              }

                              const newDeliveryTeams = selectedUnit
                                ? selectedUnit?.listDeliveryUnitEntity?.map(
                                    (team) => ({
                                      fieldName: "DeliveryUnit",
                                      id: team?.resourcePoolID.toString(),
                                      name: team?.resourcePoolName,
                                    })
                                  )
                                : [];

                              setDeliveryTeamData(
                                selectedUnit?.listDeliveryUnitEntity || []
                              );
                              setInitiativeDetail((prevData) => {
                                const updatedList =
                                  prevData?.data?.listInitiativeDetailEntity?.map(
                                    (item) =>
                                      item.actualFieldName === "DeliveryUnit"
                                        ? {
                                            ...item,
                                            initiativeDetailDropDownEntity:
                                              newDeliveryTeams,
                                          }
                                        : item
                                  );

                                // return updatedData;
                                return {
                                  ...prevData,
                                  data: {
                                    ...prevData.data,
                                    listInitiativeDetailEntity: updatedList,
                                  },
                                };
                              });
                            }

                            if (field.actualFieldName === "DeliveryUnit") {
                              const selectedUnit = deliveryTeamData.find(
                                (unit) => `${unit.resourcePoolID}` === value
                              );
                              formDataState["DeliveryTeam"] = null;
                              if (formDataState["DeliveryUnit"] === null) {
                                setInitiativeDetail((prevData) => {
                                  const updatedList =
                                    prevData?.data?.listInitiativeDetailEntity.map(
                                      (item) =>
                                        item.actualFieldName === "DeliveryTeam"
                                          ? {
                                              ...item,
                                              initiativeDetailDropDownEntity:
                                                [],
                                            }
                                          : item
                                    );

                                  return {
                                    ...prevData,
                                    data: {
                                      ...prevData.data,
                                      listInitiativeDetailEntity: updatedList,
                                    },
                                  };
                                });
                                // setDeliveryTeamData([]);
                              }

                              const newDeliveryTeams = selectedUnit
                                ? selectedUnit?.listDeliveryTeamEntity?.map(
                                    (team) => ({
                                      fieldName: "DeliveryTeam",
                                      id: team?.groupID.toString(),
                                      name: team?.groupName,
                                    })
                                  )
                                : [];

                              setInitiativeDetail((prevData) => {
                                const updatedList =
                                  prevData?.data?.listInitiativeDetailEntity?.map(
                                    (item) =>
                                      item.actualFieldName === "DeliveryTeam"
                                        ? {
                                            ...item,
                                            initiativeDetailDropDownEntity:
                                              newDeliveryTeams,
                                          }
                                        : item
                                  );
                                // return updatedData;
                                return {
                                  ...prevData,
                                  data: {
                                    ...prevData.data,
                                    listInitiativeDetailEntity: updatedList,
                                  },
                                };
                              });
                            }
                            setFormDataState({
                              ...formDataState,
                              [field.actualFieldName]: value, // Use actualFieldName
                            });

                            handleFieldChange(
                              value ? `${value}` : null,
                              field.actualFieldName
                            ); // Use actualFieldName
                          }}
                          required={field.mandatory === 1}
                          disabled={!isEditable}
                          styles={{
                            label: {
                              color: !isEditable ? "black !important" : "", // Ensure label stays black even when disabled
                            },
                          }}
                        />
                      </div>
                    );
                  case "Date":
                    return (
                      <div
                        key={index}
                        className={`col-md-4 mt-2 form-group row-${field.pageRoWNo}`}
                      >
                        {/* <DatePicker
                          label={<>{field.label}</>}
                          value={
                            formDataState[field.actualFieldName]
                              ? moment
                                  .utc(
                                    formDataState[field.actualFieldName],
                                    // "MMM DD YYYY h:mmA","YYYY-MM-DDTHH:mm:ss.SSSZ"
                                    [
                                      "MMM DD YYYY h:mmA",
                                      "YYYY-MM-DDTHH:mm:ss.SSSZ",
                                    ]
                                  )
                                  .isValid()
                                ? moment
                                    .utc(formDataState[field.actualFieldName], [
                                      "YYYY-MM-DDTHH:mm:ss.SSSZ",
                                      "MMM DD YYYY h:mmA",
                                    ])
                                    .toDate()
                                : null
                              : null
                          }
                          // value={
                          //   formDataState[field.actualFieldName]
                          //     ? (() => {
                          //         const dateValue =
                          //           formDataState[field.actualFieldName];
                          //         return dateValue instanceof Date &&
                          //           !isNaN(dateValue)
                          //           ? dateValue
                          //           : moment(
                          //               dateValue,
                          //               "MMM DD YYYY h:mmA"
                          //             ).isValid()
                          //           ? moment(
                          //               dateValue,
                          //               "MMM DD YYYY h:mmA"
                          //             ).toDate()
                          //           : null;
                          //       })()
                          //     : null
                          // }
                          onSelectDate={(date) => {
                            if (!date) return;

                            //  Convert selected date to UTC before saving
                            const isoDate = moment(date).utc().toISOString();

                            setFormDataState({
                              ...formDataState,
                              [field.actualFieldName]: isoDate,
                            });


                            handleFieldChange(isoDate, field.actualFieldName);
                          }}
                          placeholder="Select Date"
                          isRequired={field.mandatory === 1}
                          disabled={!field.isEditable}
                          styles={{
                            label: {
                              color: !field.isEditable
                                ? "black !important"
                                : "",
                            },
                          }}
                        /> */}

                        <DatePicker
                          label={
                            <>
                              {field.label}
                              {field.mandatory === 1 && isEditable && (
                                <span style={{ color: "red" }}> *</span>
                              )}
                            </>
                          }
                          value={
                            formDataState[field.actualFieldName]
                              ? moment
                                  .utc(formDataState[field.actualFieldName], [
                                    "MMM DD YYYY h:mmA",
                                    "YYYY-MM-DDTHH:mm:ss.SSSZ",
                                  ])
                                  .isValid()
                                ? moment
                                    .utc(formDataState[field.actualFieldName], [
                                      "YYYY-MM-DDTHH:mm:ss.SSSZ",
                                      "MMM DD YYYY h:mmA",
                                    ])
                                    .toDate()
                                : null
                              : null
                          }
                          onSelectDate={(date) => {
                            if (!date) return;

                            // const isoDate = moment(date).utc().toISOString();
                            const isoDate = moment
                              .utc(moment(date).format("YYYY-MM-DD"))
                              .toISOString();
                            // const isoDate = date;
                            // const isoDate =
                            //   date
                            //     ? moment(date, [
                            //       "YYYY-MM-DDTHH:mm:ss.SSSZ",
                            //       "MMM DD YYYY h:mmA",
                            //     ])
                            //       .startOf("day")
                            //       .utc()
                            //       .toDate()
                            //     : null

                            setFormDataState({
                              ...formDataState,
                              [field.actualFieldName]: isoDate,
                            });
                            handleFieldChange(isoDate, field.actualFieldName);
                          }}
                          placeholder="Select Date"
                          // Don't use 'required' to prevent default error message
                          disabled={!isEditable}
                          styles={{
                            label: {
                              color: !isEditable ? "black !important" : "",
                            },
                          }}
                        />

                        {/* <DatePicker
                          label={<>{field.label}</>}
                          value={
                            formDataState[field.actualFieldName]
                              ? moment(formDataState[field.actualFieldName]).isValid()
                                ? moment(formDataState[field.actualFieldName]).toDate()
                                : null
                              : parseDate(field.controlValue)
                          }
                          onSelectDate={(date) => {
                            if (!date) return;

                            const isoDate = moment(date).toISOString();

                            setFormDataState({
                              ...formDataState,
                              [field.actualFieldName]: isoDate
                            });

                            handleFieldChange(isoDate, field.actualFieldName);
                          }}
                          placeholder="Select Date"
                          isRequired={field.mandatory === 1}
                          disabled={!field.isEditable}
                          styles={{
                            label: {
                              color: !field.isEditable ? "black !important" : "" // Ensure label stays black even when disabled
                            }
                          }}
                        /> */}
                      </div>
                    );

                  case "Text Area":
                    return (
                      <div
                        key={index}
                        className={`col-md-4 mt-2 form-group row-${field.pageRoWNo}`}
                      >
                        <TextField
                          label={<>{field.label}</>}
                          // placeholder={field.controlValue || ""}
                          // value={formDataState[field.actualFieldName] || ""} // Use actualFieldName
                          //  Added By Madhuri.K On 06-Feb-2025 for value is showing as placeholder start here
                          placeholder={field.placeholder || ""} // Use a separate placeholder if needed
                          value={
                            formDataState[field.actualFieldName] !== undefined
                              ? formDataState[field.actualFieldName]
                              : field.controlValue || ""
                          } // Ensure controlValue is shown when no user input is available
                          //  Added By Madhuri.K On 06-Feb-2025 for value is showing as placeholder end here
                          onChange={(ev, newValue) => {
                            setFormDataState({
                              ...formDataState,
                              [field.actualFieldName]: newValue, // Use actualFieldName
                            });
                            handleFieldChange(newValue, field.actualFieldName); // Use actualFieldName
                          }}
                          multiline
                          autoAdjustHeight
                          required={field.mandatory === 1}
                          disabled={!isEditable}
                          InputLabelProps={{
                            style: {
                              color: !isEditable ? "black !important" : "", // Ensure label stays black even when disabled
                            },
                          }}
                        />
                      </div>
                    );

                  default:
                    return null;
                }
              })}
            </div>
          ))}
        </>
      );
    }
  };
  const handleWithdrawInitiative = async () => {
    // Step 1: Validate Mandatory Fields
    // if (!validateMandatoryFields()) {
    //   return; // Stop execution if mandatory fields are missing
    // }

    // Step 2: Identify Visible Fields
    const visibleFields = initiativeDetail?.data?.listInitiativeDetailEntity
      .filter((field) => field.applicable === 1) // Only visible fields
      .map((field) => field.actualFieldName);

    // Step 3: Define Numeric Fields & Filter Only Visible Numeric Fields
    const numericFields = [
      "ResourceEffort",
      "CustomFieldNumeric1",
      "CustomFieldNumeric2",
      "CustomFieldNumeric3",
      "CustomFieldNumeric4",
      "CustomFieldNumeric5",
    ];

    // Get only numeric fields that are visible
    const visibleNumericFields =
      initiativeDetail?.data?.listInitiativeDetailEntity
        .filter(
          (field) =>
            field.applicable === 1 && // Only visible fields
            numericFields.includes(field.actualFieldName) && // Only numeric fields
            field.controlType !== "Combo Box" // Exclude dropdowns
        )
        .map((field) => field.actualFieldName);

    // Step 4: Validate Numeric Fields
    // for (const fieldName of visibleNumericFields) {
    //   const fieldConfig =
    //     initiativeDetail?.data?.listInitiativeDetailEntity.find(
    //       (field) => field.actualFieldName === fieldName
    //     );

    //   if (!fieldConfig || fieldConfig.controlType === "Combo Box") {
    //     continue; // Skip dropdowns
    //   }

    //   const fieldValue = formDataState[fieldName]?.trim();

    //   // Check if the field is mandatory and empty
    //   if (fieldConfig.mandatory === 1 && (!fieldValue || fieldValue === "")) {
    //     toast.error(`'${fieldConfig.label}' should not be left blank.`);
    //     return;
    //   }

    //   // Check if the user entered a non-numeric value (even for non-mandatory fields)
    //   if (fieldValue && isNaN(fieldValue)) {
    //     toast.error(
    //       `Please enter only numeric values for '${fieldConfig.label}'.`
    //     );
    //     return;
    //   }

    //   // Ensure the number is positive
    //   if (fieldValue && Number(fieldValue) <= 0) {
    //     toast.error(
    //       `Please enter only positive numeric values for '${fieldConfig.label}'.`
    //     );
    //     return;
    //   }
    // }
    // Step 4: Validate Numeric Fields
    for (const fieldName of visibleNumericFields) {
      const fieldConfig =
        initiativeDetail?.data?.listInitiativeDetailEntity.find(
          (field) => field.actualFieldName === fieldName
        );

      if (!fieldConfig || fieldConfig.controlType === "Combo Box") {
        continue; // Skip dropdowns
      }

      const fieldValue = formDataState[fieldName];
      const trimmedValue = fieldValue?.toString().trim();

      // ✅ If the field is mandatory and empty
      // if (fieldConfig.mandatory === 1 && (!trimmedValue || trimmedValue === "")) {
      //   toast.error(`'${fieldConfig.label}' should not be left blank.`);
      //   return;
      // }

      // ✅ If optional and empty, skip validation
      if (
        fieldConfig.mandatory !== 1 &&
        (!trimmedValue || trimmedValue === "")
      ) {
        continue;
      }

      // ✅ If filled, check if numeric and positive
      // if (isNaN(trimmedValue)) {
      //   toast.error(
      //     `Please enter only numeric values for '${fieldConfig.label}'.`
      //   );
      //   return;
      // }

      // if (Number(trimmedValue) < 0) {
      //   toast.error(
      //     `Please enter only positive numeric values for '${fieldConfig.label}'.`
      //   );
      //   return;
      // }
    }

    // Step 5: Check if the title already exists
    const existingTitle =
      initiativeDetail?.data?.listInitiativeDetailEntity.find(
        (item) =>
          item.fieldName === "Title" &&
          item.controlValue === formDataState["Initiative Title"]
      );

    if (existingTitle) {
      toast.error("Initiative Title already exists");
      return; // Stop further execution
    }

    const url = `/api/InitiativeDetail/WithDrawInitiative?UserID=${userID}&IdeaID=${ideaID}`;

    try {
      const result = await AxiosInstance1.put(
        url,
        {} // Empty request body (if no data is being sent)
        // {
        //   headers: {
        //     Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
        //   },
        // }
      );

      // Check the API response
      if (result.data && result.data.data && result.data.data.length > 0) {
        const responseResult = result.data.data[0].result;

        // Case-sensitive check for "success"
        if (responseResult === "Success") {
          toast.success("Initiative Withdrawn successfully!", {
            position: "top-right",
            autoClose: 3000, // Close after 3 seconds
          });
          setRefresh1(!refresh);
        } else {
          // Show the result message in an error toast
          toast.error(responseResult);
        }
      } else {
        // Handle unexpected response format
        toast.error("Unexpected response from the server.");
      }
    } catch (err) {
      // Show error toast for network or server errors
      toast.error("Failed to withdraw initiative. Please try again.");
      console.error("Error withdrawing initiative:", err);
    }
  };

  // Added by Gauri to create a new function for pre-validation for Submit/Approve/Push Back on 07 Apr 2025
  const handlePreValidation = async (action) => {
    //Added by Parth.G
    if (!(action === "Push Back")) {
      if (!validateMandatoryFields()) return;
      if (!validateDateFields()) return;
      if (!validateNumericFields()) return;
    }

    setLoading(true);

    // Get the initiative title for messages
    const editedInitiative = initiativesData?.find(
      (init) => init.ideaIdPk === initiativesID
    );
    const initiativeTitle = editedInitiative ? editedInitiative.title : " ";

    const accessToken = sessionStorage.getItem("access_token");
    let validationUrl = "";

    // Determine which validation endpoint to use
    switch (action) {
      case "Submit":
        validationUrl = `/api/InitiativeWorflowActions/ValidateSubmit?IdeaID=${ideaID}`;
        break;
      case "Approve":
        validationUrl = `/api/InitiativeWorflowActions/ValidateApprove?IdeaID=${ideaID}&UserID=${userID}`;
        break;
      case "Reject":
      case "Push Back": // Handle "Push Back" as "Reject"
        validationUrl = `/api/InitiativeWorflowActions/ValidateReject?IdeaID=${ideaID}&UserID=${userID}`;
        break;
      default:
        setLoading(false);
        return false;
    }

    try {
      // Run validation
      const validationResponse = await AxiosInstance1.get(validationUrl, {
        // headers: {
        //   Authorization: `Bearer ${accessToken}`,
        // },
      });

      const validationResult = validationResponse?.data?.data?.[0]?.result;

      // If validation fails, show error and return false
      if (validationResult !== "Success") {
        const message = validationResult.replace(/\r\n/g, "\n");
        toast.error(message);
        setLoading(false);
        return false;
      }

      // If validation passes, return true
      setLoading(false);
      return true;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Validation error occurred.";
      toast.error(errorMessage);
      console.error("Error during validation:", error);
      setLoading(false);
      return false;
    }
  };

  // Simplify your submit action function since validation was already done
  const handleSubmitAction = async () => {
    setLoading(true);

    // Get the action and initiative title
    let action = modalTitle;
    if (action === "Push Back") {
      action = "Reject";
    }

    if (action === "Quick Notification") {
      if (!comments || comments.trim() === "") {
        toast.error("Comments should not be left blank");
        setLoading(false);
        return;
      }
      try {
        const url = `/api/QuickNotification/InsQuickNotification?IdeaId=${initiativesID}&UserId=${userID}&Remark=${encodeURIComponent(
          comments
        )}`;
        const response = await AxiosInstance1.post(url, {});
        const notificationEntity = response.data?.data?.NotificationEntity;

        if (response.data?.message === "Success") {
          if (
            Array.isArray(notificationEntity) &&
            notificationEntity.length > 0
          ) {
            // Check if all statuses are AlreadyExists
            const allAlreadyExists = notificationEntity.every(
              (item) => item.status === "AlreadyExists"
            );
            if (allAlreadyExists) {
              toast.info("Notification is already sent.");
            } else {
              toast.success("Notification sent successfully!");
            }
          } else {
            toast.success("Notification sent successfully!");
          }
          closeModal();
          setRefresh1((prev) => !prev);
        } else {
          toast.error(response.data?.message || "Failed to send Notification.");
        }
      } catch (error) {
        toast.error("An error occurred while sending Notification.");
        console.error(error);
      } finally {
        setLoading(false);
      }
      return;
    }

    //Added by parth.G on 16-04-2025 to handle submit action for submit button
    if (action === "Submit") {
      // action = "Reject";
      handleSave();
    }

    if (action === "Approve") {
      // action = "Reject";
      handleSave();
    }

    const editedInitiative = initiativesData?.find(
      (init) => init.ideaIdPk === initiativesID
    );
    const initiativeTitle = editedInitiative ? editedInitiative.title : " ";

    const accessToken = sessionStorage.getItem("access_token");

    try {
      // Check for comments
      if (!comments || comments.trim() === "") {
        toast.error("Comment should not be left blank");
        setLoading(false);
        return;
      }

      // Validation already done, proceed directly to action
      const response = await AxiosInstance1.put(
        `/api/InitiativeWorflowActions/WorkflowActions?IdeaID=${ideaID}&Action=${action}&UserID=${userID}&Comments=${comments}`,
        {}
        // {
        //   headers: {
        //     Authorization: `Bearer ${accessToken}`,
        //   },
        // }
      );

      // Modified by Gauri to add custom Toast Messages as per the Action on 16 Apr 2025
      let successMessage = "";
      switch (action) {
        case "Submit":
          // Modify By Madhuri.K On 25-04-2025
          successMessage = "Initiative Submitted Successfully";
          break;
        case "Approve":
          // Modify By Madhuri.K On 25-04-2025
          successMessage = "Initiative Approved Successfully";
          break;
        case "Reject":
          // Modify By Madhuri.K On 25-04-2025
          successMessage = "Initiative Pushback Successfully";
          break;
        default:
          successMessage = "Action completed successfully!";
      }

      toast.success(successMessage);

      // Handle email if needed
      const emailData =
        response?.data?.data?.listWorkflowActionResponseEntity[0];
      if (emailData?.message === "Success") {
        await sendSubmitActionEmail(emailData);
      }

      closeModal();
      setRefresh1(!refresh);
      handleGoBack();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "An error occurred while submitting the action.";
      toast.error(errorMessage);
      console.error("Error while submitting the action:", error);
    } finally {
      setLoading(false);
    }
  };

  // Added by Gauri to send mail after save on 25 Mar 2025
  const sendSubmitActionEmail = async (emailData) => {
    try {
      const emailUrl = `/api/EmailService/SendMail`;
      const params = {
        fromAddress: emailData.fromAddress,
        toAddress: emailData.toAddress,
        ccAddress: emailData.ccEmailAddress,
        subject: emailData.subject.replace(/\r\n/g, " "),
        body: emailData.body.replace(/\r\n/g, "<br>"),
        isHtml: 1,
      };

      const token = sessionStorage.getItem("access_token");
      const response = await AxiosInstance1.post(emailUrl, params, {
        // headers: {
        //   Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
        // },
      });

      if (response.status >= 200 && response.status < 300) {
        if (!response.data || response.data?.result === "Success") {
          toast.success("Email sent successfully!!");
        } else {
          toast.error("Failed to send Email.");
        }
      } else {
        toast.error(`Email failed with status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error sending email:", error);
      toast.error("An error occurred while sending the email.");
    }
  };

  const renderDynamicButtons = () => {
    const linkAccessList =
      initiativeLinkAccess?.data?.listInitiativeLinkAccessEntity || [];
    const displayButtons = linkAccessList.filter(
      (button) => button.display === 1
    );

    const buttonTexts = displayButtons
    .filter((button) => button.linkName !== "Delegate")
    .map((button, index) => (
      <span
        key={index}
        onClick={() => handleButtonClick(button.linkName)}
        style={{
          cursor: "pointer",
          marginRight: index < displayButtons.length - 1 ? "0.3rem" : "0",
          marginLeft: "0.3rem",
          fontSize: "0.9em"
        }}
      >
        {button.linkName}
      </span>
    ));

    // Show Delegated Access icon only if there is a "Delegate" button with display === 1
    const showDelegatedAccess = displayButtons.some(
      (button) => button.linkName === "Delegate" && button.display === 1
    );

    if (buttonTexts.length === 0 && !showDelegatedAccess) {
      return null;
    }
    return (
      <div style={{ textAlign: "right" }}>
        <Stack horizontal tokens={{ childrenGap: 10 }} verticalAlign="center">
          <Tooltip title="Current Stage" arrow>
            <Image
              src={currentstage}
              alt="Dynamic Image"
              width={20}
              height={20}
              styles={{ root: { marginRight: "0.2em", cursor: "pointer" } }}
              onClick={handleOpenDetailsModal}
            />
          </Tooltip>
          {showDelegatedAccess && (
            <>
              {/* <Divider
            orientation="vertical"
            flexItem            //  makes it the full height of the icons
            sx={{ mx: 1, borderWidth: 1, borderColor: "#000" }}   // borderWidth → “thickness”
          />          */}
              <span style={{ marginLeft: "0.2em" }}>|</span>
              <Tooltip title="Delegate Your Access" arrow>
                <Image
                  src={DelegatedTo}
                  alt="Dynamic Image"
                  width={20}
                  height={20}
                  ml="0.2em"
                  styles={{ root: { marginRight: "0.3em", cursor: "pointer", marginLeft: "0.3rem !important" }}}
                  onClick={handleOpenDelegatedToModal}
                />
              </Tooltip>
            </>
          )}
          {buttonTexts.length > 0 && buttonTexts.reduce((prev, curr) => [prev, " | ", curr], [])}
        </Stack>
      </div>
    );
  };

  const handleDrawerOpen = () => setDrawerOpen(true);
  const handleDrawerClose = () => setDrawerOpen(false);
  const handleButtonClick = async (linkName) => {
    console.log("handleButtonClick", linkName);

    // Added by Gauri to handle workflow action buttons that need validation on 07 Apr 2025
    if (
      ["Submit", "Approve", "Push Back", "Quick Notification"].includes(
        linkName
      )
    ) {
      // Run validation before opening modal
      // Added by Shivam to add Quick Notification button that doesn't need validation on 08 Apr 2025
      // const isValid = await handlePreValidation(linkName);
      const isValid =
        linkName === "Quick Notification"
          ? true
          : await handlePreValidation(linkName);
      if (isValid) {
        // Only open modal if validation passes
        setModalTitle(linkName);
        setIsModalOpen(true);
      }
      return; // Exit function after handling these special cases
    }

    switch (linkName) {
      case "Save":
      case "Save As Draft":
        handleSave(linkName);
        break;
      case "Withdraw Initiative":
        handleWithdrawInitiative();
        break;
      // case "Submit":
      // case "Approve":
      // case "Push Back":
      case "Withdraw Initiative": // Added Reject option
        // Added By Madhuri.k on 05-04-2025
        if (!validateMandatoryFields()) return;
        if (!validateDateFields()) return;
        if (!validateNumericFields()) return;
        openModal1(linkName);
        break;
      case "Show History": // Added Reject option
        handleOpenDrawer(initiativesID); // Open the modal with the respective action
        break;
      case "Back":
        handleGoBack();
      case "Workflow Information":
        handleDrawerOpen();
        break;
      case "Prioritization CheckList":
        setOpen(true);
        break;
      case "Manage Workflow":
        setOpen1(true);
        break;
      default:
        break;
    }
  };
  return (
    <div className="container-fluid mt-3">
      <div className="d-flex justify-content-end">{renderDynamicButtons()}</div>
      <form>
        <div>{renderFormElements()}</div>
      </form>
      {isModalOpen && (
        <div className={classNames.modalWrapper}>
          <div className={classNames.modal}>
            <div
              className={classNames.header}
              style={{
                backgroundColor: "#f0f0f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.5rem 1rem",
              }}
            >
              <h6>{modalTitle}</h6>

              <IconButton
                onClick={closeModal}
                style={{
                  position: "absolute",
                  top: "20px",
                  right: "20px",
                  border: "none",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <Tooltip title="Close">
                  <CloseIcon />
                </Tooltip>
              </IconButton>
            </div>
            <div className={classNames.body}>
              <TextField
                label={`Comments for ${
                  modalTitle === "Quick Notification"
                    ? "Next Approval"
                    : modalTitle
                }`}
                multiline
                rows={4}
                value={comments}
                //Added by Shivam for maxlength 250 char when modalTitle is Quick Notification on 08/07/25
                inputProps={
                  modalTitle === "Quick Notification" ? { maxLength: 250 } : {}
                }
                onChange={(ev, newValue) => {
                  if (
                    modalTitle === "Quick Notification" &&
                    newValue.length > 250
                  ) {
                    setComments(newValue.slice(0, 250));
                  } else {
                    setComments(newValue);
                  }
                }}
                // onChange={(ev, newValue) => setComments(newValue)}
              />
            </div>
            <div className={classNames.footer}>
              <PrimaryButton onClick={handleSubmitAction} disabled={loading}>
                {loading
                  ? "Submitting..."
                  : modalTitle === "Quick Notification"
                  ? "Notify"
                  : modalTitle}
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}

      {openDetailsModal && (
        <InitiativeDetailsModal
          open={openDetailsModal}
          handleClose={handleClose}
          initiativesID={initiativesID}
        />
      )}
      {/* Added By Madhuri.K On 08-07-2025 */}
      {DelegatedToModal && (
        <DelegatedAccessModal
          open={DelegatedToModal}
          handleClose={handleDelegatedClose}
          initiativesID={initiativesID}
          NodID={natureofDemandID}
          NodRevID={natureOfDemandRevisionID}
          initiativesData={initiativesData}
          natureofDemand={natureofDemand}
        />
      )}
      <PrioritizationCheckList
        prioritizationCheckList={prioritizationCheckList}
        open={open}
        setOpen={setOpen}
        setRefresh1={setRefresh1}
        refresh={refresh}
      />
      <InitiativeHistoryDrawer12
        initiativeId={initiativesID}
        open={isDrawerOpen}
        onClose={handleCloseDrawer}
      />
      {/* Passed initiativesData by Gauri for manage workflow stages on 24 Mar 2025 */}
      <WorkflowDrawer
        initiativesID={initiativesID}
        initiativesData={initiativesData}
        open={open1}
        setOpen={setOpen1}
        handleGoBack={handleGoBack}
      />
      <ActionItems
        initiativeActioItems={initiativeActioItems}
        open={aopen}
        setOpen={setAOpen}
      />
      <WorkflowInfo
        open={drawerOpen}
        onClose={handleDrawerClose}
        initiativesID={initiativesID}
      />
    </div>
  );
}

export default BasicDetailEdit;
