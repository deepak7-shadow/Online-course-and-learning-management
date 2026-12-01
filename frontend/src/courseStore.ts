import axios from "axios";
import { supabase, API_BASE_URL } from "./supabaseClient";

export interface LearnSpaceUser {
  name: string;
  email: string;
  phone: string;
  bio: string;
  studentId?: string;
  role?: string;
}

export interface CourseItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: string;
  duration: string;
  description: string;
  icon: string;
  progressKey: string;
  quizKey: string;
}

export const DEFAULT_COURSES: CourseItem[] = [
  {
    id: "web-development",
    slug: "web-development",
    title: "Web Development",
    category: "Programming",
    level: "Beginner",
    duration: "12 hours",
    description: "Learn HTML, CSS and JavaScript to build modern websites.",
    icon: "💻",
    progressKey: "webDevelopmentCompletedLessons",
    quizKey: "webDevelopmentQuizPassed",
  },
  {
    id: "python-programming",
    slug: "python-programming",
    title: "Python Programming",
    category: "Programming",
    level: "Beginner",
    duration: "10 hours",
    description: "Learn Python fundamentals and write your first programs.",
    icon: "🐍",
    progressKey: "learnspace_python-programming_completedLessons",
    quizKey: "learnspace_python-programming_quizPassed",
  },
  {
    id: "data-science",
    slug: "data-science",
    title: "Data Science",
    category: "Data Science",
    level: "Intermediate",
    duration: "15 hours",
    description: "Explore data analysis, visualization and machine learning.",
    icon: "📊",
    progressKey: "learnspace_data-science_completedLessons",
    quizKey: "learnspace_data-science_quizPassed",
  },
  {
    id: "ui-ux-design",
    slug: "ui-ux-design",
    title: "UI/UX Design",
    category: "Design",
    level: "Beginner",
    duration: "8 hours",
    description: "Learn to design beautiful and user-friendly interfaces.",
    icon: "🎨",
    progressKey: "learnspace_ui-ux-design_completedLessons",
    quizKey: "learnspace_ui-ux-design_quizPassed",
  },
  {
    id: "java-programming",
    slug: "java-programming",
    title: "Java Programming",
    category: "Programming",
    level: "Intermediate",
    duration: "14 hours",
    description: "Understand Java, object-oriented programming and coding.",
    icon: "☕",
    progressKey: "learnspace_java-programming_completedLessons",
    quizKey: "learnspace_java-programming_quizPassed",
  },
  {
    id: "machine-learning",
    slug: "machine-learning",
    title: "Machine Learning",
    category: "Data Science",
    level: "Advanced",
    duration: "18 hours",
    description: "Discover machine learning concepts and practical applications.",
    icon: "🤖",
    progressKey: "learnspace_machine-learning_completedLessons",
    quizKey: "learnspace_machine-learning_quizPassed",
  },
];

export function getStoredCourses(): CourseItem[] {
  try {
    const saved = localStorage.getItem("learnSpaceCustomCourses");
    const custom: CourseItem[] = saved ? JSON.parse(saved) : [];
    return [...DEFAULT_COURSES, ...custom];
  } catch {
    return DEFAULT_COURSES;
  }
}

export function addCustomCourse(input: {
  title: string;
  category: string;
  level: string;
  duration: string;
  description: string;
  icon?: string;
}): CourseItem {
  const slug = input.title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || `course-${Date.now()}`;

  const newCourse: CourseItem = {
    id: slug,
    slug,
    title: input.title.trim(),
    category: input.category,
    level: input.level,
    duration: input.duration || "6 hours",
    description: input.description.trim(),
    icon: input.icon || "📘",
    progressKey: `learnspace_${slug}_completedLessons`,
    quizKey: `learnspace_${slug}_quizPassed`,
  };

  const saved = localStorage.getItem("learnSpaceCustomCourses");
  const custom: CourseItem[] = saved ? JSON.parse(saved) : [];
  const updated = [...custom, newCourse];
  localStorage.setItem("learnSpaceCustomCourses", JSON.stringify(updated));
  return newCourse;
}

export async function loadActiveUserProfile(): Promise<LearnSpaceUser> {
  const localRaw = localStorage.getItem("learnSpaceProfile");
  const localData: Partial<LearnSpaceUser> = localRaw ? JSON.parse(localRaw) : {};

  let profile: LearnSpaceUser = {
    name: localData.name || "Student",
    email: localData.email || "",
    phone: localData.phone || "+91 9876543210",
    bio: localData.bio || "Passionate learner interested in technology and programming.",
    studentId: localData.studentId || "",
    role: localData.role || "STUDENT",
  };

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const metaName =
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        profile.name;
      profile = {
        ...profile,
        name: localData.email === user.email && localData.name ? localData.name : metaName,
        email: user.email || profile.email,
        studentId: user.user_metadata?.student_id || profile.studentId,
        role: user.user_metadata?.role || profile.role,
      };
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      try {
        const res = await axios.get(`${API_BASE_URL}/users/me`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const backendUser = res.data?.data;
        if (backendUser) {
          profile = {
            ...profile,
            name: backendUser.fullName || profile.name,
            email: backendUser.email || profile.email,
            bio: backendUser.bio || profile.bio,
            role: backendUser.role || profile.role,
          };
        }
      } catch {
        // Backend optional when offline
      }
    }
  } catch {
    // Ignore Supabase fetch error in offline mode
  }

  localStorage.setItem("learnSpaceProfile", JSON.stringify(profile));
  return profile;
}

export async function saveActiveUserProfile(profile: LearnSpaceUser): Promise<void> {
  localStorage.setItem("learnSpaceProfile", JSON.stringify(profile));

  try {
    await supabase.auth.updateUser({
      data: { full_name: profile.name },
    });

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      await axios.put(
        `${API_BASE_URL}/users/me`,
        {
          fullName: profile.name,
          bio: profile.bio,
        },
        {
          headers: { Authorization: `Bearer ${session.access_token}` },
        }
      );
    }
  } catch {
    // Local storage already persisted
  }
}
