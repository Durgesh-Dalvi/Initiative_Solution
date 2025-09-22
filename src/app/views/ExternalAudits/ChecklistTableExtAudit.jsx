import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Box, Button, Typography } from "@mui/material";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { toast } from "react-toastify";
import { Table } from "react-bootstrap";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

// Added ChecklistTableExtAudit by Gauri to bind checklist on 08 Apr 2025
const ChecklistTableExtAudit = ({ setRefresh, refresh, checkListID, RevisionID, checkListResponse, initiativeID, stageID, fetchCheckListResponseData }) => {
  const initiativeData = checkListResponse?.data?.listExternalAuditChecklistResponsesEntity;

  const [selectedOptions, setSelectedOptions] = useState({});
  const userdata = JSON.parse(sessionStorage.getItem("user"));

  const employeeId = userdata?.employeeId;
  const [comments, setComments] = useState({});
  const [priorChecklistID, setPriorChecklistID] = useState([]);
  const [externalAuditChecklist, setExternalAuditChecklist] = useState([]);
  const [uniqueID, setUniqueID] = useState(stageID);
  console.log("ChecklistTableExtAudit uniqueID", uniqueID)

  // setExternalAuditChecklist(checkListResponse?.data?.listExternalAuditChecklistResponsesEntity);
  useEffect(() => {
    if (checkListResponse?.data?.listExternalAuditChecklistResponsesEntity) {
      const formattedData = JSON.parse(JSON.stringify(checkListResponse.data.listExternalAuditChecklistResponsesEntity));
      
      // Make sure selected options are correctly mapped
      formattedData.forEach(section => {
        if (section.checklistItems && Array.isArray(section.checklistItems)) {
          section.checklistItems.forEach(item => {
            // If responseID exists, make sure it's set as selectedOptionId for proper radio button selection
            if (item.responseID) {
              item.selectedOptionId = item.responseID;
            }
          });
        }
      });
      
      setExternalAuditChecklist(formattedData);
    }
  }, [checkListResponse]);

  console.log("checkListResponse externalAuditChecklist", externalAuditChecklist);

  const groupedData = useMemo(() => {
    return initiativeData?.reduce((acc, section) => {
      if (!acc[section.sectionName]) {
        acc[section.sectionName] = [];
      }
      acc[section.sectionName].push(section);
      return acc;
    }, {});
  }, [initiativeData]);

  useEffect(() => {
    if (initiativeData?.categoryId) {
      setPriorChecklistID(initiativeData.categoryId);
    }
  }, [initiativeData]);

  const handleScoreChange = (itemID, selectedOption) => {
    console.log("handleScoreChange", itemID, selectedOption);
    
    setExternalAuditChecklist(prev =>
      prev.map(section => ({
        ...section,
        checklistItems: section.checklistItems.map(item =>
          item.itemID === itemID
            ? {
                ...item,
                selectedOptionId: selectedOption.optionID,
                responseID: selectedOption.optionID, // Update responseID as well for consistency
                selectedOptionName: selectedOption.optionName
              }
            : item
        )
      }))
    );
  };

  const handleCommentChange = (itemID, value) => {
    console.log("handleCommentChange", itemID, value);
    
    setExternalAuditChecklist(prev =>
      prev.map(section => ({
        ...section,
        checklistItems: section.checklistItems.map(item =>
          item.itemID === itemID
            ? { ...item, comments: value }
            : item
        )
      }))
    );
  };

  useEffect(() => {
    console.log("Updated externalAuditChecklist:", externalAuditChecklist);
  }, [externalAuditChecklist]);

  const handleChecklistSave = useCallback(async () => {
    // Count total items and selected items in the externalAuditChecklist
    const totalItemsCount = externalAuditChecklist.reduce((total, section) => {
      return total + (section.checklistItems?.length || 0);
    }, 0);
    
    const selectedCount = externalAuditChecklist.reduce((total, section) => {
      const selectedInSection = section.checklistItems.filter(
        (item) => item.selectedOptionId !== undefined && item.selectedOptionId !== null
      ).length;
      return total + selectedInSection;
    }, 0);
    
    // If not all items are selected, show error and return
    if (selectedCount < totalItemsCount) {
      toast.error("Please fill all checklist items");
      return;
    }
    
    try {
      const checklistItemParamExternalAudit = externalAuditChecklist.flatMap((section) =>
        section.checklistItems.map((item) => ({
          checkListItemId: item.itemID || 0,
          contextId: externalAuditChecklist[0]?.ideaID || initiativeID || 0,
          comments: item.comments || "",
          approverID: employeeId || 0,
          checkListID: checkListID || 0,
          responseId: item.selectedOptionId || 0,
          revisionId: item.revisionId || RevisionID || 0, // Added RevisionID as fallback
          stageID: uniqueID || 0,
        }))
      );
      
      const payload = {
        ideaID: externalAuditChecklist[0]?.ideaID || initiativeID || 0,
      checklistItemParamExternalAudit,
      };
  
      console.log("Sending payload:", payload);
  
      const response = await AxiosInstance1.post(
      `/api/ExternalAudit/PostCheckListResponseExternalAUdit`,
      payload,
        {
          // method: "POST",
          headers: {
            "Content-Type": "application/json",
          // Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
          },
        // body: JSON.stringify(payload),
        }
      );
  
      const result = response.data;
      console.log("API Response:", result);
      
      // if (!response.ok) {
      //   console.error("API Error Response:", result);
      //   throw new Error(`Failed to save checklist data: ${result.message || 'Unknown error'}`);
      // }
  
      toast.success("Checklist data saved successfully!");
    fetchCheckListResponseData(); // Refresh checklist data
      
      if (setRefresh) {
      setRefresh((prev) => !prev);
      }
    } catch (error) {
      console.error("Error saving checklist data:", error);
      toast.error(`Failed to save checklist data: ${error.message}`);
    }
}, [
  externalAuditChecklist,
  employeeId,
  checkListID,
  initiativeID,
  stageID,
  RevisionID,
  uniqueID,
  setRefresh,
]);

  useEffect(() => {
    if (!priorChecklistID || !groupedData || Object.keys(groupedData).length === 0) {
      return;
    }
  
    setComments((prevComments) => {
      const newComments = { ...prevComments, [priorChecklistID]: { ...prevComments[priorChecklistID] } };
  
      Object.keys(groupedData).forEach((sectionName, sectionIndex) => {
        groupedData[sectionName].forEach((item, itemIndex) => {
          if (!newComments[priorChecklistID]?.hasOwnProperty(`${sectionIndex}-${itemIndex}`)) {
            newComments[priorChecklistID][`${sectionIndex}-${itemIndex}`] = item.comments || "";
          }
        });
      });
  
      return newComments;
    });
  }, [groupedData, priorChecklistID]);  

  useEffect(() => {
    if (groupedData && Object.keys(groupedData).length > 0) {
      const newSelectedOptions = { ...selectedOptions };
      
      Object.keys(groupedData).forEach((sectionName, sectionIndex) => {
        if (!newSelectedOptions[sectionIndex]) {
          newSelectedOptions[sectionIndex] = {};
        }
        
        groupedData[sectionName].forEach((item, itemIndex) => {
          if (item.responseID) {
            newSelectedOptions[sectionIndex][itemIndex] = item.responseID;
          }
        });
      });
      
      setSelectedOptions(newSelectedOptions);
    }
  }, [groupedData]);

  return (
    <div className="accordion-body mt-2">
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 2,
          alignItems: "center",
          marginBottom: 1,
        }}
      >
        <Button
          variant="contained"
          color="primary"
          onClick={handleChecklistSave}
          sx={{
            paddingX: 2,
            textTransform: "none",
            "&:hover": { backgroundColor: "#17a2b8" },
          }}
        >
          Save
        </Button>
      </Box>

      {/* Added Checklist Ratings by Gauri on 10 Apr 2025 */}
      <Box
          sx={{
            // border: 1,
            backgroundColor: "#f7f7f7",
            borderColor: "divider",
            borderRadius: 2,
            textAlign: "center",
            p: 1,
            marginBottom: 2
          // }}> Rating : [0.00%]
          }}>   Rating : {
            externalAuditChecklist?.reduce((total, checklist) => 
              total + (checklist.sectionRating || 0), 0).toFixed(2)
          }%
      </Box>
      <Box 
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 2,
          p: 2,
          boxShadow: 1,
        }}>
        {/* {externalAuditChecklist?.map((checklist, index) => ( */}
          <div>
            {/* <p style={{ fontSize: "14px" }}>{checklist.sectionName}</p> */}
            <Table className="table details-table">
              <thead>
                <tr>
                  <th>Checklist Items</th>
                  <th>W%</th>
                  <th>Scores</th>
                  <th>Rationale</th>
                </tr>
              </thead>
              {externalAuditChecklist?.map((checklist, index) => (
                <tbody>
                  <tr className="bglightblue">
                    <td>
                      <strong>{checklist.sectionName}</strong>
                    </td>
                    <td>{checklist.sectionWattage}%</td>
                    <td colSpan="2" className="text-center">
                      Section Rating : [{(
                        (checklist.sectionRating * 100) /
                        checklist.sectionWattage
                      ).toFixed(2)}% of{" "}
                      {(checklist.sectionWattage).toFixed(2)} ={" "}
                      {(checklist.sectionRating).toFixed(2)}
                      ]
                    </td>
                  </tr>

                  {checklist.checklistItems?.map((item) => (
                    <tr key={item.itemID}>
                      <td>{item.itemName}</td>
                      <td>{item.itemWattage}</td>
                      <td>
                        {item.listChecklistAnswerSetEntity?.map((option) => (
                          <label
                            key={option.optionID}
                            style={{ marginRight: "10px" }}
                          >
                            <input
                              type="radio"
                              name={`response-${item.itemID}`}
                              value={option.optionID}
                              className="me-1"
                              checked={
                                item.selectedOptionId === option.optionID ||
                                item.responseID === option.optionID
                              }
                              onChange={() =>
                                handleScoreChange(item.itemID, option)
                              }
                            />
                            {option.optionName}
                          </label>
                        ))}
                      </td>
                      <td>
                        <textarea
                          rows="3"
                          style={{ fontSize: "12px" }}
                          value={item.comments || ""}
                          onChange={(e) =>
                            handleCommentChange(item.itemID, e.target.value)
                          }
                          placeholder="Enter comment"
                          className="form-control"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </Table>
          </div>
      </Box>
    </div>
  );
};

export default ChecklistTableExtAudit;
