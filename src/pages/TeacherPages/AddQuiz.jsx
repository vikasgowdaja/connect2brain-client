import React, { useState, useCallback, useEffect, useRef, useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  Autocomplete,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import { SnippetFolder, Try, Edit, Delete } from "@mui/icons-material";
import {
  BranchNameAPI,
  CollegeNameAPI,
  QuizDetailsAPI,
  QuizMasterAPI,
  CoursesAPI,
} from "../Api";
import Swal from "sweetalert2";

const textFiledStyle = {
  width: "100%",
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "black", borderWidth: "1.5px" },
  },
  "& .MuiInputLabel-root": {
    color: "black",
    "&.Mui-focused": {
      transform: "translate(14px, -10px)",
    },
  },
  "& input": {
    height: "15px",
    display: "flex",
    alignItems: "center",
    fontSize: 12,
    fontWeight: "bold",
  },
  "& label": {
    height: "14px",
    display: "flex",
    alignItems: "center",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: "-1px",
  },
};

export default function AddQuiz() {
  const [formData, setFormData] = useState({
    collegeName: "",
    branchName: "",
    courseName: "",
    question: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctAnswer: "",
  });
  const [errors, setErrors] = useState({
    question: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctAnswer: "",
  });
  const [collegesNames, setCollegesNames] = useState([]);
  const [branchesNames, setBranchesNames] = useState([]);
  const [coursesNames, setCoursesNames] = useState([]);
  const [isQuizMasterSaved, setIsQuizMasterSaved] = useState(false);
  const [selectedCollegeName, setSelectedCollegeName] = useState("");
  const [selectedBranchName, setSelectedBranchName] = useState("");
  const [selectedCourseName, setSelectedCourseName] = useState("");
  const [quizMasterId, setQuizMasterId] = useState("");
  const [existingQuizDetails, setExistingQuizDetails] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState(null);
  const [isQuizReady, setIsQuizReady] = useState(false);
  const hasPrefilledCollege = useRef(false);
  const hasPrefilledBranch = useRef(false);
  const isType2User = useMemo(
    () => Number(localStorage.getItem("user_type_id") || 0) === 2,
    []
  );

  const getAllCollegesNames = useCallback(async () => {
    try {
      const response = await CollegeNameAPI.CollegeName().getAllCollegesNames();
      setCollegesNames(response.data);
    } catch (error) {
      console.error("Error fetching colleges:", error);
    }
  }, []);

  const loadCoursesByCollegeBranch = useCallback(
    async (collegeId, branchId) => {
      if (!collegeId || !branchId) {
        setCoursesNames([]);
        return;
      }

      const usersId = localStorage.getItem("users_id");
      if (!usersId) {
        setCoursesNames([]);
        return;
      }

      try {
        const response = await CoursesAPI.Courses().getAllCourses(
          collegeId,
          branchId
        );
        setCoursesNames(response.data || []);
      } catch (error) {
        console.error("Error fetching courses:", error);
        setCoursesNames([]);
      }
    },
    []
  );

  useEffect(() => {
    getAllCollegesNames();
  }, [getAllCollegesNames]);

  useEffect(() => {
    if (formData.collegeName && formData.branchName) {
      loadCoursesByCollegeBranch(formData.collegeName, formData.branchName);
    } else {
      setCoursesNames([]);
    }
  }, [formData.collegeName, formData.branchName, loadCoursesByCollegeBranch]);

  const fetchQuizDetails = useCallback(async (masterId) => {
    try {
      const response = await QuizDetailsAPI.QuizDetails().getQuizDetails(
        masterId
      );

      if (response.data && response.data.length > 0) {
        setExistingQuizDetails(response.data);
      } else {
        setExistingQuizDetails([]);
      }
    } catch (error) {
      console.error("Error fetching quiz details:", error);
      setExistingQuizDetails([]);
    }
  }, []);

  const fetchQuizMasterID = useCallback(
    async (collegeId, branchId, courseId) => {
      try {
        const response = await QuizMasterAPI.QuizMaster().getQuizMastID(
          collegeId,
          branchId,
          courseId
        );
        console.log(response.data);

        if (response.data.quiz_mas_id) {
          setQuizMasterId(response.data.quiz_mas_id);
          setIsQuizMasterSaved(true);

          setIsQuizReady(response.data.rdy_fr_quiz === 1);

          fetchQuizDetails(response.data.quiz_mas_id);
        } else {
          setQuizMasterId("");
          setIsQuizMasterSaved(false);
          setExistingQuizDetails([]);
          setIsQuizReady(false);
        }
      } catch (error) {
        console.error("Error fetching quiz master ID:", error);
        setQuizMasterId("");
        setIsQuizMasterSaved(false);
        setExistingQuizDetails([]);
        setIsQuizReady(false);
      }
    },
    [fetchQuizDetails]
  );

  const handleFieldChange = useCallback(
    (fieldName, value) => {
      setFormData((prevData) => ({
        ...prevData,
        [fieldName]: value,
      }));
      setErrors((prevErrors) => ({
        ...prevErrors,
        [fieldName]: "",
      }));

      if (fieldName === "collegeName") {
        if (value !== null && value !== undefined) {
          setFormData((prevData) => ({
            ...prevData,
            collegeName: value.college_id,
            branchName: "",
            courseName: "",
          }));
          setSelectedCollegeName(value.college_name);
          setSelectedBranchName("");
          setSelectedCourseName("");
          setQuizMasterId("");
          setIsQuizMasterSaved(false);
          setCoursesNames([]);

          const fetchBranches = async () => {
            try {
              const response =
                await BranchNameAPI.BranchName().getAllBranchNames(
                  value.college_id
                );
              setBranchesNames(response.data);
            } catch (error) {
              console.error("Error fetching branches:", error);
              setBranchesNames([]);
            }
          };
          fetchBranches();
        } else {
          setFormData((prevData) => ({
            ...prevData,
            collegeName: "",
            branchName: "",
            courseName: "",
          }));
          setSelectedCollegeName("");
          setBranchesNames([]);
          setSelectedBranchName("");
          setSelectedCourseName("");
          setCoursesNames([]);
          setQuizMasterId("");
          setIsQuizMasterSaved(false);
        }
      } else if (fieldName === "branchName") {
        if (value !== null && value !== undefined) {
          setFormData((prevData) => ({
            ...prevData,
            branchName: value.branch_id,
            courseName: "",
          }));
          setSelectedBranchName(value.branch_name);
          setSelectedCourseName("");
          setQuizMasterId("");
          setIsQuizMasterSaved(false);
          setCoursesNames([]);
        } else {
          setFormData((prevData) => ({
            ...prevData,
            branchName: "",
            courseName: "",
          }));
          setSelectedBranchName("");
          setSelectedCourseName("");
          setCoursesNames([]);
          setQuizMasterId("");
          setIsQuizMasterSaved(false);
        }
      } else if (fieldName === "courseName") {
        if (value !== null && value !== undefined) {
          setFormData((prevData) => {
            const newData = {
              ...prevData,
              [fieldName]: value.course_id,
            };

            if (
              newData.collegeName &&
              newData.branchName &&
              newData.courseName
            ) {
              fetchQuizMasterID(
                newData.collegeName,
                newData.branchName,
                newData.courseName
              );
            }

            return newData;
          });
          setSelectedCourseName(value.course_name);
        } else {
          setFormData((prevData) => ({
            ...prevData,
            [fieldName]: "",
          }));
          setSelectedCourseName("");
          setQuizMasterId("");
          setIsQuizMasterSaved(false);
        }
      }
    },
    [fetchQuizMasterID]
  );

  useEffect(() => {
    const userTypeId = Number(localStorage.getItem("user_type_id") || 0);
    const storedCollegeId = localStorage.getItem("college_id");

    if (
      userTypeId === 2 &&
      storedCollegeId &&
      !hasPrefilledCollege.current &&
      Array.isArray(collegesNames) &&
      collegesNames.length > 0
    ) {
      const matchedCollege = collegesNames.find(
        (college) => String(college.college_id) === String(storedCollegeId)
      );

      if (matchedCollege) {
        hasPrefilledCollege.current = true;
        handleFieldChange("collegeName", matchedCollege);
      }
    }
  }, [collegesNames, handleFieldChange]);

  useEffect(() => {
    const userTypeId = Number(localStorage.getItem("user_type_id") || 0);
    const storedBranchId = localStorage.getItem("branch_id");

    if (
      userTypeId === 2 &&
      storedBranchId &&
      hasPrefilledCollege.current &&
      !hasPrefilledBranch.current &&
      Array.isArray(branchesNames) &&
      branchesNames.length > 0
    ) {
      const matchedBranch = branchesNames.find(
        (branch) => String(branch.branch_id) === String(storedBranchId)
      );

      if (matchedBranch) {
        hasPrefilledBranch.current = true;
        handleFieldChange("branchName", matchedBranch);
      }
    }
  }, [branchesNames, handleFieldChange]);

  const handleQuizMasterSave = async () => {
    try {
      const newRecord = {
        college_id: formData.collegeName,
        branch_id: formData.branchName,
        users_id: localStorage.getItem("users_id"),
        course_id: formData.courseName,
      };
      const response = await QuizMasterAPI.QuizMaster().createQuizMaster(
        newRecord
      );

      if (response.data.Status === 1) {
        setIsQuizMasterSaved(true);
        setQuizMasterId(response.data.quiz_mas_id);
        Swal.fire({
          title: "College and Branch Saved Successfully!",
          text: `Now you can add quiz questions for ${selectedBranchName} branch of ${selectedCollegeName}.`,
          icon: "success",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      console.error("Error saving quiz master:", error);
      Swal.fire({
        title: "Error!",
        text: "Error saving quiz master. Please try again.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  const validation = () => {
    const errors = {};
    if (formData.question === "") {
      errors.question = "Enter Question";
    }
    if (formData.optionA === "") {
      errors.optionA = "Enter Option A";
    }
    if (formData.optionB === "") {
      errors.optionB = "Enter Option B";
    }
    if (formData.optionC === "") {
      errors.optionC = "Enter Option C";
    }
    if (formData.optionD === "") {
      errors.optionD = "Enter Option D";
    }
    if (formData.correctAnswer === "") {
      errors.correctAnswer = "Enter Correct Answer";
    }
    return errors;
  };

  const handleEditQuiz = (quiz) => {
    setFormData({
      ...formData,
      question: quiz.quiz_question,
      optionA: quiz.opt_a,
      optionB: quiz.opt_b,
      optionC: quiz.opt_c,
      optionD: quiz.opt_d,
      correctAnswer: quiz.correct_ans,
    });
    setIsEditMode(true);
    setEditingQuizId(quiz.quiz_det_id);
  };

  const handleDeleteQuiz = async (quizId) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Are you sure to delete this question?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No, cancel",
    });

    if (result.isConfirmed) {
      try {
        const response = await QuizDetailsAPI.QuizDetails().updateQuizDeleted(
          quizId
        );
        if (response.data.Status === 1) {
          fetchQuizDetails(quizMasterId);
        }
      } catch (error) {
        console.error("Error deleting quiz:", error);
      }
    }
  };

  const handleQuizDetailsSave = async () => {
    const validationErrors = validation();
    setErrors(validationErrors);
    const hasErrors = Object.values(validationErrors).some(
      (error) => error !== null && error !== "" && error !== undefined
    );
    if (!hasErrors) {
      try {
        const newRecord = {
          quiz_question: formData.question,
          opt_a: formData.optionA,
          opt_b: formData.optionB,
          opt_c: formData.optionC,
          opt_d: formData.optionD,
          correct_ans: formData.correctAnswer,
          quiz_mas_id: quizMasterId,
        };

        let response;
        let wasEditMode = isEditMode;

        if (isEditMode && editingQuizId) {
          response = await QuizDetailsAPI.QuizDetails().updateQuizDetails(
            editingQuizId,
            newRecord
          );
        } else {
          response = await QuizDetailsAPI.QuizDetails().createQuizDetails(
            newRecord
          );
        }

        if (response?.data.Status === 1) {
          fetchQuizDetails(quizMasterId);

          setFormData((prevData) => ({
            ...prevData,
            question: "",
            optionA: "",
            optionB: "",
            optionC: "",
            optionD: "",
            correctAnswer: "",
          }));

          setIsEditMode(false);
          setEditingQuizId(null);
        }
      } catch (error) {
        console.error("Error saving quiz details:", error);
        Swal.fire({
          title: "Error!",
          text: "Error saving quiz Questions. Please try again.",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    }
  };

  const handleReadyForQuiz = async () => {
    if (!quizMasterId) {
      Swal.fire({
        title: "Warning!",
        text: "No quiz master ID found. Please save the quiz master first.",
        icon: "warning",
        confirmButtonColor: "#ec008c",
      });
      return;
    }

    if (existingQuizDetails.length === 0) {
      Swal.fire({
        title: "Warning!",
        text: "Please add at least one quiz question before making it ready.",
        icon: "warning",
        confirmButtonColor: "#ec008c",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Ready for Quiz?",
      text: `Are you sure you want to make this quiz ready? This will make the quiz available for students to take.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#ec008c",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, make it ready!",
      cancelButtonText: "No, cancel",
    });

    if (result.isConfirmed) {
      try {
        const response = await QuizMasterAPI.QuizMaster().updateRadyForQuiz(quizMasterId);

        if (response.data.Status === 1) {
          setIsQuizReady(true);
          Swal.fire({
            title: "Success!",
            text: "Quiz is now ready for students to take!",
            icon: "success",
            confirmButtonColor: "#ec008c",
          });
          console.log("Quiz made ready successfully:", response.data);
        } else {
          Swal.fire({
            title: "Error!",
            text: "Failed to make quiz ready. Please try again.",
            icon: "error",
            confirmButtonColor: "#ec008c",
          });
        }
      } catch (error) {
        console.error("Error making quiz ready:", error);
        Swal.fire({
          title: "Error!",
          text: "Error making quiz ready. Please try again.",
          icon: "error",
          confirmButtonColor: "#ec008c",
        });
      }
    }
  };

  return (
    <Box sx={{ padding: { xs: "16px", md: "24px" } }}>
      <Grid container spacing={2}>
        <Grid
          size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
          sx={{ textAlign: "start" }}
        >
          <Typography variant="h3">Add Quiz</Typography>
          {isQuizMasterSaved &&
            selectedCollegeName &&
            selectedBranchName &&
            selectedCourseName && (
              <Alert
                severity={isQuizReady ? "success" : "info"}
                sx={{ mt: 2 }}
              >
                {isQuizReady ? (
                  <>
                    <strong>Quiz is Ready! ✓</strong> - This quiz is available for students to take.{" "}
                    <strong>{selectedCourseName}</strong> course of{" "}
                    <strong>{selectedBranchName}</strong> branch in{" "}
                    <strong>{selectedCollegeName}</strong>
                  </>
                ) : (
                  <>
                    You are adding quiz questions for{" "}
                    <strong>{selectedCourseName}</strong> course of{" "}
                    <strong>{selectedBranchName}</strong> branch in{" "}
                    <strong>{selectedCollegeName}</strong>
                  </>
                )}
              </Alert>
            )}
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <Autocomplete
            size="small"
            autoHighlight
            disabled={isQuizMasterSaved || isType2User}
            options={collegesNames}
            getOptionLabel={(option) => option.college_name || option}
            value={
              collegesNames.find(
                (option) => option.college_id === formData.collegeName
              ) || null
            }
            onChange={(e, value) => handleFieldChange("collegeName", value)}
            sx={textFiledStyle}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label="College Name"
                sx={textFiledStyle}
                InputProps={{
                  ...params.InputProps,
                  readOnly: isType2User,
                }}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <Autocomplete
            size="small"
            autoHighlight
            disabled={isQuizMasterSaved || isType2User}
            options={branchesNames}
            getOptionLabel={(option) => option.branch_name || option}
            value={
              branchesNames?.find(
                (option) => option.branch_id === formData.branchName
              ) || null
            }
            onChange={(e, value) => handleFieldChange("branchName", value)}
            sx={textFiledStyle}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label="Branch Name"
                sx={textFiledStyle}
                InputProps={{
                  ...params.InputProps,
                  readOnly: isType2User,
                }}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <Autocomplete
            size="small"
            autoHighlight
            disabled={isQuizMasterSaved}
            options={coursesNames}
            getOptionLabel={(option) => option.course_name || option}
            value={
              coursesNames?.find(
                (option) => option.course_id === formData.courseName
              ) || null
            }
            onChange={(e, value) => handleFieldChange("courseName", value)}
            sx={textFiledStyle}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label="Course Name"
                sx={textFiledStyle}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <Button
            variant="contained"
            sx={{ marginRight: "10px" }}
            disabled={
              !formData.collegeName ||
              !formData.branchName ||
              !formData.courseName ||
              isQuizMasterSaved
            }
            onClick={handleQuizMasterSave}
          >
            {isQuizMasterSaved ? "Saved" : "Save"}
          </Button>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
          <TextField
            multiline
            rows={10}
            sx={textFiledStyle}
            label="Enter questions"
            placeholder="Enter your quiz questions here..."
            value={formData.question}
            onChange={(e) => handleFieldChange("question", e.target.value)}
            error={errors.question}
            helperText={errors.question}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <TextField
            size="small"
            sx={textFiledStyle}
            label="Option A"
            value={formData.optionA}
            onChange={(e) => handleFieldChange("optionA", e.target.value)}
            error={errors.optionA}
            helperText={errors.optionA}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <TextField
            size="small"
            sx={textFiledStyle}
            label="Option B"
            value={formData.optionB}
            onChange={(e) => handleFieldChange("optionB", e.target.value)}
            error={errors.optionB}
            helperText={errors.optionB}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <TextField
            size="small"
            sx={textFiledStyle}
            label="Option C"
            value={formData.optionC}
            onChange={(e) => handleFieldChange("optionC", e.target.value)}
            error={errors.optionC}
            helperText={errors.optionC}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <TextField
            size="small"
            sx={textFiledStyle}
            label="Option D"
            value={formData.optionD}
            onChange={(e) => handleFieldChange("optionD", e.target.value)}
            error={errors.optionD}
            helperText={errors.optionD}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 3, lg: 3 }}>
          <TextField
            size="small"
            sx={textFiledStyle}
            label="Correct Answer"
            placeholder="Enter the correct answer (A, B, C, or D)"
            value={formData.correctAnswer}
            onChange={(e) => handleFieldChange("correctAnswer", e.target.value.toUpperCase())}
            error={errors.correctAnswer}
            helperText={errors.correctAnswer}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 9, lg: 9 }}>
          <Button
            variant="contained"
            sx={{ marginRight: "10px" }}
            disabled={!isQuizMasterSaved || isQuizReady}
            onClick={handleQuizDetailsSave}
          >
            {isEditMode ? "Update Question" : "Add Question"}
          </Button>
          <Button
            variant="outlined"
            disabled={!isQuizMasterSaved || isQuizReady}
            sx={{ marginRight: "10px" }}
            onClick={() => {
              setFormData((p) => ({
                ...p,
                question: "",
                optionA: "",
                optionB: "",
                optionC: "",
                optionD: "",
                correctAnswer: "",
              }));
              setIsEditMode(false);
              setEditingQuizId(null);
            }}
          >
            Clear
          </Button>
          <Button
            variant="outlined"
            disabled={!isQuizMasterSaved}
            onClick={() => {
              setFormData((prevData) => ({
                ...prevData,
                courseName: "",
                question: "",
                optionA: "",
                optionB: "",
                optionC: "",
                optionD: "",
                correctAnswer: "",
              }));
              setIsQuizMasterSaved(false);
              setSelectedCourseName("");
              setQuizMasterId("");
              setExistingQuizDetails([]);
              setIsEditMode(false);
              setEditingQuizId(null);
              setIsQuizReady(false);
            }}
          >
            Clear All
          </Button>
        </Grid>

        {existingQuizDetails.length > 0 && (
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
            <Typography variant="h5" sx={{ mt: 3, mb: 2 }}>
              Existing Quiz Questions
            </Typography>
            <TableContainer component={Paper}>
              <Table sx={{ minWidth: 650 }} aria-label="quiz questions table">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: "37%" }}>
                      <strong>Question</strong>
                    </TableCell>
                    <TableCell sx={{ width: "12%" }}>
                      <strong>Option A</strong>
                    </TableCell>
                    <TableCell sx={{ width: "12%" }}>
                      <strong>Option B</strong>
                    </TableCell>
                    <TableCell sx={{ width: "12%" }}>
                      <strong>Option C</strong>
                    </TableCell>
                    <TableCell sx={{ width: "12%" }}>
                      <strong>Option D</strong>
                    </TableCell>
                    <TableCell sx={{ width: "5%" }}>
                      <strong>Correct Answer</strong>
                    </TableCell>
                    <TableCell sx={{ width: "10%" }}>
                      <strong>Actions</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {existingQuizDetails.map((quiz, index) => (
                    <TableRow key={quiz.quiz_det_id || index}>
                      <TableCell sx={{ width: "30%" }}>
                        {quiz.quiz_question}
                      </TableCell>
                      <TableCell sx={{ width: "12%" }}>{quiz.opt_a}</TableCell>
                      <TableCell sx={{ width: "12%" }}>{quiz.opt_b}</TableCell>
                      <TableCell sx={{ width: "12%" }}>{quiz.opt_c}</TableCell>
                      <TableCell sx={{ width: "12%" }}>{quiz.opt_d}</TableCell>
                      <TableCell sx={{ width: "5%" }}>
                        <strong>{quiz.correct_ans}</strong>
                      </TableCell>
                      <TableCell sx={{ width: "17%" }}>
                        {!isQuizReady && (
                          <>
                            <IconButton
                              onClick={() => handleEditQuiz(quiz)}
                              color="primary"
                              size="small"
                              sx={{ mr: 1 }}
                            >
                              <Edit />
                            </IconButton>
                            <IconButton
                              onClick={() => handleDeleteQuiz(quiz.quiz_det_id)}
                              color="error"
                              size="small"
                            >
                              <Delete />
                            </IconButton>
                          </>
                        )}
                        {isQuizReady && (
                          <Typography variant="body2" sx={{ color: "#4caf50", fontWeight: "bold" }}>
                            Quiz Ready ✓
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box sx={{ mt: 3, textAlign: "center" }}>
              <Button
                variant="contained"
                onClick={handleReadyForQuiz}
                disabled={!quizMasterId || existingQuizDetails.length === 0 || isQuizReady}
                sx={{
                  backgroundColor: isQuizReady ? "#4caf50" : "#ec008c",
                  "&:hover": {
                    backgroundColor: isQuizReady ? "#45a049" : "#d6007a"
                  },
                  "&:disabled": {
                    backgroundColor: isQuizReady ? "#4caf50" : "#ccc",
                    color: isQuizReady ? "white" : "#666",
                  },
                  padding: "12px 30px",
                  fontSize: "16px",
                  fontWeight: "bold",
                }}
              >
                {isQuizReady ? "Quiz is Ready ✓" : "Ready for Quiz"}
              </Button>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
