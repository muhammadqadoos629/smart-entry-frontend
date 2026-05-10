import { useEffect, useState } from "react";
import axios from "axios";

function App() {

  // ===============================
  // LOGIN STATES
  // ===============================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [student, setStudent] = useState(null);

  const [loginError, setLoginError] = useState("");

  // ===============================
  // APP STATES
  // ===============================

  const [darkMode, setDarkMode] = useState(false);

  const [questions, setQuestions] = useState([]);

  const [answers, setAnswers] = useState({});

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [timeLeft, setTimeLeft] = useState(300);

  const [submitted, setSubmitted] = useState(false);

  const test_id = 1;


  // ===============================
  // LOGIN FUNCTION
  // ===============================

  const handleLogin = () => {

    setLoginError("");

    axios
      .post("http://localhost:5000/api/login", {

        email,
        password

      })
      .then((res) => {

        if (res.data.success) {

          setStudent(res.data.student);

        } else {

          setLoginError("Invalid Email or Password");

        }

      })
      .catch(() => {

        setLoginError("Invalid Email or Password");

      });

  };


  // ===============================
  // LOAD QUESTIONS AFTER LOGIN
  // ===============================

  useEffect(() => {

    if (!student) return;

    setLoading(true);

    axios
      .get("http://localhost:5000/api/questions")
      .then((res) => {

        setQuestions(res.data.data);

        setLoading(false);

      })
      .catch(() => {

        setError("Failed to load questions");

        setLoading(false);

      });

  }, [student]);


  // ===============================
  // TIMER (FIXED - STOPS AFTER SUBMIT)
  // ===============================

  useEffect(() => {

    if (!student || submitted || result) return;

    if (timeLeft <= 0) {

      submitTest();

      return;

    }

    const timer = setInterval(() => {

      setTimeLeft((prev) => prev - 1);

    }, 1000);

    return () => clearInterval(timer);

  }, [timeLeft, student, submitted, result]);


  // ===============================
  // FORMAT TIMER
  // ===============================

  const formatTime = () => {

    const minutes = Math.floor(timeLeft / 60);

    const seconds = timeLeft % 60;

    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;

  };


  // ===============================
  // ANSWERS
  // ===============================

  const handleSelect = (qid, option) => {

    setAnswers({
      ...answers,
      [qid]: option
    });

  };


  // ===============================
  // SUBMIT TEST (FIXED SAFE VERSION)
  // ===============================

  const submitTest = () => {

    if (!student || submitted) return;

    setSubmitted(true);

    axios
      .post("http://localhost:5000/api/submit-test", {

        student_id: student.id,

        test_id,

        answers

      })
      .then((res) => {

        const data = res.data;

        // SAFE RESULT FIX
        setResult({
          total_questions: data.total_questions || 0,
          correct_answers: data.correct_answers || 0,
          score_percentage: data.score_percentage || 0
        });

      })
      .catch(() => {

        alert("Failed to submit test");

        setSubmitted(false);

      });

  };


  // ===============================
  // LOGIN SCREEN
  // ===============================

  if (!student) {

    return (

      <div className="min-h-screen flex justify-center items-center bg-gray-100">

        <div className="bg-white p-10 rounded-2xl shadow-lg w-[400px]">

          <h1 className="text-3xl font-bold mb-8 text-center">
            Student Login
          </h1>

          <input
            type="email"
            placeholder="Enter Email"
            className="w-full border p-3 rounded-lg mb-4"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Enter Password"
            className="w-full border p-3 rounded-lg mb-4"
            onChange={(e) => setPassword(e.target.value)}
          />

          {
            loginError && (
              <p className="text-red-500 mb-4">{loginError}</p>
            )
          }

          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700"
          >
            Login
          </button>

        </div>

      </div>

    );

  }


  // ===============================
  // LOADING
  // ===============================

  if (loading) {

    return (
      <div className="text-center mt-20 text-2xl">
        Loading Questions...
      </div>
    );

  }


  // ===============================
  // ERROR
  // ===============================

  if (error) {

    return (
      <div className="text-center mt-20 text-red-500 text-2xl">
        {error}
      </div>
    );

  }


  // ===============================
  // MAIN UI
  // ===============================

  return (

    <div className={
      darkMode
        ? "min-h-screen bg-gray-900 text-white p-10"
        : "min-h-screen bg-gray-100 text-black p-10"
    }>

      <div className="max-w-5xl mx-auto">

        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-8">

          <div>
            <h1 className="text-4xl font-bold">
              Smart Entry Test System
            </h1>
            <p className="mt-2 text-lg">
              Welcome, {student.name}
            </p>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="bg-black text-white px-5 py-2 rounded-xl"
          >
            {darkMode ? "Light ☀️" : "Dark 🌙"}
          </button>

        </div>


        {/* TIMER */}
        <div className={
          timeLeft <= 60
            ? "bg-red-600 text-white p-4 rounded-xl mb-6 text-center text-2xl font-bold"
            : "bg-blue-600 text-white p-4 rounded-xl mb-6 text-center text-2xl font-bold"
        }>
          Time Left: {formatTime()}
        </div>


        {/* QUESTIONS */}
        {
          questions.map((q, index) => (

            <div key={q.question_id}
              className={
                darkMode
                  ? "bg-gray-800 p-6 rounded-2xl shadow-md mb-6"
                  : "bg-white p-6 rounded-2xl shadow-md mb-6"
              }>

              <h2 className="text-xl font-semibold mb-4">
                Q{index + 1}. {q.question_text}
              </h2>

              <div className="space-y-3">

                {["A", "B", "C", "D"].map((option) => (

                  <label key={option}
                    className={
                      darkMode
                        ? "block bg-gray-700 p-3 rounded-lg cursor-pointer hover:bg-gray-600"
                        : "block bg-gray-50 p-3 rounded-lg cursor-pointer hover:bg-gray-200"
                    }>

                    <input
                      type="radio"
                      name={q.question_id}
                      className="mr-3"
                      onChange={() => handleSelect(q.question_id, option)}
                    />

                    {q[`option_${option.toLowerCase()}`]}

                  </label>

                ))}

              </div>

            </div>

          ))
        }


        {/* SUBMIT */}
        <div className="text-center mt-10">

          <button
            disabled={submitted}
            onClick={submitTest}
            className="bg-blue-600 text-white px-10 py-4 rounded-xl text-xl hover:bg-blue-700 disabled:opacity-50"
          >
            Submit Test
          </button>

        </div>


        {/* RESULT */}
        {
          result && (

            <div className={
              darkMode
                ? "bg-gray-800 mt-10 p-8 rounded-2xl shadow-2xl text-center"
                : "bg-white mt-10 p-8 rounded-2xl shadow-2xl text-center"
            }>

              <h2 className="text-4xl font-bold mb-8">
                Test Completed 🎉
              </h2>

              <div className="grid grid-cols-3 gap-6">

                <div className="bg-blue-500 text-white p-6 rounded-2xl">
                  <h3 className="text-2xl font-bold">
                    {result.total_questions}
                  </h3>
                  <p>Total</p>
                </div>

                <div className="bg-green-500 text-white p-6 rounded-2xl">
                  <h3 className="text-2xl font-bold">
                    {result.correct_answers}
                  </h3>
                  <p>Correct</p>
                </div>

                <div className="bg-purple-500 text-white p-6 rounded-2xl">
                  <h3 className="text-2xl font-bold">
                    {result.score_percentage}%
                  </h3>
                  <p>Score</p>
                </div>

              </div>

            </div>

          )
        }

      </div>

    </div>

  );

}

export default App;