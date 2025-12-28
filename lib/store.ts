import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Class {
  id: string;
  name: string;
  students: Student[];
}

interface ScheduleItem {
  id: string;
  date: number; // Day of month (1-31)
  title: string;
  time: string;
  status: "completed" | "active" | "future";
}

export interface Resource {
  id: string;
  name: string;
  type: "sheet" | "slide" | "doc";
  lastModified: string;
  link?: string;
  priority?: boolean; // Priority/pinned resources
}

export interface Task {
  id: string;
  title: string;
  status: "pending" | "in-progress" | "completed";
  priority: "high" | "medium" | "low";
  tags: string[];
}

interface UserData {
  classes: Class[];
  resources: Resource[];
  scheduleItems: Record<number, ScheduleItem[]>; // Key is date (1-31)
  tasks: Task[];
  activeClassId: string | null;
}

interface AppState {
  currentUserId: string | null;
  setCurrentUserId: (userId: string | null) => void;
  activeClass: Class | null;
  setActiveClass: (cls: Class | null) => void;
  resources: Resource[];
  addResource: (resource: Resource) => void;
  removeResource: (id: string) => void;
  updateResource: (id: string, updates: Partial<Resource>) => void;
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  removeTask: (id: string) => void;
  classes: Class[];
  addClass: (cls: Class) => void;
  updateClass: (id: string, cls: Partial<Class>) => void;
  removeClass: (id: string) => void;
  addStudentToClass: (classId: string, student: Student) => void;
  updateStudentInClass: (classId: string, studentId: string, student: Partial<Student>) => void;
  removeStudentFromClass: (classId: string, studentId: string) => void;
  scheduleItems: Record<number, ScheduleItem[]>;
  addScheduleItem: (date: number, item: ScheduleItem) => void;
  updateScheduleItem: (date: number, itemId: string, item: Partial<ScheduleItem>) => void;
  removeScheduleItem: (date: number, itemId: string) => void;
  loadUserData: (userId: string) => void;
  saveUserData: () => void;
}

// No default/mock classes - start with empty array

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUserId: null,
      setCurrentUserId: (userId) => {
        set({ currentUserId: userId });
        if (userId) {
          get().loadUserData(userId);
        }
      },
      activeClass: null,
      setActiveClass: (cls) => set({ activeClass: cls }),
      resources: [],
      addResource: (resource) => {
        set((state) => ({ resources: [...state.resources, resource] }));
        get().saveUserData();
      },
      removeResource: (id) => {
        set((state) => ({ resources: state.resources.filter((r) => r.id !== id) }));
        get().saveUserData();
      },
      updateResource: (id, updates) => {
        set((state) => ({
          resources: state.resources.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        }));
        get().saveUserData();
      },
      tasks: [],
      addTask: (task) => {
        set((state) => ({ tasks: [...state.tasks, task] }));
        get().saveUserData();
      },
      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
        get().saveUserData();
      },
      removeTask: (id) => {
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
        get().saveUserData();
      },
      classes: [],
      addClass: (cls) => {
        set((state) => ({ classes: [...state.classes, cls] }));
        get().saveUserData();
      },
      updateClass: (id, updates) => {
        set((state) => ({
          classes: state.classes.map((c) => (c.id === id ? { ...c, ...updates } : c)),
          activeClass: state.activeClass?.id === id ? { ...state.activeClass, ...updates } : state.activeClass,
        }));
        get().saveUserData();
      },
      removeClass: (id) => {
        set((state) => ({
          classes: state.classes.filter((c) => c.id !== id),
          activeClass: state.activeClass?.id === id ? null : state.activeClass,
        }));
        get().saveUserData();
      },
      addStudentToClass: (classId, student) => {
        set((state) => ({
          classes: state.classes.map((c) =>
            c.id === classId ? { ...c, students: [...c.students, student] } : c
          ),
          activeClass: state.activeClass?.id === classId
            ? { ...state.activeClass, students: [...state.activeClass.students, student] }
            : state.activeClass,
        }));
        get().saveUserData();
      },
      updateStudentInClass: (classId, studentId, updates) => {
        set((state) => ({
          classes: state.classes.map((c) =>
            c.id === classId
              ? {
                  ...c,
                  students: c.students.map((s) => (s.id === studentId ? { ...s, ...updates } : s)),
                }
              : c
          ),
          activeClass: state.activeClass?.id === classId
            ? {
                ...state.activeClass,
                students: state.activeClass.students.map((s) =>
                  s.id === studentId ? { ...s, ...updates } : s
                ),
              }
            : state.activeClass,
        }));
        get().saveUserData();
      },
      removeStudentFromClass: (classId, studentId) => {
        set((state) => ({
          classes: state.classes.map((c) =>
            c.id === classId ? { ...c, students: c.students.filter((s) => s.id !== studentId) } : c
          ),
          activeClass: state.activeClass?.id === classId
            ? { ...state.activeClass, students: state.activeClass.students.filter((s) => s.id !== studentId) }
            : state.activeClass,
        }));
        get().saveUserData();
      },
      scheduleItems: {},
      addScheduleItem: (date, item) => {
        set((state) => ({
          scheduleItems: {
            ...state.scheduleItems,
            [date]: [...(state.scheduleItems[date] || []), item],
          },
        }));
        get().saveUserData();
      },
      updateScheduleItem: (date, itemId, updates) => {
        set((state) => ({
          scheduleItems: {
            ...state.scheduleItems,
            [date]: (state.scheduleItems[date] || []).map((item) =>
              item.id === itemId ? { ...item, ...updates } : item
            ),
          },
        }));
        get().saveUserData();
      },
      removeScheduleItem: (date, itemId) => {
        set((state) => ({
          scheduleItems: {
            ...state.scheduleItems,
            [date]: (state.scheduleItems[date] || []).filter((item) => item.id !== itemId),
          },
        }));
        get().saveUserData();
      },
      loadUserData: (userId) => {
        if (typeof window === "undefined") return;
        try {
          const stored = localStorage.getItem(`user_data_${userId}`);
          if (stored) {
          const userData: UserData = JSON.parse(stored);
          set({
            classes: userData.classes || [],
            resources: userData.resources || [],
            scheduleItems: userData.scheduleItems || {},
            tasks: userData.tasks || [],
            activeClass: userData.activeClassId
              ? (userData.classes || []).find((c) => c.id === userData.activeClassId) || null
              : null,
          });
        } else {
          // Initialize with empty arrays
          set({
            classes: [],
            resources: [],
            scheduleItems: {},
            tasks: [],
            activeClass: null,
          });
        }
        } catch (error) {
          console.error("Error loading user data:", error);
        }
      },
      saveUserData: () => {
        const state = get();
        if (!state.currentUserId || typeof window === "undefined") return;
        try {
          const userData: UserData = {
            classes: state.classes,
            resources: state.resources,
            scheduleItems: state.scheduleItems,
            tasks: state.tasks,
            activeClassId: state.activeClass?.id || null,
          };
          localStorage.setItem(`user_data_${state.currentUserId}`, JSON.stringify(userData));
        } catch (error) {
          console.error("Error saving user data:", error);
        }
      },
    }),
    {
      name: "app-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentUserId: state.currentUserId,
        activeClass: state.activeClass,
      }),
    }
  )
);
