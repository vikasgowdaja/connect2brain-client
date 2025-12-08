import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  CssBaseline,
  Grid,
  ThemeProvider,
  createTheme,
  Box,
  Container,
  Typography,
  Button,
  Paper,
  TextField,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import c2fLogo from "../assets/C2F.png";
import { useNavigate } from "react-router";
import { SignUpAPI } from "./Api";
import Swal from "sweetalert2";

const defaultTheme = createTheme();

const LAMP_VISUAL_PRESETS = {
  off: {
    shadeBackground: "linear-gradient(180deg, #2f3139 0%, #1b1c21 100%)",
    shadeShadow: "0 16px 40px rgba(0, 0, 0, 0.65)",
    shadeFilter: "brightness(0.55)",
    beamGradient:
      "linear-gradient(to bottom, rgba(255, 239, 214, 0) 0%, rgba(255, 231, 196, 0) 100%)",
    beamOpacity: 0,
    poleGradient: "linear-gradient(180deg, #454851 0%, #1e2027 100%)",
    baseGradient: "linear-gradient(180deg, #3c3f48 0%, #1c1e24 100%)",
    baseShadow: "0 18px 35px rgba(0, 0, 0, 0.55)",
    threadColor: "#d5d6da",
    threadGlow: "0 0 0 rgba(255, 210, 160, 0)",
    blushColor: "#3f3f45",
    blushOpacity: 0.2,
    mouthInnerColor: "#1f1f21",
    tongueColor: "#3d3d40",
    threadGradient:
      "repeating-linear-gradient(180deg, #d5d6da 0px, #b8bac1 4px, #d5d6da 8px)",
    threadHighlight: "rgba(255, 255, 255, 0.25)",
    threadKnobGradient: "linear-gradient(180deg, #c3c5cb 0%, #7a7d84 100%)",
    threadKnobShadow: "0 6px 12px rgba(0, 0, 0, 0.4)",
  },
  dim: {
    shadeBackground: "linear-gradient(180deg, #3d3f48 0%, #20232b 100%)",
    shadeShadow: "0 22px 55px rgba(242, 176, 109, 0.28)",
    shadeFilter: "brightness(0.8)",
    beamGradient:
      "linear-gradient(to bottom, rgba(255, 242, 225, 0.55) 0%, rgba(255, 224, 188, 0.28) 55%, rgba(255, 210, 160, 0.05) 100%)",
    beamOpacity: 0.35,
    poleGradient: "linear-gradient(180deg, #6d717c 0%, #2b2f38 100%)",
    baseGradient: "linear-gradient(180deg, #5b5f68 0%, #252831 100%)",
    baseShadow: "0 24px 55px rgba(242, 176, 109, 0.32)",
    threadColor: "#f5d7b6",
    threadGlow: "0 0 14px rgba(255, 214, 153, 0.45)",
    blushColor: "#f5b0a7",
    blushOpacity: 0.4,
    mouthInnerColor: "#ffe8cf",
    tongueColor: "#f89480",
    threadGradient:
      "repeating-linear-gradient(180deg, #fce4c6 0px, #efcda0 4px, #fce4c6 8px)",
    threadHighlight: "rgba(255, 244, 228, 0.4)",
    threadKnobGradient: "linear-gradient(180deg, #f7dcb8 0%, #e2b47f 100%)",
    threadKnobShadow: "0 7px 14px rgba(242, 176, 109, 0.35)",
  },
  bright: {
    shadeBackground: "linear-gradient(180deg, #ffe6bf 0%, #ffbd74 40%, #f28a5c 100%)",
    shadeShadow: "0 32px 70px rgba(242, 176, 109, 0.6)",
    shadeFilter: "brightness(1)",
    beamGradient:
      "linear-gradient(to bottom, rgba(255, 245, 232, 0.95) 0%, rgba(255, 229, 193, 0.6) 45%, rgba(255, 210, 160, 0.2) 100%)",
    beamOpacity: 1,
    poleGradient: "linear-gradient(180deg, #f4f1ed 0%, #d9d2c8 100%)",
    baseGradient: "linear-gradient(180deg, #f3ede5 0%, #d9d1c7 100%)",
    baseShadow: "0 36px 75px rgba(242, 176, 109, 0.55)",
    threadColor: "#fff4dc",
    threadGlow: "0 0 20px rgba(255, 217, 160, 0.8)",
    blushColor: "#ffb6a5",
    blushOpacity: 0.65,
    mouthInnerColor: "#fff4d9",
    tongueColor: "#ff8a72",
    threadGradient:
      "repeating-linear-gradient(180deg, #ffeecd 0px, #ffd59d 4px, #ffeecd 8px)",
    threadHighlight: "rgba(255, 255, 255, 0.65)",
    threadKnobGradient: "linear-gradient(180deg, #ffe8c2 0%, #f3b974 100%)",
    threadKnobShadow: "0 8px 16px rgba(242, 176, 109, 0.45)",
  },
};

