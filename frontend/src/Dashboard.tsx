
import { useEffect, useState } from "react";
import {
  addCustomCourse,
  CourseItem,
  getStoredCourses,
  loadActiveUserProfile,
} from "./courseStore";
import { supabase } from "./supabaseClient";

function Dashboard() {
  const [courses, setCourses] = useState<CourseItem[]>(() => getStoredCourses());
  const [studentName, setStudentName] = useState(() => {
    const savedProfile = localStorage.getItem("learnSpaceProfile");
    return savedProfile ? JSON.parse(savedProfile).name || "Student" : "Student";
  });
  const [studentEmail, setStudentEmail] = useState(() => {
    const savedProfile = localStorage.getItem("learnSpaceProfile");
    return savedProfile ? JSON.parse(savedProfile).email || "" : "";
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Programming");
  const [newLevel, setNewLevel] = useState("Beginner");
  const [newDuration, setNewDuration] = useState("8 hours");
  const [newDescription, setNewDescription] = useState("");
  const [newIcon, setNewIcon] = useState("📘");

  useEffect(() => {
    loadActiveUserProfile().then((profile) => {
      if (profile.name) setStudentName(profile.name);
      if (profile.email) setStudentEmail(profile.email);
    });
  }, []);

  const handleLogout = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    await supabase.auth.signOut();
    localStorage.removeItem("learnSpaceProfile");
    window.location.href = "/login";
  };

  const handleAddCourse = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;
    addCustomCourse({
      title: newTitle,
      category: newCategory,
      level: newLevel,
      duration: newDuration,
      description: newDescription,
      icon: newIcon,
    });
    setCourses(getStoredCourses());
    setNewTitle("");
    setNewDescription("");
    setShowAddModal(false);
  };

  const courseProgress = courses.map((course) => {
    const savedLessons = localStorage.getItem(course.progressKey);

    const completedLessons: number[] = savedLessons
      ? JSON.parse(savedLessons)
      : [];

    const progress = Math.round(
      (completedLessons.length / 6) * 100
    );

    const quizPassed =
      localStorage.getItem(course.quizKey) === "true";

    return {
      ...course,
      completedCount: completedLessons.length,
      progress,
      quizPassed,
    };
  });

  const totalCompletedLessons = courseProgress.reduce(
    (total, course) => total + course.completedCount,
    0
  );

  const totalLessons = courses.length * 6;

  const overallProgress = Math.round(
    (totalCompletedLessons / totalLessons) * 100
  );

  const passedQuizzes = courseProgress.filter(
    (course) => course.quizPassed
  ).length;

  const firstIncompleteCourse =
    courseProgress.find((course) => course.completedCount < 6) ||
    courseProgress[0];

  return (
    <div className="student-dashboard">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <a href="/" className="logo">
          <span className="logo-icon">✦</span>
          LearnSpace<span className="logo-dot">.</span>
        </a>

        <p className="sidebar-heading">MENU</p>

        <a href="/dashboard" className="sidebar-link active">
          🏠 Dashboard
        </a>

        <a href="/enrolled-courses" className="sidebar-link">
          📚 My Courses
        </a>

        <a href="/assignments" className="sidebar-link">
          📝 Assignments
        </a>

        <a href="/notifications" className="sidebar-link">
          🔔 Notifications
        </a>

        <a href="/quiz-results" className="sidebar-link">
          🧠 Quiz & Results
        </a>

        <a href="#progress" className="sidebar-link">
          📊 My Progress
        </a>

        <a href="/profile" className="sidebar-link">
          👤 My Profile
        </a>

        <div className="sidebar-bottom">
          <a href="/" className="sidebar-link">
            ↩ Back to Website
          </a>

          <a href="/login" className="sidebar-link" onClick={handleLogout}>
            🚪 Log Out
          </a>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Student Dashboard</h1>
            <p>Welcome back! Ready to learn something new today?</p>
          </div>

          <div className="dashboard-user">
            <span>👩🏻‍🎓</span>
            <div>
              <strong>{studentName}</strong>
              <small>{studentEmail || "Learning Member"}</small>
            </div>
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="dashboard-welcome">
          <div>
            <span>YOUR LEARNING JOURNEY</span>
            <h2>
              Keep Learning.
              <br />
              Keep Growing! 🚀
            </h2>
            <p>
              Every lesson brings you one step closer to your goals.
            </p>

            <a href={`/lesson-player?course=${firstIncompleteCourse.id}`}>
              Continue Learning →
            </a>
          </div>

          <div className="welcome-emoji">🎓</div>
        </section>

        {/* STATISTICS */}
        <section className="dashboard-stats" id="progress">

          <div className="dashboard-stat-card">
            <span>📚</span>
            <h2>{courses.length.toString().padStart(2, "0")}</h2>
            <p>Enrolled Courses</p>
          </div>

          <div className="dashboard-stat-card">
            <span>✅</span>
            <h2>{totalCompletedLessons}</h2>
            <p>Lessons Completed</p>
          </div>

          <div className="dashboard-stat-card">
            <span>🧠</span>
            <h2>{passedQuizzes}/{courses.length}</h2>
            <p>Quizzes Passed</p>
          </div>

          <div className="dashboard-stat-card">
            <span>🏆</span>
            <h2>{overallProgress}%</h2>
            <p>Overall Progress</p>
          </div>

        </section>

        {/* MY COURSES */}
        <section className="dashboard-section" id="my-courses">

          <div className="dashboard-section-heading">
            <div>
              <span>YOUR CLASSROOM</span>
              <h2>My Courses</h2>
            </div>

            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                style={{
                  background: "#7c3aed",
                  color: "#fff",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                + Add Course
              </button>
              <a href="/courses">Explore More →</a>
            </div>
          </div>

          {showAddModal && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "20px",
                marginBottom: "24px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
              }}
            >
              <h3 style={{ marginBottom: "12px" }}>Add a New Course</h3>
              <form
                onSubmit={handleAddCourse}
                style={{ display: "grid", gap: "10px", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}
              >
                <input
                  type="text"
                  placeholder="Course Title (e.g. Cloud Computing)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value="Programming">Programming</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Design">Design</option>
                  <option value="Cloud & DevOps">Cloud & DevOps</option>
                </select>
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <input
                  type="text"
                  placeholder="Duration (e.g. 10 hours)"
                  value={newDuration}
                  onChange={(e) => setNewDuration(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
                <input
                  type="text"
                  placeholder="Icon Emoji (e.g. ☁️)"
                  value={newIcon}
                  onChange={(e) => setNewIcon(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  required
                  style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", gridColumn: "1 / -1" }}
                />
                <div style={{ display: "flex", gap: "10px", gridColumn: "1 / -1" }}>
                  <button
                    type="submit"
                    style={{
                      background: "#7c3aed",
                      color: "#fff",
                      border: "none",
                      padding: "8px 18px",
                      borderRadius: "8px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Save Course
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    style={{
                      background: "#e2e8f0",
                      color: "#334155",
                      border: "none",
                      padding: "8px 18px",
                      borderRadius: "8px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="enrolled-courses">

            {courseProgress.map((course) => (
              <div className="enrolled-course-card" key={course.id}>

                <div className="enrolled-course-icon">
                  {course.icon}
                </div>

                <span className="course-tag">
                  {course.category}
                </span>

                <h3>{course.title}</h3>

                <p>{course.description}</p>

                <div className="course-progress-heading">
                  <span>
                    Lessons: {course.completedCount}/6
                  </span>

                  <strong>{course.progress}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${course.progress}%` }}
                  ></div>
                </div>

                <p>
                  Quiz Status: {course.quizPassed ? "Passed ✅" : "Pending"}
                </p>

                <a href={`/lesson-player?course=${course.id}`}>
                  Continue Course →
                </a>

                {course.quizPassed && (
                  <p>
                    <a href={`/certificate?course=${course.id}`}>
                      🏆 View Certificate →
                    </a>
                  </p>
                )}

              </div>
            ))}

          </div>
        </section>

        {/* CERTIFICATES */}
        <section className="dashboard-section">

          <div className="dashboard-section-heading">
            <div>
              <span>YOUR ACHIEVEMENTS</span>
              <h2>Course Certificates</h2>
            </div>
          </div>

          {courseProgress.some((course) => course.quizPassed) ? (

            courseProgress
              .filter((course) => course.quizPassed)
              .map((course) => (
                <div className="assignment-card" key={course.id}>
                  <div>
                    <strong>{course.title} Certificate 🏆</strong>
                    <p>Congratulations! You passed the final quiz.</p>
                  </div>

                  <a href={`/certificate?course=${course.id}`}>
                    View Certificate →
                  </a>
                </div>
              ))

          ) : (

            <div className="assignment-card">
              <div>
                <strong>Certificates Locked 🔒</strong>
                <p>
                  Complete all lessons and pass a final quiz to unlock
                  your certificate.
                </p>
              </div>

              <a href={`/lesson-player?course=${firstIncompleteCourse.id}`}>
                Continue Learning →
              </a>
            </div>

          )}

        </section>

        {/* ASSIGNMENTS */}
        <section className="dashboard-section" id="assignments">

          <div className="dashboard-section-heading">
            <div>
              <span>STAY ON TRACK</span>
              <h2>Upcoming Assignments</h2>
            </div>

            <a href="/assignments">View All →</a>
          </div>

          <div className="assignment-card">
            <div>
              <strong>HTML & CSS Mini Project</strong>
              <p>Web Development · Practice Task</p>
            </div>

            <span className="assignment-status">Pending</span>
          </div>

          <div className="assignment-card">
            <div>
              <strong>Python Basics Exercise</strong>
              <p>Python Programming · Coding Task</p>
            </div>

            <span className="assignment-status">Pending</span>
          </div>

        </section>

        <footer className="dashboard-footer">
          © 2026 LearnSpace. Keep learning, keep growing. 💜
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
