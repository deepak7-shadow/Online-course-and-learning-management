import { useState } from "react";
import { addCustomCourse, CourseItem, getStoredCourses } from "./courseStore";

function CourseCatalogue() {
  const [courses, setCourses] = useState<CourseItem[]>(() => getStoredCourses());
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Programming");
  const [newLevel, setNewLevel] = useState("Beginner");
  const [newDuration, setNewDuration] = useState("8 hours");
  const [newDescription, setNewDescription] = useState("");
  const [newIcon, setNewIcon] = useState("📘");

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
    setShowAddForm(false);
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || course.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="catalogue-page">
      <nav className="catalogue-nav">
        <a href="/" className="catalogue-logo">LearnSpace.</a>
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <a href="/dashboard">Dashboard</a>
          <a href="/">Home</a>
        </div>
      </nav>

      <section className="catalogue-header">
        <p>LEARN SOMETHING NEW</p>
        <h1>Explore Our Courses</h1>
        <span>
          Discover courses and build skills for your future.
        </span>

        <input
          type="text"
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      <section className="catalogue-content">
        <div
          className="category-filters"
          style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", alignItems: "center" }}
        >
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {["All", "Programming", "Data Science", "Design", "Cloud & DevOps"].map((item) => (
              <button
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            style={{
              background: "#7c3aed",
              color: "#fff",
              border: "none",
              padding: "10px 18px",
              borderRadius: "8px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {showAddForm ? "Close Form" : "+ Add New Course"}
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddCourse}
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "24px",
              display: "grid",
              gap: "10px",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            }}
          >
            <input
              type="text"
              placeholder="Course Title"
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
              placeholder="Icon Emoji"
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value)}
              style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
            <input
              type="text"
              placeholder="Course Description"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              required
              style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", gridColumn: "1 / -1" }}
            />
            <button
              type="submit"
              style={{
                background: "#7c3aed",
                color: "#fff",
                border: "none",
                padding: "10px 18px",
                borderRadius: "8px",
                fontWeight: 600,
                cursor: "pointer",
                width: "fit-content",
              }}
            >
              Add Course
            </button>
          </form>
        )}

        <div className="catalogue-grid">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course) => (
              <div className="catalogue-card" key={course.slug}>
                <div className="catalogue-icon">{course.icon}</div>
                <p>{course.category}</p>
                <h2>{course.title}</h2>
                <span>{course.description}</span>

                <div className="catalogue-info">
                  <span>{course.level}</span>
                  <span>{course.duration}</span>
                </div>

                <a href={`/course-details?course=${course.slug}`}>
                  View Course →
                </a>
              </div>
            ))
          ) : (
            <p>No courses found. Try another search.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default CourseCatalogue;
