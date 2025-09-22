import React, { useState } from "react";
import {
  Dialog,
  DialogType,
  DialogFooter,
  PrimaryButton,
  DefaultButton,
  TextField,
  Label,
  MessageBar,
  MessageBarType,
  Spinner,
  SpinnerSize,
  mergeStyleSets
} from "@fluentui/react";
import AxiosInstance from "app/hooks/AxiosInstance/AxiosInstance";
import { toast } from "react-toastify";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const SnoozeModal = ({ open, onClose, initiativesID, employeeID, onSuccess }) => {
  const [comments, setComments] = useState("");
  const [numberOfDays, setNumberOfDays] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const classNames = mergeStyleSets({
    dialogTitle: {  padding: '1em 1em 0' },
  })
  // Validation function
  const validateForm = () => {
    const errors = {};
    
    if (!comments.trim()) {
      errors.comments = "Comments field is required";
    }
    
    if (!numberOfDays.trim()) {
      errors.numberOfDays = "Number of Days field is required";
    } else if (isNaN(numberOfDays) || parseInt(numberOfDays) < 0) {
      errors.numberOfDays = "Please enter a valid number (0 or greater)";
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Reset form when modal opens/closes
  const resetForm = () => {
    setComments("");
    setNumberOfDays("");
    setError("");
    setValidationErrors({});
    setIsLoading(false);
  };

  // Handle modal close
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Handle save/submit
  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
       const response = await AxiosInstance1.put(
        `/api/InitiativeList/UpdateInitiativeActiveSnooz?InitiativeID=${initiativesID}&UserID=${employeeID}&Comments=${encodeURIComponent(comments)}&NoofDays=${numberOfDays}`
      );
      if (response.status === 200 || response.status === 204) {
              toast.success("Initiative Snooze Successfully");
                            if (onSuccess) {
        onSuccess();
      }
      resetForm();
      onClose(); 
            } else {
              toast.error("Failed to snooze initiative");
              console.error("API Error:", response.data);
            }
    } catch (error) {
      toast.error("Error updating snooze:", error);
      setError(error.message || "An error occurred while updating the snooze settings");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle input changes
  const handleCommentsChange = (event, newValue) => {
    setComments(newValue || "");
    // Clear validation error when user starts typing
    if (validationErrors.comments) {
      setValidationErrors(prev => ({ ...prev, comments: "" }));
    }
  };

  const handleNumberOfDaysChange = (event, newValue) => {
    setNumberOfDays(newValue || "");
    // Clear validation error when user starts typing
    if (validationErrors.numberOfDays) {
      setValidationErrors(prev => ({ ...prev, numberOfDays: "" }));
    }
  };

  return (
    <Dialog
      hidden={!open}
      onDismiss={handleClose}
      dialogContentProps={{
        type: DialogType.normal,
        title: "Snooze",
        showCloseButton: true
      }}
      modalProps={{
        isBlocking: false,
        styles: {
          padding: '1em 1em 0',
          main: {
            minWidth: '400px',
            maxWidth: '500px',
          }
        }
      }}
    >
      <>
        {/* Required indicator */}
        <div style={{ 
          textAlign: 'right', 
          // marginBottom: '10px',
          fontSize: '12px',
        }}>
          (<span style={{ color: '#a4262c' }}>*</span> Mandatory)
        </div>

        {/* Error message */}
        {error && (
          <MessageBar
            messageBarType={MessageBarType.error}
            isMultiline={false}
            onDismiss={() => setError("")}
            dismissButtonAriaLabel="Close"
            styles={{ root: { marginBottom: '15px' } }}
          >
            {error}
          </MessageBar>
        )}

        {/* Comments field */}
        <div style={{ marginBottom: '1em' }}>
          <Label required>
            Comments
          </Label>
          <TextField
            multiline
            rows={3}
            value={comments}
            onChange={handleCommentsChange}
            placeholder="Comments"
            errorMessage={validationErrors.comments}
            disabled={isLoading}
            styles={{
              fieldGroup: {
                minHeight: '80px'
              }
            }}
          />
        </div>

        {/* Number of Days field */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Label required>
            Number Of Days
          </Label>
          <TextField
            type="number"
            value={numberOfDays}
            onChange={handleNumberOfDaysChange}
            placeholder="0"
            errorMessage={validationErrors.numberOfDays}
            disabled={isLoading}
            min="0"
          />
        </div>
      </>

      <DialogFooter>
        <DefaultButton 
          onClick={handleClose} 
          text="Close" 
          disabled={isLoading}
        />
        <PrimaryButton 
          onClick={handleSave} 
          text={isLoading ? "Saving..." : "Save"}
          disabled={isLoading}
        />
        {isLoading && (
          <Spinner 
            size={SpinnerSize.small} 
            styles={{ root: { marginLeft: '10px' } }}
          />
        )}
      </DialogFooter>
    </Dialog>
  );
};

export default SnoozeModal;