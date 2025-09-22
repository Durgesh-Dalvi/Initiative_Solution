import React, { useState, useEffect } from "react";
import moment from "moment";
import { Stack, Image } from "@fluentui/react";
import { ImageFit } from "@fluentui/react/lib/Image";

const BasicDetailsMb = ({
  initiativesID,
  image,
  initiativeDetail = {},
  initiativeStage = {},
  iniLastComment = {},
  onBack, // Add onBack prop for handling back navigation
}) => {
  const [formDataState, setFormDataState] = useState({});
  

  // Handle back navigation
  const handleBack = () => {
    if (onBack) {
      onBack();
    }
  };

  // Get data from initiativeStageDetailsEntity
  const stageData = initiativeStage?.data?.initiativeStageDetailsEntity?.[0];

  // Get data from initiativeStageDetailsEntity
  const lastCommentData = iniLastComment?.data?.listInitiativeWorkflowEntity;

  useEffect(() => {
    if (initiativeDetail?.data?.listInitiativeDetailEntity) {
      const initialData = {};
      initiativeDetail.data.listInitiativeDetailEntity?.forEach((field) => {
        const { actualFieldName, controlValue } = field;

        // Handle date fields - check multiple ways to identify date fields
        if ((actualFieldName?.toLowerCase().includes("date") ||
          field.controlType === "Date" ||
          field.controlType === "DatePicker" ||
          field.label?.toLowerCase().includes("date")) &&
          controlValue) {

          // Try parsing with multiple formats
          let parsedDate = moment(controlValue, [
            "YYYY-MM-DDTHH:mm:ss.SSSZ",
            "YYYY-MM-DDTHH:mm:ss",
            "YYYY-MM-DD",
            "MMM D YYYY h:mmA",
            "MM/DD/YYYY",
            "DD/MM/YYYY",
            "YYYY/MM/DD",
            moment.ISO_8601
          ], true);

          if (!parsedDate.isValid()) {
            // Try as timestamp
            parsedDate = moment(parseInt(controlValue));
          }

          if (!parsedDate.isValid()) {
            // Last attempt
            parsedDate = moment(controlValue);
          }

          if (parsedDate.isValid()) {
            initialData[actualFieldName] = parsedDate.toISOString();
          } else {
            // Keep original value if parsing fails
            initialData[actualFieldName] = controlValue;
          }

          // Debug logging for date fields
          console.log(`Processing Date Field ${actualFieldName}:`, {
            originalValue: controlValue,
            parsedValid: parsedDate.isValid(),
            finalValue: initialData[actualFieldName],
            fieldLabel: field.label,
            controlType: field.controlType
          });
        } else {
          initialData[actualFieldName] = controlValue || "";
        }
      });
      setFormDataState(initialData);
      console.log("Final formDataState:", initialData);
    }
  }, [initiativeDetail]);

  const getDisplayValue = (field, value) => {
    // Handle special fields from initiativeStage
    if (field.actualFieldName === "BusinessUnitID") {
      return stageData?.businessGroup || "Not Selected";
    }
    if (field.actualFieldName === "OrganizationUnit") {
      return stageData?.organizationunit || "Not Selected";
    }
    if (field.actualFieldName === "DeliveryUnit") {
      return stageData?.deliveryUnit || "Not Selected";
    }
    if (field.actualFieldName === "DeliveryTeam") {
      return stageData?.deliveryTeam || "Not Selected";
    }

    // Handle other field types
    if (field.controlType === "Combo Box") {
      if (!value) return "Not Selected";
      const option = field.initiativeDetailDropDownEntity?.find(
        item => item.id === value || item.id === parseInt(value)
      );
      return option ? option.name : "Not Selected";
    }

    // Handle Date fields - check both controlType and actualFieldName
    if (field.controlType === "Date" ||
      field.controlType === "DatePicker" ||
      field.actualFieldName?.toLowerCase().includes("date") ||
      field.label?.toLowerCase().includes("date")) {

      if (!value || value === "" || value === null || value === undefined) {
        return "Not Specified";
      }

      // Try multiple date formats including the format from your console output
      let parsedDate = moment(value, [
        "MMM D YYYY h:mmA",        // "May 22 2025  6:30PM" - your specific format
        "MMM D YYYY  h:mmA",       // "May 22 2025  6:30PM" - with double space
        "MMMM D YYYY h:mmA",       // "May 22 2025 6:30PM" - full month name variation
        "MMMM D YYYY  h:mmA",      // "May 22 2025  6:30PM" - full month name with double space
        "YYYY-MM-DDTHH:mm:ss.SSSZ", // ISO format with timezone
        "YYYY-MM-DDTHH:mm:ss",      // ISO format without timezone
        "YYYY-MM-DD",               // Simple date format
        "MM/DD/YYYY",               // US format
        "DD/MM/YYYY",               // EU format
        "YYYY/MM/DD",               // Alternative format
        moment.ISO_8601
      ], true); // strict parsing

      if (!parsedDate.isValid()) {
        // Try parsing as timestamp
        const numValue = parseInt(value);
        if (!isNaN(numValue)) {
          parsedDate = moment(numValue);
        }
      }

      if (!parsedDate.isValid()) {
        // Last attempt - let moment auto-detect
        parsedDate = moment(value);
      }

      // Debug logging to see what's happening with date parsing
      console.log(`Date parsing debug for ${field?.label}:`, {
        originalValue: value,
        parsedDate: parsedDate.isValid() ? parsedDate.format("DD/MM/YY") : "Invalid",
        isValid: parsedDate.isValid(),
        momentObject: parsedDate
      });

      // Always return DD/MM/YY format for all date fields, or original value if parsing fails
      if (parsedDate.isValid()) {
        return parsedDate.format("DD/MM/YY");
      } else {
        // If all parsing attempts fail, try one more aggressive approach
        console.warn(`Failed to parse date: ${value}. Attempting fallback parsing.`);

        // Try to extract date parts manually for formats like "May 22 2025  6:30PM"
        const dateRegex = /(\w+)\s+(\d+)\s+(\d{4})/;
        const match = value.match(dateRegex);

        if (match) {
          const [, month, day, year] = match;
          const fallbackDate = moment(`${month} ${day} ${year}`, "MMM D YYYY");

          if (fallbackDate.isValid()) {
            console.log(`Fallback parsing successful for: ${value}`);
            return fallbackDate.format("DD/MM/YY");
          }
        }

        // If everything fails, return "Invalid Date" instead of the original value
        return "Invalid Date";
      }
    }

    return value || "Not Specified";
  };

  const getPreviousStageComments = () => {
    
    if (!lastCommentData === undefined || lastCommentData?.length === 0) {
      const latestApproval = lastCommentData[lastCommentData?.length - 1];

      if (!latestApproval) return "Not Specified";

      const approvedDate = latestApproval?.eventTime
        ? moment(latestApproval?.eventTime).format("DD/MM/YY")
        : "Not Specified";

      return `User name: ${latestApproval?.employeeName || "Not Specified"}
                          Approval Date: ${approvedDate}
                          Comments: ${latestApproval?.comments || "Not Specified"}`;
    }
  };

  const renderFormElements = () => {
    let pimage = "";
    let profileField = null;
    let initiativeCodeField = null;
    const allFields = [];

    if (initiativeDetail?.data?.listInitiativeDetailEntity) {
      const fields = Array?.isArray(initiativeDetail?.data?.listInitiativeDetailEntity)
        ? [...initiativeDetail?.data?.listInitiativeDetailEntity]
        : [];

      const applicableFields = fields?.filter((field) =>
        field?.applicable === 1 && field?.label !== "RequestStageID"
      );

      applicableFields?.forEach((field) => {
        if (field.id === -1) {
          pimage = field.controlValue;
        }

        // Skip InitiativeImage field
        if (field?.label === "InitiativeImage" || field?.actualFieldName === "InitiativeImage") {
          return; // Skip this field entirely
        }

        const fieldValue = formDataState[field?.actualFieldName] !== undefined
          ? formDataState[field.actualFieldName]
          : field.controlValue;

        // Debug logging for date fields
        if (field.actualFieldName === "ExpectedStartDate" || field.actualFieldName === "ExpectedEndDate") {
          console.log(`Date Field Debug - ${field.actualFieldName}:`, {
            fieldValue,
            formDataStateValue: formDataState[field?.actualFieldName],
            controlValue: field?.controlValue,
            field: field
          });
        }


        const displayValue = getDisplayValue(field, fieldValue);
        console.log(allFields, "display value in mobile view");

        // Handle Initiative Code separately (this will be shown next to the image)
        if (field?.label === "Initiative Code" || field?.actualFieldName === "InitiativeCode") {
          initiativeCodeField = {
            label: field.label,
            value: displayValue
          };
        }
        else {
          // Handle Previous Stage Approval Comments specially
          if (field.label === "Previous Stage Approval Comments") {
            // const comments = getPreviousStageComments();            
            const comments = field.controlValue; 
            allFields.push(
              <div key={field.actualFieldName} className="field-container full-width">
                <div className="field-label">{field.label}</div>
                <div className="field-value">{comments}</div>
              </div>
            );
          } else {
            // Regular fields (including Initiative Title)
            allFields.push(
              <div key={field.actualFieldName} className="field-container">
                <div className="field-label">{field.label}</div>
                <div className="field-value">{displayValue}</div>
              </div>
            );
          }
        }
      });

      return (
        <div className="single-card">
          <div className="profile-section">
            <div className="profile-image-container">
              <Image
                src={pimage || "https://via.placeholder.com/72"}
                alt="Initiative Image"
                imageFit={ImageFit.cover}
                width={72}
                height={72}
                className="profile-image"
              />
            </div>
            <div className="profile-content">
              <div className="initiative-code">
                {initiativeCodeField && (
                  <>
                    <div className="field-label">{initiativeCodeField.label}</div>
                    <div className="field-value">{initiativeCodeField.value}</div>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="fields-grid">
            {allFields}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="mobile-responsive-container">
      <style jsx>{`
        .mobile-responsive-container {
          padding: 11px 0px;
          max-width: 100%;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background-color: #f8f9fa;
          min-height: 100vh;
        }

        .back-button-container {
          padding-bottom: 8px;
          display: flex;
          align-items: center;
        }

        .back-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: white;
          border: 1px solid rgba(162, 162, 162, 0.43);
          border-radius: 25px;
          padding: 10px 18px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;

          position: relative;
          overflow: hidden;
        }

        .back-button::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: white;
          transition: left 0.5s;
        }

        .back-button:active {
          transform: translateY(0);
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .back-arrow {
          width: 18px;
          height: 18px;
          transition: transform 0.3s ease;
        }
        .back-text {
          position: relative;
          z-index: 1;
        }

        .single-card {
          background: white;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          margin-bottom: 20px;
        }

        .fields-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 7px;
          margin-top: 20px;
        }

        .profile-section {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          color: white;
          margin-bottom: 8px;
        }

        .profile-image-container {
          flex-shrink: 0;
        }

        .profile-image {
          border-radius: 50%;
          border: 3px solid rgba(255, 255, 255, 0.3);
          object-fit: cover;
        }

        .profile-content {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          flex: 1;
          min-width: 0;
        }

        .field-container {
          padding: 12px 0;
          border-bottom: 1px solid #e9ecef;
        }

        .field-container:last-child {
          border-bottom: none;
        }

        .field-container.full-width {
          grid-column: 1 / -1;
        }

        .field-label {
          font-size: 12px;
          font-weight: 700;
          color: #495057;
          margin-bottom: 4px;
        }

        .profile-section .field-label {
          color: rgba(255, 255, 255, 0.9);
          font-size: 12px;
          font-weight: 700;
        }

        .field-value {
          font-size: 12px;
          font-weight: 400;
          color: #212529;
          word-break: break-word;
          line-height: 1.4;
          white-space: pre-line;
        }

        .profile-section .field-value {
          color: white;
          font-size: 12px;
          font-weight: 400;
        }

        /* Tablet responsive - 2 columns */
        @media (min-width: 768px) {
          .mobile-responsive-container {
            padding: 24px;
          }

          .single-card {
            padding: 24px;
          }

          .fields-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
          }

          .profile-section {
            padding: 20px;
          }

          .field-container.full-width {
            grid-column: 1 / -1;
          }

          .back-button-container {
            padding: 0 0 16px 0;
          }
        }

        /* Mobile responsive adjustments */
        @media (max-width: 767px) {
          .back-button {
            font-size: 13px;
            padding: 8px 16px;
          }
          
          .back-arrow {
            width: 16px;
            height: 16px;
          }
        }
      `}</style>

      {/* Animated Back Button */}
      <div className="back-button-container">
        <button className="back-button" onClick={handleBack}>
          <svg className="back-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 19-7-7 7-7" />
            <path d="M19 12H5" />
          </svg>
          <span className="back-text">Back</span>
        </button>
      </div>

      <div className="content-wrapper">
        {renderFormElements()}
      </div>
    </div>
  );
};

export default BasicDetailsMb;