const getLampVisuals = (state) => LAMP_VISUAL_PRESETS[state] || LAMP_VISUAL_PRESETS.off;

export default function SignIn() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    Login_id: "",
    Password: "",
  });

  const [errors, setErrors] = useState({
    Login_id: "",
    Password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loginStatus, setLoginStatus] = useState("idle");
  const [lampState, setLampState] = useState("off");
  const [isPulling, setIsPulling] = useState(false);
  const lampTimeoutRef = useRef(null);

  const isLampBright = lampState === "bright";
  const lampVisuals = useMemo(() => getLampVisuals(lampState), [lampState]);

  useEffect(() => {
    return () => {
      if (lampTimeoutRef.current) {
        clearTimeout(lampTimeoutRef.current);
      }
    };
  }, []);

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handlePullThread = () => {
    if (isPulling) return;

    setIsPulling(true);

    if (lampTimeoutRef.current) {
      clearTimeout(lampTimeoutRef.current);
    }

    const isTurningOn = lampState === "off";

    setLampState("dim");

    lampTimeoutRef.current = setTimeout(() => {
      setLampState(isTurningOn ? "bright" : "off");
      setIsPulling(false);
    }, 400);
  };

  const InteractiveLamp = () => {
    return (
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {lampState !== "off" && (
          <>
            <Box
              sx={{
                position: "absolute",
                bottom: "30%",
                left: "45%",
                width: "60px",
                height: "120px",
                background: lampVisuals.beamGradient,
                transform: "translateX(-50%) rotate(-15deg)",
                filter: "blur(8px)",
                zIndex: 0,
                opacity: lampVisuals.beamOpacity,
                animation: "lightBeam 2s ease-in-out infinite alternate",
                transition: "opacity 0.45s ease",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: "30%",
                right: "45%",
                width: "60px",
                height: "120px",
                background: lampVisuals.beamGradient,
                transform: "translateX(50%) rotate(15deg)",
                filter: "blur(8px)",
                zIndex: 0,
                opacity: lampVisuals.beamOpacity,
                animation: "lightBeam 2s ease-in-out infinite alternate",
                transition: "opacity 0.45s ease",
              }}
            />
          </>
        )}

        <Box
          sx={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2,
          }}
        >
          <Box
            sx={{
              position: "relative",
              width: { xs: "160px", md: "200px" },
              height: { xs: "130px", md: "160px" },
              background: lampVisuals.shadeBackground,
              clipPath: "polygon(25% 0%, 75% 0%, 100% 92%, 0% 92%)",
              borderRadius: "8px 8px 0 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingTop: "15px",
              boxShadow: lampVisuals.shadeShadow,
              filter: lampVisuals.shadeFilter,
              transition: "box-shadow 0.45s ease, filter 0.45s ease, background 0.45s ease",
              overflow: "visible",
              marginBottom: "-10px",
              zIndex: 3,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                bottom: "-8px",
                left: "50%",
                transform: "translateX(-50%)",
                width: { xs: "28px", md: "32px" },
                height: "8px",
                background: lampVisuals.shadeBackground,
                borderRadius: "4px",
                zIndex: 1,
              }}
            />
            <Box
              sx={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Box sx={{ display: "flex", gap: "20px", mb: 1 }}>
                <Box
                  sx={{
                    width: "12px",
                    height: "6px",
                    border: "2px solid #1a1a1a",
                    borderTop: "none",
                    borderRadius: "0 0 12px 12px",
                    backgroundColor: "transparent",
                  }}
                />
                <Box
                  sx={{
                    width: "12px",
                    height: "6px",
                    border: "2px solid #1a1a1a",
                    borderTop: "none",
                    borderRadius: "0 0 12px 12px",
                    backgroundColor: "transparent",
                  }}
                />
              </Box>

              <Box
                sx={{
                  position: "absolute",
                  left: "-25px",
                  top: "15px",
                  width: "14px",
                  height: "14px",
                  backgroundColor: lampVisuals.blushColor,
                  borderRadius: "50%",
                  opacity: lampVisuals.blushOpacity,
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  right: "-25px",
                  top: "15px",
                  width: "14px",
                  height: "14px",
                  backgroundColor: lampVisuals.blushColor,
                  borderRadius: "50%",
                  opacity: lampVisuals.blushOpacity,
                }}
              />

              {isLampBright ? (
                <Box sx={{ position: "relative", mt: 0.5 }}>
                  <Box
                    sx={{
                      width: "50px",
                      height: "35px",
                      border: "2.5px solid #000",
                      borderTop: "none",
                      borderRadius: "0 0 50px 50px",
                      backgroundColor: lampVisuals.mouthInnerColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                    }}
                  >
                    <Box
                      sx={{
                        width: "28px",
                        height: "22px",
                        backgroundColor: lampVisuals.tongueColor,
                        borderRadius: "0 0 28px 28px",
                        mt: "3px",
                      }}
                    />
                    <Box
                      sx={{
                        position: "absolute",
                        top: "8px",
                        left: "12px",
                        width: "8px",
                        height: "6px",
                        backgroundColor: "#FFF",
                        borderRadius: "50%",
                        opacity: 0.8,
                      }}
                    />
                  </Box>
                </Box>
              ) : (
                <Box
                  sx={{
                    width: "35px",
                    height: "4px",
                    backgroundColor: "#1a1a1a",
                    borderRadius: "2px",
                    mt: 1,
                  }}
                />
              )}
            </Box>
          </Box>

          <Box
            sx={{
              width: { xs: "20px", md: "24px" },
              height: { xs: "140px", md: "180px" },
              background: lampVisuals.poleGradient,
              borderRadius: "12px",
              marginTop: "-8px",
              boxShadow: "inset 0 0 12px rgba(0,0,0,0.12)",
              transition: "background 0.45s ease, box-shadow 0.45s ease",
              zIndex: 1,
            }}
          />

          <Box
            sx={{
              position: "relative",
              width: { xs: "80px", md: "100px" },
              height: { xs: "16px", md: "20px" },
              background: lampVisuals.baseGradient,
              borderRadius: "50px",
              boxShadow: lampVisuals.baseShadow,
              transition: "background 0.45s ease, box-shadow 0.45s ease",
            }}
          />

          <Box
            sx={{
              position: "absolute",
              left: { xs: "calc(50% - 25px)", md: "calc(50% - 30px)" },
              top: { xs: "125px", md: "155px" },
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              cursor: "pointer",
              zIndex: 100,
              pointerEvents: "auto",
            }}
            onClick={(e) => {
              e.stopPropagation();
              handlePullThread();
            }}
          >
            <Box
              sx={{
                position: "relative",
                width: "6px",
                height: isPulling ? "72px" : "54px",
                backgroundColor: lampVisuals.threadColor,
                backgroundImage: lampVisuals.threadGradient,
                borderRadius: "999px",
                boxShadow: `${lampVisuals.threadGlow}, 0 3px 6px rgba(0,0,0,0.55)`,
                transition: "all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
                transform: isPulling ? "translateY(15px)" : "translateY(0)",
                animation: isPulling ? "pullThread 0.4s ease-out" : "none",
                overflow: "visible",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: "10%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "2px",
                  height: "80%",
                  borderRadius: "999px",
                  backgroundColor: lampVisuals.threadHighlight,
                  opacity: 0.5,
                  mixBlendMode: "screen",
                },
                "&::after": {
                  content: '""',
                  position: "absolute",
                  bottom: "-14px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background: lampVisuals.threadKnobGradient,
                  boxShadow: lampVisuals.threadKnobShadow,
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                },
              }}
            />
          </Box>
        </Box>
      </Box>
    );
  };

  const validation = () => {
    const errors = {};
    if (formData.Login_id === "") {
      errors.Login_id = "Please enter your email";
    }
    if (formData.Password === "") {
      errors.Password = "Please enter your password";
    }
    return errors;
  };

  const handleFieldChange = (fieldName, value) => {
    if (fieldName === "Login_id" && value) {
      setFormData((prevData) => ({
        ...prevData,
        Login_id: value,
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        Login_id: "",
      }));
    } else if (fieldName === "Login_id" && value === "") {
      setFormData((prevData) => ({
        ...prevData,
        Login_id: "",
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        Login_id: "",
      }));
    }

    if (fieldName === "Password" && value) {
      setFormData((prevData) => ({
        ...prevData,
        Password: value,
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        Password: "",
      }));
    } else if (fieldName === "Password" && value === "") {
      setFormData((prevData) => ({
        ...prevData,
        Password: "",
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        Password: "",
      }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validation();
    setErrors(validationErrors);
    const hasErrors = Object.values(validationErrors).some(
      (error) => error !== null && error !== "" && error !== undefined
    );

    if (hasErrors) {
      setLoginStatus("validation");
      Swal.fire({
        title: "Validation Error",
        text: "Please fill in all the required fields",
        icon: "warning",
        confirmButtonText: "OK",
      });
      setTimeout(() => {
        setLoginStatus("idle");
      }, 3000);
      return;
    }

    if (!hasErrors) {
      try {
        const response = await SignUpAPI.SignUp().getPassword(
          formData.Login_id,
          formData.Password
        );
        if (response.data.Status === 5) {
          setLoginStatus("success");

          localStorage.setItem("Navigation_state", true);
          localStorage.setItem("name", response.data.name);
          localStorage.setItem("user_type_id", response.data.user_type_id);
          localStorage.setItem("users_id", response.data.users_id);
          localStorage.setItem("college_id", response.data.college_id);
          localStorage.setItem("branch_id", response.data.branch_id);

          navigate("/Connect2brain");
        }
      } catch (error) {
        const status = error?.response?.data?.Status;

        switch (status) {
          case 4:
            setLoginStatus("wrongPassword");
            Swal.fire({
              title: "Wrong Password",
              text: "The password you entered is incorrect. Please try again.",
              icon: "error",
              confirmButtonText: "OK",
            });
            break;
          case 3:
            setLoginStatus("userNotFound");
            Swal.fire({
              title: "User Not Found",
              text: "We couldn't find an account with that email address.",
              icon: "error",
              confirmButtonText: "OK",
            });
            break;
          case 6:
            setLoginStatus("idle");
            Swal.fire({
              title: "Access Denied",
              text: "You don't have permission to access this system.",
              icon: "warning",
              confirmButtonText: "OK",
            });
            break;
          default:
            setLoginStatus("idle");
            Swal.fire({
              title: "Error",
              text: "Something went wrong. Please try again later.",
              icon: "error",
              confirmButtonText: "OK",
            });
        }

        setTimeout(() => {
          setLoginStatus("idle");
        }, 3000);
      }
    }
  };
  return (
    <ThemeProvider theme={defaultTheme}>
      <style>
        {`
          @keyframes glow {
            0% { 
              opacity: 0.6;
            }
            100% { 
              opacity: 0.9;
            }
          }
          
          @keyframes lightBeam {
            0% { 
              opacity: 0.5;
            }
            100% { 
              opacity: 0.8;
            }
          }
          
          @keyframes pullThread {
            0% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(30px);
            }
            100% {
              transform: translateY(0);
            }
          }
          
          @keyframes slideIn {
            0% {
              opacity: 0;
              transform: translateX(100px);
            }
            100% {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>
      <CssBaseline />
      <Grid container sx={{ height: "100vh", position: "relative", overflow: "hidden", backgroundColor: "#000000" }}>
        <Grid
          size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
          sx={{
            backgroundColor: "#000000",
            position: "fixed",
            top: 0,
            left: 0,
            height: "100vh",
            width: {
              xs: "100%",
              sm: "100%",
              md: "50%",
              lg: "50%",
              xl: "50%",
            },
            zIndex: 1,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <InteractiveLamp />
        </Grid>

        {isLampBright && (
          <Grid
            size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
            component={Paper}
            elevation={0}
            square
            sx={{
              backgroundColor: "#000000",
              position: "fixed",
              top: 0,
              right: 0,
              height: "100vh",
              width: {
                xs: "100%",
                sm: "100%",
                md: "50%",
                lg: "50%",
                xl: "50%",
              },
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              animation: "slideIn 0.5s ease-out",
            }}
          >
            <Container component="main" maxWidth="sm">
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: "100%",
                  maxWidth: { xs: "90%", sm: "500px", md: "550px" },
                  mx: "auto",
                  backgroundColor: "#2a2a2a",
                  borderRadius: "16px",
                  padding: { xs: "35px", sm: "45px", md: "50px" },
                  border: "3px solid #BA68C8",
                  boxShadow: "0 0 20px rgba(186, 104, 200, 0.5)",
                }}
              >
                <Box
                  component="img"
                  src={c2fLogo}
                  alt="Connect2Future logo"
                  sx={{
                    width: { xs: "140px", sm: "160px", md: "180px" },
                    mb: 3,
                    animation: "slideIn 0.5s ease-out",
                    filter: "drop-shadow(0 0 18px rgba(236, 0, 140, 0.35))",
                  }}
                />

                <Typography
                  component="h2"
                  variant="h6"
                  sx={{
                    fontWeight: "normal",
                    mb: 4,
                    color: "#AAA",
                    textAlign: "center",
                  }}
                >
                  Welcome Back
                </Typography>

                <Box component="form" noValidate sx={{ width: "100%" }}>
                  <Box sx={{ mb: 2 }}>
                    <Typography
                      sx={{
                        color: "#FFF",
                        mb: 1,
                        fontSize: "14px",
                        fontWeight: 500,
                      }}
                    >
                      Username
                    </Typography>
                    <TextField
                      required
                      fullWidth
                      value={formData.Login_id}
                      onChange={(e) =>
                        handleFieldChange("Login_id", e.target.value)
                      }
                      placeholder="Enter your username"
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          backgroundColor: "#1a1a1a",
                          color: "#FFF",
                          "& fieldset": {
                            borderColor: "#555",
                            borderWidth: "1px",
                          },
                          "&:hover fieldset": {
                            borderColor: "#777",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: "#BA68C8",
                          },
                        },
                        "& .MuiInputBase-input": {
                          color: "#FFF",
                          "&::placeholder": {
                            color: "#888",
                            opacity: 1,
                          },
                        },
                      }}
                      name="Login_id"
                      error={!!errors.Login_id}
                      helperText={errors.Login_id}
                    />
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    <Typography
                      sx={{
                        color: "#FFF",
                        mb: 1,
                        fontSize: "14px",
                        fontWeight: 500,
                      }}
                    >
                      Password
                    </Typography>
                    <TextField
                      required
                      fullWidth
                      name="password"
                      value={formData.Password}
                      onChange={(e) =>
                        handleFieldChange("Password", e.target.value)
                      }
                      placeholder="Enter your password"
                      type={showPassword ? "text" : "password"}
                      id="Password"
                      autoComplete="current-password"
                      error={!!errors.Password}
                      helperText={errors.Password}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          backgroundColor: "#1a1a1a",
                          color: "#FFF",
                          "& fieldset": {
                            borderColor: "#555",
                            borderWidth: "1px",
                          },
                          "&:hover fieldset": {
                            borderColor: "#777",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: "#BA68C8",
                          },
                        },
                        "& .MuiInputBase-input": {
                          color: "#FFF",
                          "&::placeholder": {
                            color: "#888",
                            opacity: 1,
                          },
                        },
                      }}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="toggle password visibility"
                              onClick={handleClickShowPassword}
                              edge="end"
                              sx={{ color: "#FFF" }}
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Box>

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    sx={{
                      mb: 2,
                      py: 1.5,
                      background: "linear-gradient(135deg, #9C27B0 0%, #BA68C8 50%, #EC008C 100%)",
                      color: "#FFF",
                      fontWeight: "bold",
                      fontSize: "16px",
                      borderRadius: "8px",
                      textTransform: "none",
                      "&:hover": {
                        background: "linear-gradient(135deg, #7B1FA2 0%, #9C27B0 50%, #D81B60 100%)",
                        boxShadow: "0 0 15px rgba(156, 39, 176, 0.6)",
                      },
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSubmit(e);
                    }}
                  >
                    Login
                  </Button>

                  <Typography
                    variant="body2"
                    sx={{
                      textAlign: "center",
                      color: "#AAA",
                      fontSize: "14px",
                    }}
                  >
                    Don't have an account?{" "}
                    <Typography
                      component="span"
                      variant="body2"
                      sx={{
                        background: "linear-gradient(135deg, #9C27B0 0%, #BA68C8 50%, #EC008C 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        textDecoration: "underline",
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: "14px",
                        "&:hover": {
                          color: "#EC008C",
                          textShadow: "0 0 8px rgba(186, 104, 200, 0.8)",
                        },
                        transition: "all 0.3s ease",
                      }}
                      onClick={() => navigate("/Signup")}
                    >
                      Sign Up
                    </Typography>
                  </Typography>
                </Box>
              </Box>
            </Container>
          </Grid>
        )}
      </Grid>
    </ThemeProvider>
  );
}
