import { useEffect, useState } from "react";
import {
  getStoredCourses,
  loadActiveUserProfile,
  saveActiveUserProfile,
} from "./courseStore";

function StudentProfile() {
  const [editing, setEditing] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const [name, setName] = useState(() => {
    const saved = localStorage.getItem("learnSpaceProfile");
    return saved ? JSON.parse(saved).name || "Student" : "Student";
  });

  const [email, setEmail] = useState(() => {
    const saved = localStorage.getItem("learnSpaceProfile");
    return saved ? JSON.parse(saved).email || "" : "";
  });

  const [phone, setPhone] = useState(() => {
    const saved = localStorage.getItem("learnSpaceProfile");
    return saved ? JSON.parse(saved).phone || "+91 9876543210" : "+91 9876543210";
  });

  const [bio, setBio] = useState(() => {
    const saved = localStorage.getItem("learnSpaceProfile");
    return saved
      ? JSON.parse(saved).bio ||
          "Passionate learner interested in technology and programming."
      : "Passionate learner interested in technology and programming.";
  });

  const [studentId, setStudentId] = useState(() => {
    const saved = localStorage.getItem("learnSpaceProfile");
    return saved ? JSON.parse(saved).studentId || "" : "";
  });

  useEffect(() => {
    loadActiveUserProfile().then((profile) => {
      if (profile.name) setName(profile.name);
      if (profile.email) setEmail(profile.email);
      if (profile.phone) setPhone(profile.phone);
      if (profile.bio) setBio(profile.bio);
      if (profile.studentId) setStudentId(profile.studentId);
    });
  }, []);

  const allCourses = getStoredCourses();
  const totalCompletedLessons = allCourses.reduce((sum, c) => {
    const raw = localStorage.getItem(c.progressKey);
    const list = raw ? JSON.parse(raw) : [];
    return sum + (Array.isArray(list) ? list.length : 0);
  }, 0);
  const totalCertificates = allCourses.filter(
    (c) => localStorage.getItem(c.quizKey) === "true"
  ).length;

  const saveProfile = async () => {
    await saveActiveUserProfile({
      name,
      email,
      phone,
      bio,
      studentId,
    });
    setEditing(false);
    setSavedMsg("Profile updated successfully!");
    setTimeout(() => setSavedMsg(""), 2500);
  };

  return (
    <div className="profile-page">
      <nav className="profile-nav">
        <a href="/" className="profile-logo">LearnSpace.</a>
        <a href="/dashboard">← Back to Dashboard</a>
      </nav>

      <div className="profile-container">
        <div className="profile-heading">
          <p>MY ACCOUNT</p>
          <h1>Student Profile</h1>
          <span>Manage your personal information and account details.</span>
        </div>

        <div className="profile-layout">
          <div className="profile-card">
            <div className="profile-avatar">👨‍🎓</div>
            <h2>{name}</h2>
            <p>{email || "Not signed in"}</p>
            <span className="profile-badge">
              {studentId ? `Student ID: ${studentId}` : "Student Account"}
            </span>

            <div className="profile-stats">
              <div>
                <h3>{String(allCourses.length).padStart(2, "0")}</h3>
                <span>Courses</span>
              </div>
              <div>
                <h3>{String(totalCompletedLessons).padStart(2, "0")}</h3>
                <span>Lessons</span>
              </div>
              <div>
                <h3>{String(totalCertificates).padStart(2, "0")}</h3>
                <span>Certificates</span>
              </div>
            </div>
          </div>

          <div className="profile-information">
            <div className="profile-info-heading">
              <div>
                <h2>Personal Information</h2>
                <p>Update your personal details here.</p>
              </div>

              <button onClick={() => setEditing(!editing)}>
                {editing ? "Cancel" : "Edit Profile"}
              </button>
            </div>

            {savedMsg && (
              <p style={{ color: "green", marginBottom: "12px", fontWeight: 500 }}>
                {savedMsg}
              </p>
            )}

            <div className="profile-form">
              <label>Full Name</label>
              <input
                value={name}
                disabled={!editing}
                onChange={(e) => setName(e.target.value)}
              />

              <label>Email Address</label>
              <input
                type="email"
                value={email}
                disabled
              />

              <label>Phone Number</label>
              <input
                value={phone}
                disabled={!editing}
                onChange={(e) => setPhone(e.target.value)}
              />

              <label>About Me</label>
              <textarea
                value={bio}
                disabled={!editing}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
              />

              {editing && (
                <button
                  className="profile-save"
                  onClick={saveProfile}
                >
                  Save Changes
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;
