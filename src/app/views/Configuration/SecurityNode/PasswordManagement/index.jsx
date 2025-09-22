import React, { useState, useEffect } from "react";
import PasswordDetailsForm from "./PasswordDetailsForm";
// Added references by Gauri
import "../../../../style_custom.css";
import { PrimaryButton, Stack } from "@fluentui/react";
import ShowHistoryDrawer from "./ShowHistoryDrawer";
import AxiosInstance1 from "app/hooks/AxiosInstance/AxiosInstance1";
import { toast } from "react-toastify";
// End of Added references by Gauri

const PasswordManagement = () => {
  const [passwordData, setPasswordData] = useState([]);
  const [formValues, setFormValues] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [refresh, setRefresh] = useState(false);

  const userdata = JSON.parse(sessionStorage.getItem("user"));
  const employeeName = userdata?.userName;

  const fetchPasswordData = async () => {
    const companyInfoID = 1;
    try {
      // Build query params
      const params = {
        CompanyInfoID: companyInfoID,
      };

      const url = `/api/SecurityMasters/GetPasswordMgt`;
      const response = await AxiosInstance1.get(url, { params });

      if (response.status !== 200) {
        console.error("Response not OK:", response.status);
        return;
      }

      const result = response?.data;
      console.log("NOI API Raw Response:", result);

      const dataList = result?.users?.[0] || [];
      setPasswordData(dataList);
    } catch (error) {
      console.error("Fetch NOI error:", error.message);
    }
  };

  useEffect(() => {
    fetchPasswordData();
  }, [refresh]);

  const handleDrawerOpen = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const handleSave = async () => {
    if (!formValues) {
      toast.error("No form data to save");
      return;
    }
    console.log("formValues.minLength", formValues.minLength)
    console.log("formValues.maxLength", formValues.maxLength)
    if (Number(formValues.minLength) > Number(formValues.maxLength)) {
      toast.error("The 'Minimum Length' should not be greater than 'Maximum Length'.");
      return;
    }
    if (Number(formValues.minLength) < 5) {
      toast.error("'Minimum Length' should not be less than 5");
      return;
    }
    if (Number(formValues.maxLength) < 7) {
      toast.error("'Maximum Length' should not be less than 7 ");
      return;
    }

    // MANDATORY FIELD CHECKS (blank validation)
    const mandatoryMappings = [
      { checkbox: "enablePwdLength", fields: ["minLength", "maxLength"], label: "Minimum/Maximum Length" },
      // { checkbox: "enableAlphaNumSpecialChar", fields: ["Alphabets", "Numerals", "SpecialCharacter"], label: "Alphabet(s)/Numeral(s)/Special Character(s)" },
      { checkbox: "enablePassPhrases", fields: ["durationDays"], label: "Day's" },
      { checkbox: "enablePreviousPassCheck", fields: ["AddCount"], label: "Count" },
      { checkbox: "enablePassLockoutDuration", fields: ["durationMins"], label: "Duration" },
      { checkbox: "enableLockUserID", fields: ["AccessAttempts"], label: "Locking Count" },
      { checkbox: "enableCaptcha", fields: ["InvalidAttempts"], label: "Captcha Count" },
    ];

    for (let mapping of mandatoryMappings) {
      if (formValues[mapping.checkbox]) {
        for (let field of mapping.fields) {
          if (!formValues[field] || String(formValues[field]).trim() === "") {
            toast.error(`${mapping.label} should not be left blank`);
            return;
          }
        }
      }
    }

    // collect all numeric values that need validation
    const numericFields = [
      formValues.minLength,
      formValues.maxLength,
      // formValues.Alphabets,
      // formValues.Numerals,
      // formValues.SpecialCharacter,
      formValues.durationDays,
      formValues.AddCount,
      formValues.durationMins,
      formValues.AccessAttempts,
      formValues.InvalidAttempts,
    ];

    // check each field
    for (let val of numericFields) {
      if (!val) continue; // skip blank values (allowed if checkbox disabled)
      if (isNaN(val) || Number(val) <= 0) {
        toast.error("Please enter only positive Integer");
        return;
      }
    }

    // Special handling for Alphabets, Numerals, SpecialCharacter
    const alphabets = Number(formValues.Alphabets) || 0;
    const numerals = Number(formValues.Numerals) || 0;
    const specials = Number(formValues.SpecialCharacter) || 0;

    // Only validate > 0 rule if all three are 0 (invalid) OR the field is non-zero but invalid
    if (formValues.enableAlphaNumSpecialChar) {
      // New Rule: sum check
      const total = alphabets + numerals + specials;
      if (total < formValues.minLength || total > formValues.maxLength) {
        toast.error(
          `Sum of Alphabet(s), Numeral(s) and Special Character(s) should be between ${formValues.minLength} and ${formValues.maxLength}`
        );
        return;
      }

      // Rule: at least one of them must be > 0
      if (alphabets === 0 && numerals === 0 && specials === 0) {
        toast.error("Please enter only positive Integer");
        return;
      }

      // Rule: Each non-zero must be a positive integer
      if ((alphabets < 0 || numerals < 0 || specials < 0) || [alphabets, numerals, specials].some(isNaN)) {
        toast.error("Please enter only positive Integer");
        return;
      }
    }

    const params = {
      companyInfoID: formValues.companyInfoID || 1,
      enableFirstTimeLogin: formValues.enableFirstTimeLogin,
      enablePwdOnReset: formValues.enablePwdOnReset,
      enablePwdLength: formValues.enablePwdLength,
      miniPwdLength: Number(formValues.minLength) || 0,
      maxPwdLength: Number(formValues.maxLength) || 0,
      allowSameLoginPwd: formValues.allowSameLoginPwd,
      enableAlphaNumSpecialChar: formValues.enableAlphaNumSpecialChar,
      // numOfAlpha: Number(formValues.Alphabets) || 0,
      // numOfNumerals: Number(formValues.Numerals) || 0,
      // numOfSpecial: Number(formValues.SpecialCharacter) || 0,
      numOfAlpha: formValues.enableAlphaNumSpecialChar ? alphabets : 0,
      numOfNumerals: formValues.enableAlphaNumSpecialChar ? numerals : 0,
      numOfSpecial: formValues.enableAlphaNumSpecialChar ? specials : 0,
      enableVirtualKeyboard: formValues.enableVirtualKeyboard,
      enablePassPhrases: formValues.enablePassPhrases,
      passPharsesDays: Number(formValues.durationDays) || 0,
      enablePreviousPassCheck: formValues.enablePreviousPassCheck,
      previousPassCount: Number(formValues.AddCount) || 0,
      enablePassLockoutDuration: formValues.enablePassLockoutDuration,
      passLockoutDuration: Number(formValues.durationMins) || 0,
      enableLockUserID: formValues.enableLockUserID,
      passLockingCount: Number(formValues.AccessAttempts) || 0,
      passCaptchaCount: Number(formValues.InvalidAttempts) || 0,
      isAutoPasswordCreation: formValues.isAutoPasswordCreation,
      enableCaptcha: formValues.enableCaptcha,
      createdDate: new Date().toISOString(),
      createdBy: employeeName,
      modifiedBy: employeeName,
      modifiedDate: new Date().toISOString()
    };

    try {
      const response = await AxiosInstance1.post(
        "/api/SecurityMasters/PostPasswordMgt",
        params
      );
      if (response.status === 200) {
        toast.success("Password Management Settings Updated Successfully");
        setRefresh(prev => !prev);
        return;
      }
    } catch (err) {
      console.error("Save error:", err);
      toast.error("Error while saving.");
    }
  };

  return (
    <div className="container mt-2">
      {/* <div className="d-flex justify-content-between gap-1 mb-2">
        <div className="title_name"> Password Management </div>
      </div> */}
      <Stack horizontal horizontalAlign="end" tokens={{ childrenGap: 15 }}>
        <PrimaryButton className="" onClick={handleDrawerOpen}>Show History</PrimaryButton>
        <PrimaryButton className="" onClick={handleSave}>Save</PrimaryButton>
      </Stack>

      <PasswordDetailsForm 
        passwordData={passwordData}
        onFormChange={setFormValues} 
      />
      
      {drawerOpen &&
        <ShowHistoryDrawer open={drawerOpen} onClose={handleDrawerClose} />
      }
    </div>
  );
};

export default PasswordManagement;
