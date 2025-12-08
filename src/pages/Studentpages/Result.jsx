import React, { useState, useCallback, useEffect } from "react";
import {
  Box,
  Typography,
  Grid,
  Button,
  Autocomplete,
  TextField,
  Paper,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
} from "@mui/material";
import {
  ExamMasterAPI,
  ExamDetailsAPI,
  QuizMasterAPI,
  QuizDetailsAPI,
} from "../Api";
import Swal from "sweetalert2";

export default function Result() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [quizMasterId, setQuizMasterId] = useState(null);
  const [loadingQuizMaster, setLoadingQuizMaster] = useState(false);
  const [quizDetails, setQuizDetails] = useState([]);
  const [studentAnswers, setStudentAnswers] = useState([]);
  const [examMasterId, setExamMasterId] = useState(null);
  const [quizComparison, setQuizComparison] = useState(null);

  // Get exam details (courses with results) based on users_id, college_id and branch_id from localStorage
  const getExamDetails = useCallback(async () => {
    try {
      const collegeId = localStorage.getItem("college_id");
      const branchId = localStorage.getItem("branch_id");
      const usersId = localStorage.getItem("users_id");

      if (collegeId && branchId && usersId) {
        const response = await ExamMasterAPI.ExamMaster().getExamDetails(
          usersId,
          collegeId,
          branchId
        );
        setCourses(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching exam details:", error);
    }
  }, []);

  useEffect(() => {
    getExamDetails();
  }, [getExamDetails]);

  const handleCourseChange = async (event, value) => {
    if (value !== null && value !== undefined) {
      setSelectedCourse(value);
      setSelectedCourseId(value.course_id);
      
      // Store exam_mas_id from the selected course
      setExamMasterId(value.exam_mas_id);
      
      // Call getQuizMastID API when course is selected
      setLoadingQuizMaster(true);
      try {
        const collegeId = localStorage.getItem("college_id");
        const branchId = localStorage.getItem("branch_id");
        
        if (collegeId && branchId && value.course_id) {
          // Get Quiz Master ID
          const quizResponse = await QuizMasterAPI.QuizMaster().getQuizMastID(
            collegeId,
            branchId,
            value.course_id
          );
          
          // Store the quiz_mas_id from response
          const quizMasId = quizResponse.data.quiz_mas_id;
          setQuizMasterId(quizMasId);
          

          
          // Get Quiz Details using quiz_mas_id
          const quizDetailsResponse = await QuizDetailsAPI.QuizDetails().getQuizDetails(quizMasId);
          setQuizDetails(quizDetailsResponse.data);
          
          // Get Student Answers using exam_mas_id
          const studentAnswersResponse = await ExamDetailsAPI.ExamDetails().getExamDetailsByExamMastID(value.exam_mas_id);
          setStudentAnswers(studentAnswersResponse.data);
          

          

          
          // Compare answers and calculate results
          const comparison = compareAnswers(quizDetailsResponse.data, studentAnswersResponse.data);
          setQuizComparison(comparison);
          
        }
      } catch (error) {
        console.error("Error fetching quiz information:", error);
        setQuizMasterId(null);
        setQuizDetails([]);
        setStudentAnswers([]);
        setQuizComparison(null);
        Swal.fire({
          title: "Error!",
          text: "Error fetching quiz information. Please try again.",
          icon: "error",
          confirmButtonColor: "#ec008c",
        });
      } finally {
        setLoadingQuizMaster(false);
      }
    } else {
      setSelectedCourse(null);
      setSelectedCourseId("");
      setQuizMasterId(null);
      setExamMasterId(null);
      setQuizDetails([]);
      setStudentAnswers([]);
      setQuizComparison(null);
    }
  };

  const handleViewResults = async () => {
    if (selectedCourseId) {
      setLoading(true);
      try {
        // Filter results for the selected course from the already loaded exam details
        const courseResults = courses.filter(course => course.course_id === selectedCourseId);
        setResults(courseResults);
      } catch (error) {
        console.error("Error filtering results:", error);
        Swal.fire({
          title: "Error!",
          text: "Error filtering results. Please try again.",
          icon: "error",
          confirmButtonColor: "#ec008c",
        });
      } finally {
        setLoading(false);
      }
    } else {
      Swal.fire({
        title: "Warning!",
        text: "Please select a course first",
        icon: "warning",
        confirmButtonColor: "#ec008c",
      });
    }
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return "#4caf50"; // Green
    if (percentage >= 60) return "#ff9800"; // Orange
    return "#f44336"; // Red
  };

  const getScoreLabel = (percentage) => {
    if (percentage >= 80) return "Excellent";
    if (percentage >= 60) return "Good";
    return "Needs Improvement";
  };

  // Function to compare student answers with correct answers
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

    // Create a map of student answers by quiz_det_id for quick lookup
    const studentAnswerMap = {};
    studentAnswers.forEach(answer => {
      studentAnswerMap[answer.quiz_det_id] = answer.select_opt;
    });
    

    // Compare each question
    quizDetails.forEach((question, index) => {

      
      const studentAnswer = studentAnswerMap[question.quiz_det_id] || "";
      
      // Try different possible field names for correct answer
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

    const result = {
      totalQuestions,
      correctAnswers: correctCount,
      wrongAnswers: wrongCount,
      unanswered: unansweredCount,
      percentage: Math.round(percentage * 100) / 100,
      questionResults
    };
    

    
    return result;
  };

  return (
    <Box sx={{ padding: "20px" }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
          <Typography
            variant="h4"
            sx={{ marginBottom: "20px", color: "#ec008c" }}
          >
            Quiz Results
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 8, md: 6, lg: 6 }}>
            <Autocomplete
              size="small"
              autoHighlight
              options={courses}
              getOptionLabel={(option) => {
                if (option.course_name && option.exam_date) {
                  const examDate = new Date(option.exam_date).toLocaleDateString();
                  return `${option.course_name} - ${examDate}`;
                }
                return option.course_name || option;
              }}
              value={selectedCourse}
              onChange={handleCourseChange}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": {
                  borderColor: "#ec008c",
                },
                "&:hover fieldset": {
                  borderColor: "#d6007a",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#ec008c",
                },
              },
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label="Select Course"
                sx={{
                  "& .MuiInputLabel-root": {
                    color: "#ec008c",
                  },
                  "& .MuiInputLabel-root.Mui-focused": {
                    color: "#ec008c",
                  },
                }}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4, md: 6, lg: 6 }}>
          <Button
            variant="contained"
            onClick={handleViewResults}
            disabled={!selectedCourseId || loading || !quizMasterId || loadingQuizMaster}
            sx={{
              backgroundColor: "#ec008c",
              "&:hover": {
                backgroundColor: "#d6007a",
              },
              "&:disabled": {
                backgroundColor: "#ccc",
                color: "#666",
              },
            }}
          >
            {loading ? "Loading..." : loadingQuizMaster ? "Loading Quiz Info..." : "View Results"}
          </Button>
          {/* {loadingQuizMaster && (
            <Typography variant="caption" sx={{ color: "#ff9800", marginTop: "5px", display: "block" }}>
              ⏳ Loading Quiz Master ID...
            </Typography>
          )}
          {selectedCourseId && quizMasterId && !loadingQuizMaster && (
            <Typography variant="caption" sx={{ color: "#4caf50", marginTop: "5px", display: "block" }}>
              ✓ Quiz Master ID: {quizMasterId}
            </Typography>
          )} */}
        </Grid>

        {/* Quiz Comparison Results Display */}
        {quizComparison && (
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
            <Typography
              variant="h5"
              sx={{ marginTop: "20px", marginBottom: "20px", color: "#ec008c" }}
            >
              Quiz Results for {selectedCourse?.course_name} - {selectedCourse?.exam_date ? new Date(selectedCourse.exam_date).toLocaleDateString() : ''}
            </Typography>

            {/* Score Summary Card */}
            <Card sx={{ marginBottom: "20px", backgroundColor: "#f8f9fa" }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: "#ec008c", marginBottom: "15px" }}>
                  Quiz Performance Summary
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" sx={{ color: "#4caf50", fontWeight: "bold" }}>
                        {quizComparison.correctAnswers}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Correct Answers
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" sx={{ color: "#f44336", fontWeight: "bold" }}>
                        {quizComparison.wrongAnswers}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Wrong Answers
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" sx={{ color: "#ff9800", fontWeight: "bold" }}>
                        {quizComparison.unanswered}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Unanswered
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" sx={{ color: getScoreColor(quizComparison.percentage), fontWeight: "bold" }}>
                        {quizComparison.percentage}%
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Overall Score
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Detailed Question Results */}
            <Typography variant="h6" sx={{ marginBottom: "15px", color: "#ec008c" }}>
              Question-wise Results
            </Typography>
            <TableContainer component={Paper} sx={{ marginTop: "20px" }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                      Question
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                      Your Answer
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
                  {quizComparison.questionResults.map((result, index) => (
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
                            color: result.isAnswered ? (result.isCorrect ? "#4caf50" : "#f44336") : "#ff9800"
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
                          label={result.isCorrect ? "Correct" : result.isAnswered ? "Wrong" : "Unanswered"}
                          sx={{
                            backgroundColor: result.isCorrect ? "#4caf50" : result.isAnswered ? "#f44336" : "#ff9800",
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
          </Grid>
        )}

        {/* Legacy Results Display - Keep for backward compatibility */}
        {results.length > 0 && !quizComparison && (
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
            <Typography
              variant="h5"
              sx={{ marginTop: "20px", marginBottom: "20px", color: "#ec008c" }}
            >
              Your Quiz Results for {selectedCourse?.course_name} - {selectedCourse?.exam_date ? new Date(selectedCourse.exam_date).toLocaleDateString() : ''}
            </Typography>

            <TableContainer component={Paper} sx={{ marginTop: "20px" }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                      Quiz Date
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                      Score
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                      Percentage
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                      Status
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold", color: "#ec008c" }}>
                      Grade
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {results.map((result, index) => {
                    const percentage = result.percentage || 0;
                    const scoreColor = getScoreColor(percentage);
                    const scoreLabel = getScoreLabel(percentage);
                    
                    return (
                      <TableRow key={index} hover>
                        <TableCell>
                          {result.exam_date ? new Date(result.exam_date).toLocaleDateString() : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                            {result.correct_answers || 0} / {result.total_questions || 0}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={percentage}
                              sx={{
                                width: "100px",
                                height: "8px",
                                borderRadius: "4px",
                                backgroundColor: "#e0e0e0",
                                "& .MuiLinearProgress-bar": {
                                  backgroundColor: scoreColor,
                                },
                              }}
                            />
                            <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                              {percentage.toFixed(1)}%
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={scoreLabel}
                            sx={{
                              backgroundColor: scoreColor,
                              color: "white",
                              fontWeight: "bold",
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="h6"
                            sx={{
                              color: scoreColor,
                              fontWeight: "bold",
                            }}
                          >
                            {percentage >= 80 ? "A" : percentage >= 60 ? "B" : "C"}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Summary Card */}
            {results.length > 0 && (
              <Card sx={{ marginTop: "20px", backgroundColor: "#f8f9fa" }}>
                <CardContent>
                  <Typography variant="h6" sx={{ color: "#ec008c", marginBottom: "15px" }}>
                    Performance Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h4" sx={{ color: "#ec008c", fontWeight: "bold" }}>
                          {results.length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Attempts
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h4" sx={{ color: "#4caf50", fontWeight: "bold" }}>
                          {Math.max(...results.map(r => r.percentage || 0)).toFixed(1)}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Best Score
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h4" sx={{ color: "#ff9800", fontWeight: "bold" }}>
                          {(results.reduce((sum, r) => sum + (r.percentage || 0), 0) / results.length).toFixed(1)}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Average Score
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h4" sx={{ color: "#2196f3", fontWeight: "bold" }}>
                          {results.filter(r => (r.percentage || 0) >= 60).length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Passed Attempts
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
          </Grid>
        )}

        {/* No Results Message */}
        {!quizComparison && results.length === 0 && selectedCourseId && !loading && !loadingQuizMaster && (
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
            <Card sx={{ marginTop: "20px", textAlign: "center", padding: "40px" }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: "#666", marginBottom: "10px" }}>
                  No Results Found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {quizMasterId ? "No quiz data available for this course." : "Please select a course to view results."}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
