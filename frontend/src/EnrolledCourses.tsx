
import { useState } from "react";
import { getStoredCourses } from "./courseStore";

function EnrolledCourses() {
  const [courses] = useState(() => {
    const courseList = getStoredCourses().map((c) => ({
      ...c,
      totalLessons: 6,
    }));

    return courseList.map((course) => {
      const saved = localStorage.getItem(course.progressKey);

      const completedLessons: number[] = saved
        ? JSON.parse(saved)
        : [];

      const completedCount = completedLessons.filter(
        (lesson) =>
          Number.isInteger(lesson) &&
          lesson >= 0 &&
          lesson < course.totalLessons
      ).length;

      return {
        ...course,
        completedCount,
        progress: Math.round(
          (completedCount / course.totalLessons) * 100
        ),
        quizPassed: localStorage.getItem(course.quizKey) === "true",
      };
    });
  });

  return (
    <div className="enrolled-page">
      <nav className="enrolled-nav">
        <a href="/" className="profile-logo">LearnSpace.</a>
        <a href="/dashboard">← Back to Dashboard</a>
      </nav>

      <main className="enrolled-container">
        <p className="enrolled-label">MY LEARNING</p>

        <h1>My Enrolled Courses</h1>

        <p className="enrolled-subtitle">
          Continue learning and track your course progress.
        </p>

        <div className="enrolled-grid">
          {courses.map((course) => (
            <div className="enrolled-card" key={course.id}>
              <div className="enrolled-icon">{course.icon}</div>

              <span className="enrolled-category">
                {course.category}
              </span>

              <h2>{course.title}</h2>

              <p>
                {course.completedCount}/{course.totalLessons} lessons completed
              </p>

              <div className="enrolled-progress">
                <div style={{ width: `${course.progress}%` }} />
              </div>

              <div className="enrolled-progress-info">
                <span>Progress</span>
                <strong>{course.progress}%</strong>
              </div>

              <a href={`/lesson-player?course=${course.id}`}>
                Continue Learning →
              </a>

              {course.quizPassed && (
                <p>
                  <a href={`/certificate?course=${course.id}`}>
                    🏆 View Certificate
                  </a>
                </p>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default EnrolledCourses;
