import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form } from "react-bootstrap";
import {
  Input,
  // Button as PrimaryButton,
  Link,
} from "@fluentui/react-components";
import axios from "axios";
import { PrimaryButton, Spinner, SpinnerSize } from "@fluentui/react";
import { ToastContainer, toast } from "react-toastify";

import "bootstrap/dist/css/bootstrap.min.css";
import "./JwtLoginMb.css"; // Mobile-specific CSS
import logo from "../../../../assets/img/Ini_Logo_1.png";
import logo1 from "../../../../assets/img/437dc99a.jpg";
import { useTranslation } from "react-i18next";
import { FaCheckCircle } from "react-icons/fa";
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import useAuth from "app/hooks/useAuth";
import microsoftLogo from "../../../../assets/img/microsoft-logo.svg";
import settings from "../../../../settings";

import * as microsoftTeams from "@microsoft/teams-js";
import "app/style_custom.css";

function JwtLoginMb() {
  const [isLoading, setIsLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [captchaValue, setCaptchaValue] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isFromForgotPassword, setIsFromForgotPassword] = useState(false);
  const [showoldPassword, setShowoldPassword] = useState(true);
  const [showChangePassword, setChangePassword] = useState(false);
  const [show2FA, set2FA] = useState(false);
  const [usernameValid, setUsernameValid] = useState(false);
  const [passwordValid, setPasswordValid] = useState(false);
  const [emailValid, setEmailValid] = useState(false);
  const [oldPasswordValid, setOldPasswordValid] = useState(false);
  const [newPasswordValid, setNewPasswordValid] = useState(false);
  const [confirmPasswordValid, setConfirmPasswordValid] = useState(false);
  const [otpValid, setOtpValid] = useState(false);
  const [errors, setErrors] = useState({});
  const [reCAPTCHAToken, setreCAPTCHAToken] = useState("");
  const [showReCAPTCHA, setShowReCAPTCHA] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaUrl, setCaptchaUrl] = useState(
    `/api/captcha/image?${Date.now()}`
  );

  const [changePassworForm, setChangePassworForm] = useState({
    username: "",
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [forgotPasswordForm, setForgotPasswordForm] = useState({
    username: "",
    email: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const { t, i18n } = useTranslation();
  const {
    initializeApp,
    login,
    handleMicrosoftSignIn,
    handleMicrosoftSignIn1,
  } = useAuth();
  const navigate = useNavigate();
  const token = sessionStorage.getItem("access_token");

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "username" && value.length > 30) {
      setErrors((prev) => ({
        ...prev,
        username: ["Username should not be greater than 30 characters."],
      }));
      return;
    }

    setChangePassworForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleInputPasswordChange = (e) => {
    const { name, value } = e.target;

    if (name === "username" && value.length > 30) {
      return;
    }
    setForgotPasswordForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));
  };

  const validateChangePasswordForm = () => {
    const newErrors = {};

    if (!changePassworForm.username.trim()) {
      newErrors.username = ["Username is required."];
    }

    if (showoldPassword) {
      if (!changePassworForm.oldPassword) {
        newErrors.oldPassword = ["Old password is required."];
      }
    }

    if (!changePassworForm.newPassword) {
      newErrors.newPassword = ["New password is required."];
    }

    if (!changePassworForm.confirmPassword) {
      newErrors.confirmPassword = ["Confirm password is required."];
    }

    if (changePassworForm.confirmPassword !== changePassworForm.newPassword) {
      newErrors.confirmPassword = [
        "New Password and Confirm Password do not match.",
      ];
    }

    return newErrors;
  };

  useEffect(() => {
    console.log("handleMicrosoftSignIn1888:");
    handleMicrosoftSignIn1();
  }, []);

  // useEffect(() => {
  //   if (token) {
  //     navigate("/landingPage");
  //   }
  // }, [token]);

  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
    setUsernameValid(e.target.value.length > 0);
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setPasswordValid(e.target.value.length >= 8);
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  const handleOldPasswordChange = (e) => {
    setOldPassword(e.target.value);
  };

  const handleNewPasswordChange = (e) => {
    setNewPassword(e.target.value);
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  const getEncryptedUserNameOnChange = async (username) => {
    const response = await fetch(
      `${
        window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1
      }/api/Login/getEncryptedUserNameOnChange?UserName=${encodeURIComponent(
        username
      )}`
    );
    if (!response.ok) throw new Error("Failed to get encrypted username.");
    return await response.text();
  };

  const encryptPassword = async (username, password) => {
    const encryptedUsername = await getEncryptedUserNameOnChange(username);
    const encryptedUsername1 = String(encryptedUsername).split("||")[0];
    if (!password || !encryptedUsername1) return "";

    var encryptedPwd = "";
    for (var i = password.length - 1; i >= 0; i--) {
      encryptedPwd += password[i] + encryptedUsername1 + "|";
    }

    return encryptedPwd.slice(0, -1);
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error("Please enter username and password.");
      return;
    }

    if (showReCAPTCHA && !captchaInput) {
      toast.error("Please enter Captcha.");
      return;
    }

    setIsLoading(true);

    try {
      const encryptedPwd = await encryptPassword(username, password);

      if (!encryptedPwd) {
        toast.error("Failed To Encrypt Password.");
        return;
      }

      const response = await fetch(
        `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/Login/LoginAPI`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            UserName: `${username}`,
            PassWord: `${encryptedPwd}`,
            CaptchaCode: `${captchaInput}`,
            CaptchaToken: `${reCAPTCHAToken}`,
          }),
        }
      );
      const data = await response.json();
      if (data) {
        if (data.type === 1) {
          if (data.message === "first time login") {
            toast.error(`${data?.data}`);
            setChangePassword(true);
            setUsername("");
            setPassword("");
          } else if (data.message === "CaptchaReqd") {
            toast.error(`${data?.data?.text}`);
            setShowReCAPTCHA(true);
            setCaptchaUrl(`${data?.data?.image}`);
            setreCAPTCHAToken(`${data?.data?.token}`);
            setCaptchaInput("");
            setUsername("");
            setPassword("");
          } else if (data.message === "Invalid CAPTCHA.") {
            toast.error(`${data?.data}`);
            generateCaptcha();
          } else {
            toast.error(`Login failed: ${data?.data}`);
            setUsername("");
            setPassword("");
            setCaptchaInput("");
          }
        } else if (data.type === 0 && data.message === "Login successful") {
          login(username, encryptedPwd, data);
        } else {
          toast.error(`Login failed: ${data?.message}`);
          setCaptchaInput("");
          setUsername("");
          setPassword("");
          return;
        }
      }
    } catch (error) {
      console.error("Error during login:", error);
      toast.error("An error occurred during login.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isFromForgotPassword) {
      handleResetPassword();
    } else {
      handleChangePassword();
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    const { username, email } = forgotPasswordForm;

  const trimmedUsername = username.trim();
  const trimmedEmail = email.trim();

  // Check if either field is empty or contains only spaces
  if (!trimmedUsername || !trimmedEmail) {
    toast.error("Please enter a valid username and email.");
    return;
  }

    try {
      const response = await fetch(
        `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/Login/ForgotPassword?LoginID=${forgotPasswordForm?.username}&EmailID=${forgotPasswordForm?.email}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
          username: trimmedUsername,
          email: trimmedEmail,        
        }),
        }
      );

      const data = await response.json();

      if (data?.type === 0) {
        if (data?.message === "success") {
          toast.success(`${data?.data}`);
          setShowForgotPassword(false);
          setForgotPasswordForm({
            username: "",
            email: "",
          });
        } else {
          toast.success(`${data?.data}`);
          setForgotPasswordForm({
            username: "",
            email: "",
          });
        }
      } else if (data?.type === 1) {
        toast.error(`${data?.data}`);
        setForgotPasswordForm({
          username: "",
          email: "",
        });
      } else {
        toast.error( "Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Error during API call:", error);
      toast.error("Failed to connect to the server. Please try again later.");
    }
  };

  const handleResetPassword = async (e) => {
    setIsSubmitting(true);
    setErrors({});

    const validationErrors = validateChangePasswordForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    const { username, newPassword, confirmPassword } = changePassworForm;

    try {
      const encryptedUsername = await getEncryptedUserNameOnChange(username);

      let encryptedNewPassword = "";
      let encryptedConfirmPassword = "";

      for (let i = newPassword.length - 1; i >= 0; i--) {
        encryptedNewPassword += newPassword[i] + encryptedUsername + "|";
        encryptedConfirmPassword +=
          confirmPassword[i] + encryptedUsername + "|";
      }
      encryptedNewPassword = encryptedNewPassword.slice(0, -1);
      encryptedConfirmPassword = encryptedConfirmPassword.slice(0, -1);

      const response = await fetch(
        `${
          window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1
        }/api/Login/ResetPassword?LoginID=${encodeURIComponent(
          username
        )}&NewPassword=${encodeURIComponent(
          encryptedNewPassword
        )}&ConfirmPassword=${encodeURIComponent(encryptedConfirmPassword)}`,
        {
          method: "POST",
        }
      );
      if (!response.ok) throw new Error("Failed to get encrypted username.");

      const data = await response.json();

      toast.success("Password Reset Successfully.");

      setChangePassword(false);
      setChangePassworForm({
        username: "",
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowoldPassword(true);
    } catch (error) {
      console.error("Password reset failed:", error);
      alert("Password reset failed");
    }
  };

  const generateCaptcha = async () => {
    try {
      const response = await axios.get(
        `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/Login/GenerateCaptcha`
      );

      setCaptchaInput("");
      setCaptchaUrl(`${response.data.image}`);
      setreCAPTCHAToken(`${response.data.token}`);
    } catch (error) {
      console.error("Failed to fetch CAPTCHA", error);
    }
  };

  const handleChangePassword = async () => {
    setIsSubmitting(true);
    setErrors({});

    const { username, oldPassword, newPassword, confirmPassword } =
      changePassworForm;

    const validationErrors = validateChangePasswordForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const encryptedUsername = username;

      let encryptedOldPassword = "";
      let encryptedNewPassword = "";
      let encryptedConfirmPassword = "";

      for (let i = oldPassword.length - 1; i >= 0; i--) {
        encryptedOldPassword += oldPassword[i] + encryptedUsername + "|";
      }
      encryptedOldPassword = encryptedOldPassword.slice(0, -1);

      for (let i = newPassword.length - 1; i >= 0; i--) {
        encryptedNewPassword += newPassword[i] + encryptedUsername + "|";
        encryptedConfirmPassword +=
          confirmPassword[i] + encryptedUsername + "|";
      }
      encryptedNewPassword = encryptedNewPassword.slice(0, -1);
      encryptedConfirmPassword = encryptedConfirmPassword.slice(0, -1);

      const response = await fetch(
        `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}/api/Login/ChangePassword`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            LoginID: `${encodeURIComponent(username)}`,
            OldPassword: `${encodeURIComponent(encryptedOldPassword)}`,
            NewPassword: `${encodeURIComponent(encryptedNewPassword)}`,
            ConfirmPassword: `${encodeURIComponent(encryptedConfirmPassword)}`,
          }),
        }
      );

      const data = await response.json();

      if (data.type === 0) {
        toast.success(`${data?.data}`);
        setChangePassword(false);
        setChangePassworForm({
          username: "",
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else if (data.type === 1) {
        toast.error(`${data?.data}`);
      } else {
        toast.error(`Something went wrong. Failed to change password.`);
      }
    } catch (err) {
      alert(err.message || "Failed to change password");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelChangePassword = () => {
    setShowReCAPTCHA(false);
    setUsername("");
    setPassword("");
    setChangePassword(false);
    setShowoldPassword(true);
    setChangePassworForm({
      username: "",
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setErrors({});
  };

  const handleCancelForgotPassword = () => {
    setChangePassword(false);
    setShowoldPassword(true);
    setChangePassworForm({
      username: "",
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const signin = () => {
    navigate("/landingPage");
  };

  const calculatePasswordStrength = () => {
    const strength = {
      0: "Very Weak",
      1: "Weak",
      2: "Fair",
      3: "Strong",
      4: "Very Strong",
    };
    let score = 0;
    if (password.length >= 8) score++;
    if (/(?=.*[a-z])(?=.*[A-Z])/.test(password)) score++;
    if (/(?=.*\d)/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return strength[score];
  };

  const getPasswordStrength = (password) => {
    const regex = {
      digit: /\d/,
      lowercase: /[a-z]/,
      uppercase: /[A-Z]/,
      special: /[^A-Za-z0-9]/,
    };

    let strength = 0;

    if (password.length >= 8) strength++;
    if (regex.digit.test(password)) strength++;
    if (regex.lowercase.test(password)) strength++;
    if (regex.uppercase.test(password)) strength++;
    if (regex.special.test(password)) strength++;

    return strength;
  };

  const getProgressBarColor = (password) => {
    const strength = getPasswordStrength(password);
    switch (strength) {
      case 0:
      case 1:
        return "danger";
      case 2:
        return "warning";
      case 3:
        return "info";
      case 4:
        return "success";
      default:
        return "danger";
    }
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const handleclick = (e) => {
    handleMicrosoftSignIn();
  };

  return (
    <Container
      fluid
      className="p-0 login-container"
      style={{ width: "100%", height: "100vh" }}
    >
      <Row className="w-100 m-0 h-100">
        <Col
          xs={12}
          className="d-flex align-items-center justify-content-center"
          style={{
            backgroundImage:
              "linear-gradient(to top, #2b56a5, #236db7, #2283c8, #2e9ad6, #42b0e3)",
            padding: "1em",
            // height: "100%",
            // minHeight: "100vh"
          }}
        >
          <div className="inner-box bg-white rounded shadow-lg">
            <div className="w-100">
              <div className="text-center mb-1 d-xs-flex justify-content-between align-items-center">
                <img
                  src={logo}
                  alt="Winsights Logo"
                  className="img-fluid"
                  style={{
                    width: "45%",
                    maxWidth: "120px",
                    borderRight: "1px solid #ccc",
                    paddingRight: "10px",
                  }}
                />
                <img
                  src={logo1}
                  alt="Another Logo"
                  className="img-fluid"
                  style={{
                    width: "45%",
                    maxWidth: "120px",
                    paddingLeft: "10px",
                  }}
                />
              </div>

              {showForgotPassword ? (
                <Form onSubmit={handleForgotPassword}>
                  <Form.Group controlId="formBasicUsername" className="mb-1">
                    <Form.Label className="mb-1">User Name</Form.Label>
                    <Input
                      name="username"
                      placeholder={t("enter_username_placeholder")}
                      className={`w-100 custom-grey-input ${
                        forgotPasswordForm.username ? "is-valid" : ""
                      }`}
                      style={{
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        padding: "7px 9px",
                      }}
                      value={forgotPasswordForm.username}
                      onChange={handleInputPasswordChange}
                    />
                    {forgotPasswordForm.username && (
                      <FaCheckCircle className="text-success" />
                    )}
                  </Form.Group>
                  <Form.Group controlId="formBasicEmail" className="mb-1">
                    <Form.Label className="mb-1">Email ID</Form.Label>
                    <Input
                      name="email"
                      placeholder={t("email_placeholder")}
                      className="w-100 custom-grey-input"
                      style={{
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        padding: "7px 9px",
                      }}
                      value={forgotPasswordForm.email}
                      onChange={handleInputPasswordChange}
                    />
                  </Form.Group>
                  <div className="d-flex justify-content-between gap-2 mb-1">
                    <PrimaryButton
                      className="custom-signin-button flex-fill"
                      size="large"
                      type="submit"
                    >
                      <span className="text-white">Reset</span>
                    </PrimaryButton>
                    <PrimaryButton
                      onClick={() => {
                        setShowReCAPTCHA(false);
                        setUsername("");
                        setPassword("");
                        setForgotPasswordForm({
                          username: "",
                          email: "",
                        });
                        setShowForgotPassword(false);
                      }}
                      className="custom-signin-button flex-fill"
                      size="large"
                    >
                      <span className="text-white">Cancel</span>
                    </PrimaryButton>
                  </div>
                </Form>
              ) : showChangePassword ? (
                <>
                  <Form onSubmit={handleSubmit}>
                    <Form.Group controlId="formBasicUsername" className="mb-1">
                      <Form.Label className="mb-1">User Name</Form.Label>
                      <Input
                        type="text"
                        disabled={!showoldPassword}
                        name="username"
                        value={changePassworForm.username}
                        onChange={handleInputChange}
                        placeholder={t("enter_username_placeholder")}
                        className="w-100 custom-grey-input"
                        style={{
                          border: "1px solid #ced4da",
                          borderRadius: "4px",
                          padding: "7px 9px",
                        }}
                      />
                    </Form.Group>
                    <Form.Group controlId="formBasicPassword" className="mb-1">
                      {showoldPassword && (
                        <>
                          <Form.Label className="mb-1">Old Password</Form.Label>
                          <Input
                            type="password"
                            name="oldPassword"
                            value={changePassworForm.oldPassword}
                            onChange={handleInputChange}
                            placeholder="Old Password"
                            className="w-100 custom-grey-input"
                            style={{
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              padding: "7px 9px",
                            }}
                          />
                        </>
                      )}
                    </Form.Group>
                    <Form.Group
                      controlId="formBasicNewPassword"
                      className="mb-1"
                    >
                      <Form.Label className="mb-1">New Password</Form.Label>
                      <Input
                        type="password"
                        name="newPassword"
                        value={changePassworForm.newPassword}
                        onChange={handleInputChange}
                        placeholder="New Password"
                        className="w-100 custom-grey-input"
                        style={{
                          border: "1px solid #ced4da",
                          borderRadius: "4px",
                          padding: "7px 9px",
                        }}
                      />
                    </Form.Group>
                    <Form.Group
                      controlId="formBasicConfirmPassword"
                      className="mb-1"
                    >
                      <Form.Label className="mb-1">Confirm Password</Form.Label>
                      <Input
                        type="password"
                        name="confirmPassword"
                        value={changePassworForm.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Confirm Password"
                        className="w-100 custom-grey-input"
                        style={{
                          border: "1px solid #ced4da",
                          borderRadius: "4px",
                          padding: "7px 9px",
                        }}
                      />
                    </Form.Group>
                    <div className="d-flex justify-content-between gap-2 mb-1">
                      <PrimaryButton
                        type="submit"
                        className="custom-signin-button flex-fill"
                        size="large"
                      >
                        <span className="text-white">Reset</span>
                      </PrimaryButton>
                      <PrimaryButton
                        onClick={handleCancelChangePassword}
                        className="custom-signin-button flex-fill"
                        size="large"
                        type="button"
                      >
                        <span className="text-white">Cancel</span>
                      </PrimaryButton>
                    </div>
                  </Form>
                  {Object.values(errors)
                    .flat()
                    .map((err, idx) => (
                      <small key={idx} className="text-danger d-block">
                        {err}
                      </small>
                    ))}
                </>
              ) : show2FA ? (
                <Form onSubmit={handleForgotPassword}>
                  <Form.Group controlId="formBasicOTP" className="mb-1">
                    <Form.Label>{t("Enter_OTP")}</Form.Label>
                    <Input
                      placeholder={t("1234")}
                      className="w-100 custom-grey-input"
                      style={{
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        padding: "10px 12px",
                      }}
                    />
                  </Form.Group>
                  <div className="d-flex justify-content-between gap-2 mb-1">
                    <PrimaryButton
                      className="custom-signin-button flex-fill"
                      size="large"
                      type="submit"
                    >
                      <span className="text-white">Submit</span>
                    </PrimaryButton>
                    <PrimaryButton
                      onClick={() => set2FA(false)}
                      className="custom-signin-button flex-fill"
                      size="large"
                      type="button"
                    >
                      <span className="text-white">Cancel</span>
                    </PrimaryButton>
                  </div>
                </Form>
              ) : (
                <>
                  <Form onSubmit={handleLogin}>
                    {settings.showProviderLogin ? (
                      <div className="d-flex justify-content-center mb-1">
                        <img
                          src={microsoftLogo}
                          alt="Microsoft Logo"
                          className="img-fluid"
                          style={{
                            height: "120px",
                            width: "120px",
                            cursor: "pointer",
                            maxHeight: "100px", // Responsive height
                          }}
                          onClick={handleclick}
                        />
                      </div>
                    ) : (
                      <>
                        <Form.Group controlId="formBasicEmail" className="mb-1">
                          <Form.Label className="mb-1">User Name</Form.Label>
                          <Input
                            placeholder={t("enter_username_placeholder")}
                            className="w-100 custom-grey-input"
                            style={{
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              padding: "7px 9px",
                            }}
                            value={username}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (value.length <= 30) {
                                setUsername(value);
                              }
                            }}
                          />
                        </Form.Group>

                        <Form.Group
                          controlId="formBasicPassword"
                          className="mb-1"
                        >
                          <Form.Label className="mb-1">Password</Form.Label>
                          <div style={{ position: "relative", width: "100%" }}>
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder={t("password_placeholder")}
                              className="w-100 custom-grey-input"
                              style={{
                                width: "100%",
                                border: "1px solid #ced4da",
                                borderRadius: "4px",
                                padding: "7px 9px",
                              }}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                            />
                          </div>
                        </Form.Group>

                        {showReCAPTCHA && (
                          <Form.Group
                            controlId="formBasicCaptcha"
                            className="mb-1"
                          >
                            <div className="mb-1 text-center">
                              <img
                                src={captchaUrl}
                                alt="CAPTCHA"
                                className="img-fluid"
                                style={{
                                  height: "60px",
                                  maxWidth: "60%",
                                  border: "1px solid #ced4da",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                }}
                                onClick={generateCaptcha}
                              />
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: "#777",
                                  marginTop: "5px",
                                }}
                              >
                                Click image to refresh
                              </div>
                            </div>
                            <Input
                              placeholder="Enter CAPTCHA"
                              className="w-100 custom-grey-input"
                              style={{
                                border: "1px solid #ced4da",
                                borderRadius: "4px",
                                padding: "10px 12px",
                              }}
                              value={captchaInput}
                              onChange={(e) => setCaptchaInput(e.target.value)}
                            />
                          </Form.Group>
                        )}

                        <div className="d-flex justify-content-between mb-2">
                          <Link
                            onClick={() => {
                              setChangePassword(true);
                              setUsername("");
                            }}
                            style={{ fontSize: "0.9em" }}
                          >
                            Change Password
                          </Link>
                          <Link
                            onClick={() => setShowForgotPassword(true)}
                            style={{ fontSize: "0.9em" }}
                          >
                            Forgot Password?
                          </Link>
                        </div>

                        <div className="d-flex justify-content-center">
                          <PrimaryButton
                            className="custom-signin-button"
                            size="large"
                            type="submit"
                            disabled={isLoading}
                            style={{ minWidth: "120px" }}
                          >
                            {isLoading ? (
                              <Spinner
                                size={SpinnerSize.small}
                                label="Signing in..."
                                labelPosition="right"
                                styles={{
                                  label: {
                                    color: "white",
                                  },
                                }}
                              />
                            ) : (
                              <span className="text-white">Sign In</span>
                            )}
                          </PrimaryButton>
                        </div>
                      </>
                    )}
                  </Form>
                </>
              )}
            </div>
            <div className="footer-link text-center">
              <Link
                href="https://www.whizible.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: "12px", color: "#fff" }}
              >
                https://www.whizible.com
              </Link>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default JwtLoginMb;
