import React, { useState } from "react";
import {
  Dialog,
  DialogType,
  DialogFooter,
  PrimaryButton,
  DefaultButton,
} from "@fluentui/react";
import { toast } from "react-toastify";
import AxiosInstance from "app/hooks/AxiosInstance/AxiosInstance";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";

const WithdrawModal = ({ open, onClose, initiativesID, employeeID, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
console.log(initiativesID, employeeID, "open, onClose, initiativesID, employeeID");
const handleConfirm = async () => {
    // Validate required parameters before making API call
    if (!initiativesID || !employeeID) {
      toast.error("Missing required information. Please try again.");
      console.error("Missing parameters:", { initiativesID, employeeID });
      return;
    }
    setIsLoading(true);
    try {
      const response = await AxiosInstance1.put(
        `/api/InitiativeDetail/WithDrawInitiative?UserID=${employeeID}&IdeaID=${initiativesID}`
      );

      // Check if the response is successful
      if (response.status === 200 || response.status === 204) {
        toast.success("Initiative Withdrawn Successfully");
        
        // Call onSuccess callback if provided to refresh parent data
        if (onSuccess) {
          onSuccess();
        }       
        onClose(); 
      } else {
        toast.error("Failed to withdraw initiative");
        console.error("API Error:", response.data);
      }
    } catch (error) {
      toast.error("Error withdrawing initiative");
      console.error("Error withdrawing initiative:", error);
    } finally {
      setIsLoading(false);
    }
  };

console.log(initiativesID, employeeID, "initiativesID, employeeID");
  return (
    <Dialog
      hidden={!open}
      onDismiss={onClose}
      dialogContentProps={{
        type: DialogType.normal,
        title: "Withdraw",
        subText:
          "Are you sure you want to Withdraw Initiative?",
      }}
    >
      <DialogFooter>
        <PrimaryButton onClick={handleConfirm} text={isLoading ? "Withdrawing..." : "Yes"} disabled={isLoading} />
        <DefaultButton onClick={onClose} text="No" disabled={isLoading} />
      </DialogFooter>
    </Dialog>
  );
};

export default WithdrawModal;
