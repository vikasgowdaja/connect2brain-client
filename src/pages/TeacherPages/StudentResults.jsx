import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Autocomplete,
  TextField,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Card,
  CardContent,
  Grid,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {
  ExamMasterAPI,
  ExamDetailsAPI,
  QuizMasterAPI,
  QuizDetailsAPI,
} from "../Api";
import Swal from "sweetalert2";

const textFieldStyle = {
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "#9c27b0", borderWidth: "1.5px" },
    "&:hover fieldset": { borderColor: "#d81b60" },
    "&.Mui-focused fieldset": { borderColor: "#ec008c" },
    borderRadius: "10px",
  },
  "& .MuiInputLabel-root": {
    color: "#9c27b0",
    "&.Mui-focused": { color: "#ec008c" },
    fontWeight: 600,
  },
  "& .MuiInputBase-input": {
    fontWeight: 600,
  },
};

export default function StudentResults() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingCourses, setFetchingCourses] = useState(false);
  const [results, setResults] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [studentDetails, setStudentDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [quizMasterId, setQuizMasterId] = useState(null);

  const loadCourses = useCallback(async () => {
    try {
      setFetchingCourses(true);
      const usersId = localStorage.getItem("users_id");
      const collegeId = localStorage.getItem("college_id");
      const branchId = localStorage.getItem("branch_id");

      if (!usersId || !collegeId || !branchId) {
        setCourses([]);
        return;
      }

      const response =
        await ExamMasterAPI.ExamMaster().getDistinctCourseNameofExam(
          collegeId,
          branchId
        );


      const payload = Array.isArray(response.data) ? response.data : [];
      const flattened = payload.flatMap((entry) =>
        Array.isArray(entry) ? entry : [entry]
      );

      const uniqueCourses = [];
      const seen = new Set();
      flattened.forEach((course) => {
        const key =
          course?.course_id ??
          course?.courseId ??
          course?.course_code ??
          course?.courseName ??
          course?.course_name;
        if (key && !seen.has(key)) {
          seen.add(key);
          uniqueCourses.push(course);
        }
      });

      setCourses(uniqueCourses);
    } catch (error) {
      console.error("Error fetching course list:", error);
      setCourses([]);
    } finally {
      setFetchingCourses(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleCourseChange = (_event, value) => {
    setSelectedCourse(value || null);
    setResults([]);
    setTotalStudents(0);
  };

  const handleViewResults = async () => {
    if (!selectedCourse) {
      Swal.fire({
        title: "Warning!",
        text: "Please select a course first",
        icon: "warning",
        confirmButtonColor: "#ec008c",
      });
      return;
    }

    try {
      setLoading(true);
      const collegeId = localStorage.getItem("college_id");
      const branchId = localStorage.getItem("branch_id");
      const courseId = selectedCourse.course_id;

      if (!collegeId || !branchId || !courseId) {
        Swal.fire({
          title: "Error!",
          text: "Missing required information. Please try again.",
          icon: "error",
          confirmButtonColor: "#ec008c",
        });
        return;
      }

      try {
        const quizResponse = await QuizMasterAPI.QuizMaster().getQuizMastID(
          collegeId,
          branchId,
          courseId
        );
        const quizMasId = quizResponse.data.quiz_mas_id;
        setQuizMasterId(quizMasId);
      } catch (error) {
        console.error("Error fetching quiz master ID:", error);
        setQuizMasterId(null);
      }

      const response = await ExamMasterAPI.ExamMaster().getStudentExamResults(
        courseId,
        collegeId,
        branchId
      );

      if (response.data.success && response.data.data) {
        setResults(response.data.data);
        setTotalStudents(response.data.total || 0);
      } else {
        setResults([]);
        setTotalStudents(0);
        Swal.fire({
          title: "No Results",
          text: "No student results found for this course.",
          icon: "info",
          confirmButtonColor: "#ec008c",
        });
      }
    } catch (error) {
      console.error("Error fetching student results:", error);
      Swal.fire({
        title: "Error!",
        text: "Unable to fetch student results. Please try again.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
      setResults([]);
      setTotalStudents(0);
    } finally {
      setLoading(false);
    }
  };

  const compareAnswers = (quizDetails, studentAnswers) => {
    if (!quizDetails || !studentAnswers) {
      return {
        totalQuestions: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        unanswered: 0,
        percentage: 0,
        questionResults: []
      };
    }

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    const questionResults = [];

    const studentAnswerMap = {};
    studentAnswers.forEach(answer => {
      studentAnswerMap[answer.quiz_det_id] = answer.select_opt;
    });

    quizDetails.forEach((question, index) => {
      const studentAnswer = studentAnswerMap[question.quiz_det_id] || "";
      
      const correctAnswer = question.correct_ans || question.correct_opt || question.correct_answer || question.answer || question.correct_option;

      const isCorrect = studentAnswer === correctAnswer;
      const isAnswered = studentAnswer !== "";

      if (isCorrect) {
        correctCount++;
      } else if (isAnswered) {
        wrongCount++;
      } else {
        unansweredCount++;
      }

      questionResults.push({
        questionId: question.quiz_det_id,
        question: question.quiz_question,
        correctAnswer: correctAnswer,
        studentAnswer: studentAnswer,
        isCorrect: isCorrect,
        isAnswered: isAnswered,
        options: {
          A: question.opt_a,
          B: question.opt_b,
          C: question.opt_c,
          D: question.opt_d
        }
      });
    });

    const totalQuestions = quizDetails.length;
    const percentage = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    return {
      totalQuestions,
      correctAnswers: correctCount,
      wrongAnswers: wrongCount,
      unanswered: unansweredCount,
      percentage: Math.round(percentage * 100) / 100,
      questionResults
    };
  };

  const handleStudentClick = async (student) => {
    if (!student.exam_mas_id) {
      Swal.fire({
        title: "Error!",
        text: "Student exam data not available.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
      return;
    }

    setSelectedStudent(student);
    setLoadingDetails(true);
    setDialogOpen(true);

    try {
      const collegeId = localStorage.getItem("college_id");
      const branchId = localStorage.getItem("branch_id");
      const courseId = selectedCourse?.course_id;

      if (!collegeId || !branchId || !courseId) {
        throw new Error("Missing required information");
      }

      let quizMasId = quizMasterId;
      if (!quizMasId) {
        const quizResponse = await QuizMasterAPI.QuizMaster().getQuizMastID(
          collegeId,
          branchId,
          courseId
        );
        quizMasId = quizResponse.data.quiz_mas_id;
        setQuizMasterId(quizMasId);
      }

      const quizDetailsResponse = await QuizDetailsAPI.QuizDetails().getQuizDetails(quizMasId);
      const quizDetails = quizDetailsResponse.data;

      const studentAnswersResponse = await ExamDetailsAPI.ExamDetails().getExamDetailsByExamMastID(student.exam_mas_id);
      const studentAnswers = studentAnswersResponse.data;

      const comparison = compareAnswers(quizDetails, studentAnswers);
      setStudentDetails(comparison);
    } catch (error) {
      console.error("Error fetching student details:", error);
      Swal.fire({
        title: "Error!",
        text: "Unable to fetch student details. Please try again.",
        icon: "error",
        confirmButtonColor: "#ec008c",
      });
      setStudentDetails(null);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedStudent(null);
    setStudentDetails(null);
  };

  return (
    <Box sx={{ padding: { xs: "16px", md: "24px" } }}>
      <Typography
        variant="h4"
        sx={{ mb: 3, color: "#ec008c", fontWeight: "bold" }}
      >
        Student Results
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          gap: 2,
        }}
      >
        <Autocomplete
          disablePortal
          options={courses}
          value={selectedCourse}
          loading={fetchingCourses}
          sx={{
            width: { xs: "100%", sm: "100%", md: "100%", lg: 500 },
            maxWidth: { xs: "100%", lg: 520 },
          }}
          getOptionLabel={(option) => option?.course_name || ""}
          onChange={handleCourseChange}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Select Course"
              placeholder="Choose a course to view results"
              sx={textFieldStyle}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {fetchingCourses ? (
                      <CircularProgress
                        color="inherit"
                        size={20}
                        sx={{ mr: 1 }}
                      />
                    ) : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
        />

        <Button
          variant="contained"
          onClick={handleViewResults}
          disabled={!selectedCourse || loading}
          sx={{
            px: 4,
            py: 1.5,
            backgroundColor: "#ec008c",
            fontWeight: "bold",
            "&:hover": { backgroundColor: "#d6007a" },
            "&:disabled": {
              backgroundColor: "#ccc",
              color: "#666",
            },
          }}
        >
          {loading ? "Loading..." : "View Results"}
        </Button>
      </Box>

      {totalStudents > 0 && (
        <Box sx={{ mt: 4 }}>
          <Alert severity="info" sx={{ mb: 2, borderRadius: "12px" }}>
            Total Students: <strong>{totalStudents}</strong>
          </Alert>
        </Box>
      )}

      {results.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <TableContainer component={Paper} sx={{ borderRadius: "12px" }}>
            <Table sx={{ minWidth: 650 }} aria-label="student results table">
              <TableHead>
                <TableRow sx={{ backgroundColor: "#ec008c" }}>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Sl. No
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Student Name
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Total Questions
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Correct Answers
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Wrong Answers
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Percentage
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {results.map((result, index) => (
                  <TableRow
                    key={result.exam_mas_id || index}
                    onClick={() => handleStudentClick(result)}
                    sx={{
                      "&:nth-of-type(odd)": { backgroundColor: "#f5f5f5" },
                      "&:hover": { backgroundColor: "#e8d5f2", cursor: "pointer" },
                      cursor: "pointer",
                    }}
                  >
                    <TableCell>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {result.name || "—"}
                    </TableCell>
                    <TableCell>{result.total_questions || 0}</TableCell>
                    <TableCell sx={{ color: "#4caf50", fontWeight: 600 }}>
                      {result.correct_answers || 0}
                    </TableCell>
                    <TableCell sx={{ color: "#f44336", fontWeight: 600 }}>
                      {result.wrong_answers || 0}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        color:
                          parseFloat(result.percentage || 0) >= 50
                            ? "#4caf50"
                            : "#f44336",
                      }}
                    >
                      {result.percentage || "0.00"}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {!loading && results.length === 0 && selectedCourse && (
        <Box sx={{ mt: 3 }}>
          <Alert severity="info" sx={{ borderRadius: "12px" }}>
            No results to display. Click "View Results" to fetch student data.
          </Alert>
        </Box>
      )}

      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "12px",
            maxHeight: "90vh",
          },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: "#ec008c",
            color: "white",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: "bold",
          }}
        >
          <Typography variant="h6">
            {selectedStudent?.name ? `${selectedStudent.name}'s Detailed Results` : "Student Details"}
          </Typography>
          <IconButton
            onClick={handleCloseDialog}
            sx={{ color: "white" }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {loadingDetails ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress sx={{ color: "#ec008c" }} />
            </Box>
          ) : studentDetails ? (
            <Box>
              <Card sx={{ marginBottom: "20px", backgroundColor: "#f8f9fa" }}>
                <CardContent>
                  <Typography variant="h6" sx={{ color: "#ec008c", marginBottom: "15px" }}>
                    Quiz Performance Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h4" sx={{ color: "#4caf50", fontWeight: "bold" }}>
                          {studentDetails.correctAnswers}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Correct Answers
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h4" sx={{ color: "#f44336", fontWeight: "bold" }}>
                          {studentDetails.wrongAnswers}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Wrong Answers
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h4" sx={{ color: "#ff9800", fontWeight: "bold" }}>
                          {studentDetails.unanswered}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Unanswered
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography
                          variant="h4"
                          sx={{
                            color:
                              studentDetails.percentage >= 80
                                ? "#4caf50"
                                : studentDetails.percentage >= 60
                                ? "#ff9800"
                                : "#f44336",
                            fontWeight: "bold",
                          }}
                        >
                          {studentDetails.percentage}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Overall Score
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Typography variant="h6" sx={{ marginBottom: "15px", color: "#ec008c" }}>
                Question-wise Results
              </Typography>
              <TableContainer component={Paper} sx={{ marginTop: "20px", maxHeight: "400px", overflow: "auto" }}>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                      <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                        Question
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                        Student Answer
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                        Correct Answer
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                        Status
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {studentDetails.questionResults.map((result, index) => (
                      <TableRow key={result.questionId} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                            Q{index + 1}: {result.question}
                          </Typography>
                          <Box sx={{ marginTop: "8px", fontSize: "12px" }}>
                            <Typography variant="caption" sx={{ display: "block" }}>
                              A) {result.options.A}
                            </Typography>
                            <Typography variant="caption" sx={{ display: "block" }}>
                              B) {result.options.B}
                            </Typography>
                            <Typography variant="caption" sx={{ display: "block" }}>
                              C) {result.options.C}
                            </Typography>
                            <Typography variant="caption" sx={{ display: "block" }}>
                              D) {result.options.D}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: "bold",
                              color: result.isAnswered
                                ? result.isCorrect
                                  ? "#4caf50"
                                  : "#f44336"
                                : "#ff9800",
                            }}
                          >
                            {result.studentAnswer || "Not Answered"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: "bold", color: "#4caf50" }}>
                            {result.correctAnswer}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={
                              result.isCorrect
                                ? "Correct"
                                : result.isAnswered
                                ? "Wrong"
                                : "Unanswered"
                            }
                            sx={{
                              backgroundColor: result.isCorrect
                                ? "#4caf50"
                                : result.isAnswered
                                ? "#f44336"
                                : "#ff9800",
                              color: "white",
                              fontWeight: "bold",
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          ) : (
            <Box sx={{ p: 4, textAlign: "center" }}>
              <Typography variant="body1" color="text.secondary">
                No details available for this student.
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, backgroundColor: "#f5f5f5" }}>
          <Button
            onClick={handleCloseDialog}
            variant="contained"
            sx={{
              backgroundColor: "#ec008c",
              "&:hover": { backgroundColor: "#d6007a" },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}