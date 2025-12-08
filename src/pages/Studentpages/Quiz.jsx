import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Grid,
  Button,
  IconButton,
  Autocomplete,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Paper,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel as MuiFormControlLabel,
  Alert,
  Divider,
} from "@mui/material";
import {
  CoursesAPI,
  ExamMasterAPI,
  ExamDetailsAPI,
  QuizMasterAPI,
  QuizDetailsAPI,
} from "../../pages/Api";
import Swal from "sweetalert2";
import CloseIcon from "@mui/icons-material/Close";

export default function Quiz() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState("");

  const [quizMasterId, setQuizMasterId] = useState(null);
  const [examMasterId, setExamMasterId] = useState(null);
  const [quizDetails, setQuizDetails] = useState([]);
  const [showQuizQuestions, setShowQuizQuestions] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(null);
  const [questionDialogOpen, setQuestionDialogOpen] = useState(false);
  const [currentQuestionData, setCurrentQuestionData] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [userAnswers, setUserAnswers] = useState({});
  const userAnswersRef = useRef({});
  const [openedQuestions, setOpenedQuestions] = useState(new Set());
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const hasAutoSubmitted = useRef(false);

  const [termsDialogOpen, setTermsDialogOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const getAllCoursesByCollegeBranch = useCallback(async () => {
    try {
      const collegeId = localStorage.getItem("college_id");
      const branchId = localStorage.getItem("branch_id");
      const usersId = localStorage.getItem("users_id");

      if (collegeId && branchId && usersId) {
        const response = await CoursesAPI.Courses().getAllCourseByClgIDBranchID(
          collegeId,
          branchId,
          usersId
        );
        setCourses(response.data);
        console.log("Courses data:", response.data);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  }, []);

  useEffect(() => {
    userAnswersRef.current = userAnswers;
  }, [userAnswers]);

  useEffect(() => {
    getAllCoursesByCollegeBranch();
  }, [getAllCoursesByCollegeBranch]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && quizStarted && !quizSubmitted) {
        handleTabSwitch();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [quizStarted, quizSubmitted]);

  const handleTabSwitch = async () => {
    try {
      if (examMasterId && quizDetails.length > 0) {
        saveCurrentAnswer();
        const latestAnswers = userAnswersRef.current;

        const examDetailsPromises = quizDetails.map((question) => {
          const selectedOpt = latestAnswers[question.quiz_det_id] || "";
          const examDetailData = {
            exam_mas_id: examMasterId,
            quiz_det_id: question.quiz_det_id,
            select_opt: selectedOpt,
          };
          return ExamDetailsAPI.ExamDetails().createExamDetails(examDetailData);
        });

        await Promise.all(examDetailsPromises);

        localStorage.clear();

        Swal.fire({
          title: "Exam Terminated!",
          text: "You switched tabs during the exam. Your session has been terminated and you have been logged out.",
          icon: "error",
          confirmButtonColor: "#ec008c",
          allowOutsideClick: false,
          allowEscapeKey: false,
        }).then(() => {
          window.location.href = "/";
        });
      }
    } catch (error) {
      console.error("Error handling tab switch:", error);
    }
  };

  useEffect(() => {
    return () => {
      if (
        examMasterId &&
        quizDetails.length > 0 &&
        !quizSubmitted &&
        quizStarted &&
        !hasAutoSubmitted.current
      ) {
        hasAutoSubmitted.current = true;

        //  when user navigates away
        const autoSubmitQuiz = async () => {
          try {
            const examDetailsPromises = quizDetails.map((question) => {
              const selectedOpt =
                userAnswersRef.current[question.quiz_det_id] || "";
              const examDetailData = {
                exam_mas_id: examMasterId,
                quiz_det_id: question.quiz_det_id,
                select_opt: selectedOpt,
              };
              return ExamDetailsAPI.ExamDetails().createExamDetails(
                examDetailData
              );
            });

            await Promise.all(examDetailsPromises);
            console.log(
              "Quiz auto-submitted due to navigation:",
              quizDetails.length,
              "records created"
            );
          } catch (error) {
            console.error("Error auto-submitting quiz on navigation:", error);
          }
        };

        autoSubmitQuiz();
      }
    };
  }, []);

  useEffect(() => {
    let interval = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((timeLeft) => timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      setTimerActive(false);
      handleTimeUp();
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);


  const handleCourseChange = (event, value) => {
    if (value !== null && value !== undefined) {
      setSelectedCourse(value);
      setSelectedCourseId(value.course_id);
    } else {
      setSelectedCourse(null);
      setSelectedCourseId("");
    }
  };

  const handleStartQuiz = async () => {
    if (selectedCourseId) {
      setTermsDialogOpen(true);
    } else {
      console.log("Please select a course first");
      Swal.fire({
        title: "Warning!",
        text: "Please select a course first",
        icon: "warning",
        confirmButtonColor: "#ec008c",
      });
    }
  };

  const handleAcceptTerms = async () => {
    if (!termsAccepted) {
      Swal.fire({
        title: "Warning!",
        text: "Please accept the terms and conditions to proceed.",
        icon: "warning",
        confirmButtonColor: "#ec008c",
      });
      return;
    }

    try {
      const usersId = localStorage.getItem("users_id");
      const collegeId = localStorage.getItem("college_id");
      const branchId = localStorage.getItem("branch_id");

      const examData = {
        users_id: usersId,
        college_id: collegeId,
        branch_id: branchId,
        course_id: selectedCourseId,
      };

      console.log("Posting exam data:", examData);
      const examResponse = await ExamMasterAPI.ExamMaster().createExamMaster(
        examData
      );
      console.log("Exam created successfully:", examResponse.data);

      setExamMasterId(examResponse.data.exam_mas_id);

      const quizMasterResponse =
        await QuizMasterAPI.QuizMaster().getQuizMastID(
          collegeId,
          branchId,
          selectedCourseId
        );

      const quizMasterId = quizMasterResponse.data.quiz_mas_id;
      setQuizMasterId(quizMasterId);
      console.log("Quiz Master ID:", quizMasterId);

      const quizDetailsResponse =
        await QuizDetailsAPI.QuizDetails().getQuizDetails(quizMasterId);
      setQuizDetails(quizDetailsResponse.data);
      setShowQuizQuestions(true);

      console.log("Quiz Details:", quizDetailsResponse.data);

      setQuizStarted(true);
      hasAutoSubmitted.current = false;

      const totalTime = quizDetailsResponse.data.length * 60;
      setTimeLeft(totalTime);
      setTimerActive(true);

      setTermsDialogOpen(false);
    } catch (error) {
      console.error("Error starting quiz:", error);
      Swal.fire({
        title: "Error!",
        text: "Error starting quiz. Please try again.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
    }
  };

  const resetQuizState = () => {
    setQuizMasterId(null);
    setExamMasterId(null);
    setQuizDetails([]);
    setShowQuizQuestions(false);
    setSelectedQuestion(null);
    setQuestionDialogOpen(false);
    setCurrentQuestionData(null);
    setSelectedAnswer("");
    setUserAnswers({});
    userAnswersRef.current = {};
    setOpenedQuestions(new Set());
    setQuizStarted(false);
    setTimeLeft(0);
    setTimerActive(false);
    setQuizSubmitted(false);
    setSelectedCourse(null);
    setSelectedCourseId("");
    setTermsDialogOpen(false);
    setTermsAccepted(false);
    hasAutoSubmitted.current = false;
    getAllCoursesByCollegeBranch();
  };

  const handleTimeUp = async () => {
    try {
      if (examMasterId && quizDetails.length > 0) {
        saveCurrentAnswer();
        const latestAnswers = userAnswersRef.current;

        const examDetailsPromises = quizDetails.map((question) => {
          const selectedOpt = latestAnswers[question.quiz_det_id] || "";
          const examDetailData = {
            exam_mas_id: examMasterId,
            quiz_det_id: question.quiz_det_id,
            select_opt: selectedOpt,
          };
          return ExamDetailsAPI.ExamDetails().createExamDetails(examDetailData);
        });

        await Promise.all(examDetailsPromises);

        setTimerActive(false);
        setQuizSubmitted(true);

        console.log(
          "Quiz auto-submitted due to time up:",
          quizDetails.length,
          "records created"
        );
      }
    } catch (error) {
      console.error("Error auto-submitting quiz:", error);
    }

    Swal.fire({
      title: "Time's Up!",
      text: "The quiz time has expired. Your answers have been automatically saved.",
      icon: "warning",
      confirmButtonColor: "#ec008c",
      showConfirmButton: true,
      allowOutsideClick: false,
      allowEscapeKey: false,
      customClass: {
        popup: "swal2-popup-animated",
        title: "swal2-title-animated",
        content: "swal2-content-animated",
      },
      didOpen: () => {
        const popup = Swal.getPopup();
        if (popup) {
          popup.style.animation = "pulse 0.5s ease-in-out";
        }
      },
    }).then(() => {
      resetQuizState();
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const saveCurrentAnswer = useCallback(() => {
    if (!currentQuestionData) {
      return;
    }

    setUserAnswers((prev) => {
      const updatedAnswers = { ...prev };
      if (selectedAnswer) {
        updatedAnswers[currentQuestionData.quiz_det_id] = selectedAnswer;
      } else {
        delete updatedAnswers[currentQuestionData.quiz_det_id];
      }
      userAnswersRef.current = updatedAnswers;
      return updatedAnswers;
    });
  }, [currentQuestionData, selectedAnswer]);

  const loadQuestion = useCallback(
    async (index) => {
      if (!Array.isArray(quizDetails) || index < 0 || index >= quizDetails.length) {
        return;
      }

      const questionMeta = quizDetails[index];
      if (!questionMeta) {
        return;
      }

      const questionId = questionMeta.quiz_det_id;

      setSelectedQuestion(index + 1);
      setCurrentQuestionIndex(index);
      setQuestionDialogOpen(true);
      setOpenedQuestions((prev) => new Set([...prev, questionId]));
      setCurrentQuestionData(null);
      setSelectedAnswer(userAnswersRef.current[questionId] || "");

      try {
        const questionResponse =
          await QuizDetailsAPI.QuizDetails().getQuizDetailsByID(questionId);
        setCurrentQuestionData(questionResponse.data);
        setSelectedAnswer(userAnswersRef.current[questionId] || "");
      } catch (error) {
        console.error("Error fetching question details:", error);
        Swal.fire({
          title: "Error!",
          text: "Error loading question. Please try again.",
          icon: "error",
          confirmButtonColor: "#ec008c",
        });
        setQuestionDialogOpen(false);
        setCurrentQuestionIndex(null);
        setCurrentQuestionData(null);
        setSelectedQuestion(null);
      }
    },
    [quizDetails]
  );

  const handleQuestionClick = async (questionIndex) => {
    await loadQuestion(questionIndex);
  };

  const handleNavigateQuestion = async (direction) => {
    if (currentQuestionIndex === null) {
      return;
    }

    saveCurrentAnswer();

    const newIndex = currentQuestionIndex + direction;
    if (newIndex < 0 || newIndex >= quizDetails.length) {
      return;
    }

    await loadQuestion(newIndex);
  };

  const handleAnswerChange = (event) => {
    setSelectedAnswer(event.target.value);
  };

  const handleCloseDialog = () => {
    saveCurrentAnswer();
    setQuestionDialogOpen(false);
    setSelectedAnswer("");
    setCurrentQuestionData(null);
    setCurrentQuestionIndex(null);
  };

  const handleSubmitQuiz = async () => {
    saveCurrentAnswer();

    const latestAnswers = userAnswersRef.current;

    if (!examMasterId) {
      Swal.fire({
        title: "Error!",
        text: "Exam session not found. Please try starting the quiz again.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
      return;
    }

    try {
      const examDetailsPromises = quizDetails.map((question) => {
        const selectedOpt = latestAnswers[question.quiz_det_id] || "";
        const examDetailData = {
          exam_mas_id: examMasterId,
          quiz_det_id: question.quiz_det_id,
          select_opt: selectedOpt,
        };
        return ExamDetailsAPI.ExamDetails().createExamDetails(examDetailData);
      });

      await Promise.all(examDetailsPromises);

      setTimerActive(false);
      setQuizSubmitted(true);

      Swal.fire({
        title: "Success!",
        text: `Quiz submitted successfully! All ${quizDetails.length} questions have been processed.`,
        icon: "success",
        confirmButtonColor: "#ec008c",
        showConfirmButton: true,
        allowOutsideClick: false,
        allowEscapeKey: false,
      }).then(() => {
        resetQuizState();
      });

      console.log(
        "Quiz submitted successfully with exam details:",
        quizDetails.length,
        "records created"
      );
    } catch (error) {
      console.error("Error submitting quiz:", error);
      Swal.fire({
        title: "Error!",
        text: "Error submitting quiz. Please try again.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
    }
  };

  return (
    <Box sx={{ padding: "20px" }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
          <Typography
            variant="h4"
            sx={{ marginBottom: "20px", color: "#ec008c" }}
          >
            Quiz
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 8, md: 6, lg: 6 }}>
          <Autocomplete
            size="small"
            autoHighlight
            disabled={quizStarted}
            options={courses}
            getOptionLabel={(option) => option.course_name || option}
            value={selectedCourse}
            onChange={handleCourseChange}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": {
                  borderColor: quizStarted ? "#ccc" : "#ec008c",
                },
                "&:hover fieldset": {
                  borderColor: quizStarted ? "#ccc" : "#d6007a",
                },
                "&.Mui-focused fieldset": {
                  borderColor: quizStarted ? "#ccc" : "#ec008c",
                },
              },
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label={quizStarted ? "Course Selected" : "Select Course"}
                disabled={quizStarted}
                sx={{
                  "& .MuiInputLabel-root": {
                    color: quizStarted ? "#999" : "#ec008c",
                  },
                  "& .MuiInputLabel-root.Mui-focused": {
                    color: quizStarted ? "#999" : "#ec008c",
                  },
                }}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4, md: 6, lg: 6 }}>
          <Button
            variant="contained"
            onClick={handleStartQuiz}
            disabled={!selectedCourseId || quizStarted}
            sx={{
              backgroundColor: quizStarted ? "#4caf50" : "#ec008c",
              "&:hover": {
                backgroundColor: quizStarted ? "#45a049" : "#d6007a",
              },
              "&:disabled": {
                backgroundColor: quizStarted ? "#4caf50" : "#ccc",
                color: quizStarted ? "white" : "#666",
              },
            }}
          >
            {quizStarted ? "Quiz Started" : "Start Quiz"}
          </Button>
        </Grid>

        {showQuizQuestions && (
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
            <Box
              sx={{
                backgroundColor: timeLeft <= 60 ? "#ff4444" : "#ec008c",
                color: "white",
                padding: "15px 20px",
                borderRadius: "10px",
                marginBottom: "20px",
                textAlign: "center",
                animation: timeLeft <= 60 ? "pulse 1s infinite" : "none",
                "@keyframes pulse": {
                  "0%": { transform: "scale(1)" },
                  "50%": { transform: "scale(1.05)" },
                  "100%": { transform: "scale(1)" },
                },
              }}
            >
              <Typography
                variant="h4"
                sx={{ fontWeight: "bold", marginBottom: "5px" }}
              >
                ⏰ {formatTime(timeLeft)}
              </Typography>
              <Typography variant="body2">
                {timeLeft <= 60 ? "⚠️ Time Running Out!" : "⏱️ Time Remaining"}
              </Typography>
            </Box>

            <Typography
              variant="h5"
              sx={{ marginTop: "10px", marginBottom: "20px", color: "#ec008c" }}
            >
              Select a Question ({quizDetails.length} questions available)
            </Typography>

            <Box sx={{ marginBottom: "20px", textAlign: "center" }}>
              <Button
                variant="contained"
                onClick={handleSubmitQuiz}
                disabled={
                  quizSubmitted || openedQuestions.size !== quizDetails.length
                }
                sx={{
                  backgroundColor: quizSubmitted ? "#4caf50" : "#ec008c",
                  "&:hover": {
                    backgroundColor: quizSubmitted ? "#45a049" : "#d6007a",
                  },
                  "&:disabled": {
                    backgroundColor: quizSubmitted ? "#4caf50" : "#ccc",
                    color: quizSubmitted ? "white" : "#666",
                  },
                  padding: "12px 30px",
                  fontSize: "16px",
                  fontWeight: "bold",
                }}
              >
                {quizSubmitted
                  ? "Quiz Submitted ✓"
                  : `Submit Quiz (${openedQuestions.size}/${quizDetails.length} opened)`}
              </Button>
            </Box>

            <Box
              sx={{
                marginBottom: "20px",
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Box
                  sx={{
                    width: "20px",
                    height: "20px",
                    backgroundColor: "white",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                ></Box>
                <Typography variant="body2">Not Opened</Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Box
                  sx={{
                    width: "20px",
                    height: "20px",
                    backgroundColor: "#ffeb3b",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                ></Box>
                <Typography variant="body2">Opened - Not Answered</Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Box
                  sx={{
                    width: "20px",
                    height: "20px",
                    backgroundColor: "#4caf50",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                ></Box>
                <Typography variant="body2">Opened - Answered</Typography>
              </Box>
            </Box>

            <Grid container spacing={2}>
              {quizDetails.map((question, index) => {
                const isAnswered = userAnswers[question.quiz_det_id];
                const isOpened = openedQuestions.has(question.quiz_det_id);

                let backgroundColor = "white";
                let borderColor = "#ccc";
                let textColor = "#333";

                if (isAnswered) {
                  backgroundColor = "#4caf50";
                  borderColor = "#4caf50";
                  textColor = "white";
                } else if (isOpened) {
                  backgroundColor = "#ffeb3b";
                  borderColor = "#ffeb3b";
                  textColor = "#333";
                }

                return (
                  <Grid
                    size={{ xs: 3, sm: 2, md: 1.5, lg: 1.2 }}
                    key={question.quiz_det_id}
                  >
                    <Card
                      sx={{
                        cursor: "pointer",
                        backgroundColor: backgroundColor,
                        border: `2px solid ${borderColor}`,
                        color: textColor,
                        textAlign: "center",
                        padding: "10px",
                        "&:hover": {
                          backgroundColor: isAnswered
                            ? "#45a049"
                            : isOpened
                              ? "#ffc107"
                              : "#f5f5f5",
                          transform: "scale(1.05)",
                          transition: "all 0.2s ease-in-out",
                        },
                      }}
                      onClick={() => handleQuestionClick(index)}
                    >
                      <CardContent sx={{ padding: "8px !important" }}>
                        <Typography
                          variant="h6"
                          sx={{ fontSize: "16px", fontWeight: "bold" }}
                        >
                          {index + 1}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Grid>
        )}
      </Grid>

      <Dialog
        open={questionDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: "15px",
          },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: "#ec008c",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingRight: "16px",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            Question {selectedQuestion}
          </Typography>
          <IconButton
            aria-label="close question dialog"
            onClick={handleCloseDialog}
            sx={{ color: "white" }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ padding: "30px" }}>
          {currentQuestionData ? (
            <Box>
              <Typography
                variant="h6"
                sx={{ marginBottom: "20px", fontWeight: "bold" }}
              >
                {currentQuestionData.quiz_question}
              </Typography>

              <FormControl component="fieldset" sx={{ width: "100%" }}>
                <FormLabel
                  component="legend"
                  sx={{
                    color: "#ec008c",
                    fontWeight: "bold",
                    marginBottom: "10px",
                  }}
                >
                  Select your answer:
                </FormLabel>
                <RadioGroup
                  value={selectedAnswer}
                  onChange={handleAnswerChange}
                  sx={{ marginLeft: "10px" }}
                >
                  {currentQuestionData.opt_a && (
                    <FormControlLabel
                      value="A"
                      control={<Radio sx={{ color: "#ec008c" }} />}
                      label={`A) ${currentQuestionData.opt_a}`}
                      sx={{ marginBottom: "8px" }}
                    />
                  )}
                  {currentQuestionData.opt_b && (
                    <FormControlLabel
                      value="B"
                      control={<Radio sx={{ color: "#ec008c" }} />}
                      label={`B) ${currentQuestionData.opt_b}`}
                      sx={{ marginBottom: "8px" }}
                    />
                  )}
                  {currentQuestionData.opt_c && (
                    <FormControlLabel
                      value="C"
                      control={<Radio sx={{ color: "#ec008c" }} />}
                      label={`C) ${currentQuestionData.opt_c}`}
                      sx={{ marginBottom: "8px" }}
                    />
                  )}
                  {currentQuestionData.opt_d && (
                    <FormControlLabel
                      value="D"
                      control={<Radio sx={{ color: "#ec008c" }} />}
                      label={`D) ${currentQuestionData.opt_d}`}
                      sx={{ marginBottom: "8px" }}
                    />
                  )}
                </RadioGroup>
              </FormControl>
            </Box>
          ) : (
            <Typography sx={{ fontStyle: "italic", color: "#666" }}>
              Loading question...
            </Typography>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            padding: "20px 30px",
            display: "flex",
            justifyContent: "space-between",
            gap: "20px",
          }}
        >
          <Button
            variant="outlined"
            onClick={() => handleNavigateQuestion(-1)}
            disabled={currentQuestionIndex === null || currentQuestionIndex === 0}
            sx={{
              color: "#ec008c",
              borderColor: "#ec008c",
              "&:hover": {
                borderColor: "#d6007a",
                color: "#d6007a",
              },
              "&:disabled": {
                color: "#666",
                borderColor: "#ccc",
              },
            }}
          >
            Previous
          </Button>
          <Button
            onClick={() => handleNavigateQuestion(1)}
            variant="contained"
            disabled={
              currentQuestionIndex === null ||
              currentQuestionIndex === quizDetails.length - 1
            }
            sx={{
              backgroundColor: "#ec008c",
              "&:hover": { backgroundColor: "#d6007a" },
              "&:disabled": {
                backgroundColor: "#ccc",
                color: "#666",
              },
            }}
          >
            Next
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={termsDialogOpen}
        onClose={() => setTermsDialogOpen(false)}
        maxWidth="md"
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: "15px",
          },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: "#ec008c",
            color: "white",
            textAlign: "center",
            fontSize: "1.5rem",
            fontWeight: "bold",
          }}
        >
          📋 Terms and Conditions
        </DialogTitle>
        <DialogContent sx={{ padding: "30px" }}>
          <Box sx={{ marginBottom: "20px" }}>
            <Alert severity="warning" sx={{ marginBottom: "20px" }}>
              <Typography variant="h6" sx={{ fontWeight: "bold", marginBottom: "10px" }}>
                ⚠️ Important Exam Rules
              </Typography>
            </Alert>

            <Typography variant="h6" sx={{ color: "#ec008c", marginBottom: "15px", fontWeight: "bold" }}>
              Exam Guidelines:
            </Typography>

            <Box sx={{ marginLeft: "20px" }}>
              <Typography variant="body1" sx={{ marginBottom: "10px", lineHeight: 1.6 }}>
                • <strong>Time Limit:</strong> The exam has an overall time limit. Manage your time wisely
              </Typography>
              <Typography variant="body1" sx={{ marginBottom: "10px", lineHeight: 1.6 }}>
                • <strong>Tab Switching:</strong> Switching to another tab or application will automatically terminate your exam and log you out
              </Typography>
              <Typography variant="body1" sx={{ marginBottom: "10px", lineHeight: 1.6 }}>
                • <strong>Auto-Submit:</strong> The exam will be automatically submitted when time expires
              </Typography>
              <Typography variant="body1" sx={{ marginBottom: "10px", lineHeight: 1.6 }}>
                • <strong>No External Help:</strong> Use only the provided interface. No external resources allowed
              </Typography>
            </Box>

            <Divider sx={{ margin: "20px 0" }} />

            <Typography variant="h6" sx={{ color: "#ec008c", marginBottom: "15px", fontWeight: "bold" }}>
              Technical Requirements:
            </Typography>

            <Box sx={{ marginLeft: "20px" }}>
              <Typography variant="body1" sx={{ marginBottom: "10px", lineHeight: 1.6 }}>
                • Stable internet connection required
              </Typography>
              <Typography variant="body1" sx={{ marginBottom: "10px", lineHeight: 1.6 }}>
                • Do not refresh the page during the exam
              </Typography>
              <Typography variant="body1" sx={{ marginBottom: "10px", lineHeight: 1.6 }}>
                • Keep this tab active throughout the exam
              </Typography>
            </Box>

            <Divider sx={{ margin: "20px 0" }} />

            <Alert severity="error" sx={{ marginBottom: "20px" }}>
              <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                🚨 Violation of any of these rules will result in immediate exam termination and logout.
              </Typography>
            </Alert>

            <MuiFormControlLabel
              control={
                <Checkbox
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  sx={{ color: "#ec008c" }}
                />
              }
              label={
                <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                  I have read and understood all the terms and conditions above. I agree to follow all exam rules and understand the consequences of violations.
                </Typography>
              }
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ padding: "20px 30px", justifyContent: "space-between" }}>
          <Button
            onClick={() => setTermsDialogOpen(false)}
            sx={{ color: "#666" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAcceptTerms}
            variant="contained"
            disabled={!termsAccepted}
            sx={{
              backgroundColor: "#ec008c",
              "&:hover": { backgroundColor: "#d6007a" },
              "&:disabled": {
                backgroundColor: "#ccc",
                color: "#666",
              },
              padding: "10px 30px",
              fontSize: "16px",
              fontWeight: "bold",
            }}
          >
            Accept & Start Exam
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
