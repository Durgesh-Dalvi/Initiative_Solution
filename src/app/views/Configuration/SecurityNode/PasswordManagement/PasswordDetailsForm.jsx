import React, { useEffect, useState } from "react";
import { Label, TextField, Stack, mergeStyles, getTheme, Text } from "@fluentui/react";
import { Checkbox } from "@mui/material";

const PasswordDetailsForm = ({ passwordData, onFormChange }) => {
  console.log("passwordData", passwordData)
  const initialState = {
    minLength: "",
    maxLength: "",
    Alphabets: "",
    Numerals: "",
    SpecialCharacter: "",
    durationDays: "",
    AddCount: "",
    durationMins: "",
    AccessAttempts: "",
    InvalidAttempts: "",

    // checkboxes
    enableFirstTimeLogin: false,
    enablePwdOnReset: false,
    enablePwdLength: false,
    allowSameLoginPwd: false,
    enableAlphaNumSpecialChar: false,
    enableVirtualKeyboard: false,
    enablePassPhrases: false,
    enablePreviousPassCheck: false,
    enablePassLockoutDuration: false,
    enableLockUserID: false,
    isAutoPasswordCreation: false,
    enableCaptcha: false,
  };

  const [formValues, setFormValues] = useState(initialState);

  useEffect(() => {
    if (onFormChange) {
      onFormChange(formValues);
    }
  }, [formValues, onFormChange]);

  useEffect(() => {
    if (passwordData) {
      setFormValues({
        minLength: passwordData.miniPwdLength || "",
        maxLength: passwordData.maxPwdLength || "",
        Alphabets: passwordData.numOfAlpha || "0",
        Numerals: passwordData.numOfNumerals || "0",
        SpecialCharacter: passwordData.numOfSpecial || "0",
        durationDays: passwordData.passPharsesDays || "",
        AddCount: passwordData.previousPassCount || "",
        durationMins: passwordData.passLockoutDuration || "",
        AccessAttempts: passwordData.passLockingCount || "",
        InvalidAttempts: passwordData.passCaptchaCount || "",

        enableFirstTimeLogin: passwordData.enableFirstTimeLogin || false,
        enablePwdOnReset: passwordData.enablePwdOnReset || false,
        enablePwdLength: passwordData.enablePwdLength || false,
        allowSameLoginPwd: passwordData.allowSameLoginPwd || false,
        enableAlphaNumSpecialChar: passwordData.enableAlphaNumSpecialChar || false,
        enableVirtualKeyboard: passwordData.enableVirtualKeyboard || false,
        enablePassPhrases: passwordData.enablePassPhrases || false,
        enablePreviousPassCheck: passwordData.enablePreviousPassCheck || false,
        enablePassLockoutDuration: passwordData.enablePassLockoutDuration || false,
        enableLockUserID: passwordData.enableLockUserID || false,
        isAutoPasswordCreation: passwordData.isAutoPasswordCreation || false,
        enableCaptcha: passwordData.enableCaptcha || false,
      });
    }
  }, [passwordData]);

  const handleInputChange = (e, option) => {
    const fieldId = e.target.id || e.target.name;
    const value = option?.key || e.target.value;

    setFormValues((prevValues) => ({
      ...prevValues,
      [fieldId]: value
      // [fieldId]: value === "" ? 0 : value   // default to 0 if empty
    }));
  };

  const handleNumericInput = (e) => {
    let { name, value } = e.target;

    // Remove non-digits
    value = value.replace(/\D/g, "");

    // Limit to 3 digits
    if (value.length > 3) value = value.slice(0, 3);

    // Update state
    setFormValues((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const fieldStyle = {
    width: "100%",
    minHeight: "36px"
  };

  const stackItemStyle = {
    root: {
      flexGrow: 1,
      minWidth: "100px",
      maxWidth: "150px"
    }
  };

  const stackItemsStyle = {
    root: {
      flexGrow: 1,
      minWidth: "200px",
      maxWidth: "280px"
    }
  };

  return (
    <div>
      <Stack tokens={{ childrenGap: 15 }}>
        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            {/* <input id="passwordField1" type="checkbox" className="me-2" /> */}
            <input
              id="passwordField1"
              type="checkbox"
              className="me-2"
              checked={formValues.enableFirstTimeLogin}
              onChange={(e) =>
                setFormValues({ ...formValues, enableFirstTimeLogin: e.target.checked })
              }
            />
            <Label htmlFor="passwordField1" className="d-inline">
              Do you want the system to enforce user to change the password while logged-in first
              time? [recommended]
            </Label>
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField2"
              type="checkbox"
              className="me-2"
              checked={formValues.enablePwdOnReset}
              onChange={(e) =>
                setFormValues({ ...formValues, enablePwdOnReset: e.target.checked })
              }
            />
            <Label htmlFor="passwordField2" className="d-inline">
              Do you want the system to enforce user to change the password after administrator
              resets it?[recommended]
            </Label>
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            {/* <input
              id="passwordField3"
              type="checkbox"
              className="me-2"
              checked={formValues.enablePwdLength}
              // onChange={(e) =>
              //   setFormValues({ ...formValues, enablePwdLength: e.target.checked })
              // }
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  enablePwdLength: e.target.checked,
                  enableAlphaNumSpecialChar: e.target.checked, // sync
                })
              }
            /> */}
            <input
              id="passwordField3"
              type="checkbox"
              className="me-2"
              checked={formValues.enablePwdLength}
              onChange={(e) => {
                const isChecked = e.target.checked;
                setFormValues((prev) => ({
                  ...prev,
                  enablePwdLength: isChecked,
                  enableAlphaNumSpecialChar: e.target.checked, // sync
                  minLength: isChecked ? 5 : "",
                  maxLength: isChecked ? 7 : "",
                }));
              }}
            />
            <Label htmlFor="passwordField3" className="d-inline">
              Do you want the system to enforce minimum or maximum character length of password?
              [recommended]
            </Label>
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="minLength">Minimum Length</Label>
            <TextField
              id="minLength"
              name="minLength"
              placeholder="Enter Minimum Length"
              value={formValues.enablePwdLength ? formValues.minLength : ""}
              onChange={handleNumericInput}
              styles={fieldStyle}
              disabled={!formValues.enablePwdLength}
              maxLength={3}
            />
          </Stack.Item>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="maxLength">Maximum Length</Label>
            {/* <TextField
              id="maxLength"
              name="maxLength"
              placeholder="Enter Maximum Length"
              value={formValues.maxLength}
              // value={formValues.enablePwdLength ? formValues.maxLength : ""}
              onChange={handleNumericInput}
              styles={fieldStyle}
              maxLength={3}
              disabled={!formValues.enablePwdLength}   // disable when checkbox is unchecked
            /> */}
            <TextField
              id="maxLength"
              name="maxLength"
              placeholder="Enter Maximum Length"
              value={formValues.enablePwdLength ? formValues.maxLength : ""}
              onChange={handleNumericInput}
              styles={fieldStyle}
              disabled={!formValues.enablePwdLength}
              maxLength={3}
            />
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField4"
              type="checkbox"
              className="me-2"
              checked={formValues.enableAlphaNumSpecialChar}
              // onChange={(e) =>
              //   setFormValues({ ...formValues, enableAlphaNumSpecialChar: e.target.checked })
              // }
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  enableAlphaNumSpecialChar: e.target.checked,
                  enablePwdLength: e.target.checked, // sync
                })
              }
            />
            <Label htmlFor="passwordField4" className="d-inline">
              Do you want the system to enforce strong password policy? [recommended]
            </Label>
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemsStyle}>
            <Label htmlFor="Alphabets">Alphabet(s)</Label>
            <div className="d-flex gap-2">
              <TextField
                id="Alphabets"
                name="Alphabets"
                placeholder="Enter Alphabet(s)"
                // value={formValues.Alphabets}
                // value={formValues.enableAlphaNumSpecialChar ? formValues.Alphabets : "0"}
                value={formValues.enableAlphaNumSpecialChar ? formValues.Alphabets ?? "" : "0"}
                onChange={handleNumericInput}
                styles={fieldStyle}
                maxLength={3}
                disabled={!formValues.enableAlphaNumSpecialChar}   // disable when checkbox is unchecked
              />
              <Text>(a-z or A-Z )</Text>
            </div>
          </Stack.Item>
          <Stack.Item grow styles={stackItemsStyle}>
            <Label htmlFor="Numerals">Numeral(s)</Label>
            <div className="d-flex gap-2">
              <TextField
                id="Numerals"
                name="Numerals"
                placeholder="Enter Numeral(s)"
                // value={formValues.Numerals}
                // value={formValues.enableAlphaNumSpecialChar ? formValues.Numerals : "0"}
                value={formValues.enableAlphaNumSpecialChar ? formValues.Numerals ?? "" : "0"}
                onChange={handleNumericInput}
                styles={fieldStyle}
                maxLength={3}
                disabled={!formValues.enableAlphaNumSpecialChar}   // disable when checkbox is unchecked
              />
              <Text>(0-9)</Text>
            </div>
          </Stack.Item>
          <Stack.Item grow styles={stackItemsStyle}>
            <Label htmlFor="SpecialCharacter">Special Character(s)</Label>
            <div className="d-flex gap-2">
              <TextField
                id="SpecialCharacter"
                name="SpecialCharacter"
                placeholder="Enter Special Character(s)"
                // value={formValues.SpecialCharacter}
                // value={formValues.enableAlphaNumSpecialChar ? formValues.SpecialCharacter : "0"}
                value={formValues.enableAlphaNumSpecialChar ? formValues.SpecialCharacter ?? "" : "0"}
                onChange={handleNumericInput}
                styles={fieldStyle}
                maxLength={3}
                disabled={!formValues.enableAlphaNumSpecialChar}   // disable when checkbox is unchecked
              />
              <Text>(@,# etc)</Text>
            </div>
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField5"
              type="checkbox"
              className="me-2"
              checked={formValues.allowSameLoginPwd}
              onChange={(e) =>
                setFormValues({ ...formValues, allowSameLoginPwd: e.target.checked })
              }
            />            
            <Label htmlFor="passwordField5" className="d-inline">
              Do you want the system to enforce password not to be same as the Login Name?
              [recommended]
            </Label>
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField6"
              type="checkbox"
              className="me-2"
              checked={formValues.enablePassPhrases}
              onChange={(e) =>
                setFormValues({ ...formValues, enablePassPhrases: e.target.checked })
              }
            />
            <Label htmlFor="passwordField6" className="d-inline">
              Do you want the system to enforce change user Passwords/Passphrases at least once
              every?
            </Label>
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <div className="d-flex gap-2">
              <TextField
                id="durationDays"
                name="durationDays"
                // value={formValues.durationDays}
                value={formValues.enablePassPhrases ? formValues.durationDays : ""}
                onChange={handleNumericInput}
                styles={fieldStyle}
                maxLength={3}
                disabled={!formValues.enablePassPhrases}   // disable when checkbox is unchecked
              />
              <Text>Day's</Text>
            </div>
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField7"
              type="checkbox"
              className="me-2"
              checked={formValues.enablePreviousPassCheck}
              onChange={(e) =>
                setFormValues({ ...formValues, enablePreviousPassCheck: e.target.checked })
              }
            />
            <Label htmlFor="passwordField7" className="d-inline">
              Do you want the system to enforce user to submit a new Password/Passphrases that is
              the same as any of the last 4(eg)Passwords/passphrases used?
            </Label>
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="AddCount">Count</Label>
            <TextField
              id="AddCount"
              name="AddCount"
              placeholder="Add Count"
              // value={formValues.AddCount}
              value={formValues.enablePreviousPassCheck ? formValues.AddCount : ""}
              onChange={handleNumericInput}
              styles={fieldStyle}
              maxLength={3}
              disabled={!formValues.enablePreviousPassCheck}   // disable when checkbox is unchecked
            />
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField8"
              type="checkbox"
              className="me-2"
              checked={formValues.enablePassLockoutDuration}
              // onChange={(e) =>
              //   setFormValues({ ...formValues, enablePassLockoutDuration: e.target.checked })
              // }
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  enablePassLockoutDuration: e.target.checked,
                  enableLockUserID: e.target.checked, // sync
                })
              }
            />
            <Label htmlFor="passwordField8" className="d-inline">
              Do you want the system to enforce lockout duration to a minimum duration or until an
              administrator enables the user ID?
            </Label>
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="durationMins">Duration</Label>
            <div className="d-flex gap-2">
              <TextField
                id="durationMins"
                name="durationMins"
                // value={formValues.durationMins}
                value={formValues.enablePassLockoutDuration ? formValues.durationMins : ""}
                onChange={handleNumericInput}
                styles={fieldStyle}
                maxLength={3}
                disabled={!formValues.enablePassLockoutDuration}   // disable when checkbox is unchecked
              />
              <Text>Minutes</Text>
            </div>
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField9"
              type="checkbox"
              className="me-2"
              checked={formValues.enableLockUserID}
              // onChange={(e) =>
              //   setFormValues({ ...formValues, enableLockUserID: e.target.checked })
              // }
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  enablePassLockoutDuration: e.target.checked,
                  enableLockUserID: e.target.checked, // sync
                })
              }
            />
            <Label htmlFor="passwordField9" className="d-inline">
              Do you want the system to enforce repeated access attempts by locking out the user ID
              after not more than specified attempts?
            </Label>
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="AccessAttempts">For Locking</Label>
            <TextField
              id="AccessAttempts"
              name="AccessAttempts"
              // value={formValues.AccessAttempts}
              value={formValues.enableLockUserID ? formValues.AccessAttempts : ""}
              onChange={handleNumericInput}
              styles={fieldStyle}
              maxLength={3}
              disabled={!formValues.enableLockUserID}   // disable when checkbox is unchecked
            />
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField10"
              type="checkbox"
              className="me-2"
              checked={formValues.enableCaptcha}
              onChange={(e) =>
                setFormValues({ ...formValues, enableCaptcha: e.target.checked })
              }
            />
            <Label htmlFor="passwordField10" className="d-inline">
              Do you want system to enforce captcha after specified invalid attempts?
            </Label>
          </Stack.Item>
        </Stack>

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow styles={stackItemStyle}>
            <Label htmlFor="InvalidAttempts">For Captcha</Label>
            <TextField
              id="InvalidAttempts"
              name="InvalidAttempts"
              // value={formValues.InvalidAttempts}
              value={formValues.enableCaptcha ? formValues.InvalidAttempts : ""}
              onChange={handleNumericInput}
              styles={fieldStyle}
              maxLength={3}
              disabled={!formValues.enableCaptcha}   // disable when checkbox is unchecked
            />
          </Stack.Item>
        </Stack>

        <hr />

        <Stack horizontal tokens={{ childrenGap: 20 }} wrap>
          <Stack.Item grow>
            <input
              id="passwordField11"
              type="checkbox"
              className="me-2"
              checked={formValues.isAutoPasswordCreation}
              onChange={(e) =>
                setFormValues({ ...formValues, isAutoPasswordCreation: e.target.checked })
              }
            />
            <Label htmlFor="passwordField11" className="d-inline">
              Do you want system to enforce auto password creation?
            </Label>
          </Stack.Item>
        </Stack>
      </Stack>
    </div>
  );
};

export default PasswordDetailsForm;
