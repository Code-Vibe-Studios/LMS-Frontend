"use client";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { normalizeArrayPayload, normalizeEntity } from "@/lib/api/helpers";
import type { LoginPayload, LoginResponse } from "@/types/auth";
import type {
  AdminDashboardSummary,
  Batch,
  Course,
  SelectionOption,
  Student,
  StudentDashboardSummary,
  Teacher,
  TeacherDashboardSummary,
} from "@/types/entities";
import type { BatchFormValues, CourseFormValues, StudentFormValues, TeacherFormValues } from "@/types/forms";

function getFullName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`.trim();
}

function mapTeacher(payload: {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: Teacher["status"];
}): Teacher {
  return {
    ...payload,
    fullName: getFullName(payload.firstName, payload.lastName),
  };
}

function mapStudent(payload: {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: Student["status"];
}): Student {
  return {
    ...payload,
    fullName: getFullName(payload.firstName, payload.lastName),
  };
}

function mapCourse(payload: {
  id: number;
  title: string;
  description: string;
  category: string;
  thumbnailUrl?: string | null;
  status: Course["status"];
  createdAt?: string;
  updatedAt?: string;
}): Course {
  return {
    ...payload,
  };
}

function mapBatch(payload: {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: Batch["status"];
  course: Batch["course"];
  assignedTeachersCount: number;
  assignedStudentsCount: number;
  createdAt?: string;
  updatedAt?: string;
}): Batch {
  return {
    ...payload,
  };
}

function sortByNewest<T extends { updatedAt?: string; createdAt?: string }>(items: T[]) {
  return [...items].sort((left, right) => {
    const leftTime = new Date(left.updatedAt ?? left.createdAt ?? 0).getTime();
    const rightTime = new Date(right.updatedAt ?? right.createdAt ?? 0).getTime();
    return rightTime - leftTime;
  });
}

export const authService = {
  async login(payload: LoginPayload) {
    const response = await apiClient.post(API_ENDPOINTS.auth.login, payload);
    const data = normalizeEntity<Record<string, unknown>>(response.data);
    const rawUser = ((data.user as Record<string, unknown> | undefined) ?? data) as Record<string, unknown>;
    const rawInstitute = rawUser.institute as Record<string, unknown> | undefined;

    return {
      accessToken: String(data.accessToken ?? data.token ?? data.jwtToken ?? ""),
      user: {
        id: Number(rawUser.id),
        fullName: getFullName(String(rawUser.firstName ?? ""), String(rawUser.lastName ?? "")),
        email: String(rawUser.email ?? payload.email),
        role: String(rawUser.role ?? "") as LoginResponse["user"]["role"],
        instituteName: rawInstitute ? String(rawInstitute.name ?? "") : null,
      },
    } satisfies LoginResponse;
  },
};

export const teachersService = {
  async list() {
    const response = await apiClient.get(API_ENDPOINTS.teachers.root);
    return normalizeArrayPayload<Parameters<typeof mapTeacher>[0]>(response.data).map(mapTeacher);
  },
  async create(payload: TeacherFormValues) {
    const response = await apiClient.post(API_ENDPOINTS.teachers.root, payload);
    return mapTeacher(normalizeEntity<Parameters<typeof mapTeacher>[0]>(response.data));
  },
  async updateStatus(id: number, active: boolean) {
    const response = await apiClient.patch(API_ENDPOINTS.teachers.status(id), {
      status: active ? "ACTIVE" : "INACTIVE",
    });

    return mapTeacher(normalizeEntity<Parameters<typeof mapTeacher>[0]>(response.data));
  },
  async listOptions() {
    const items = await teachersService.list();
    return items.map<SelectionOption>((teacher) => ({
      value: String(teacher.id),
      label: teacher.fullName,
      description: teacher.email,
    }));
  },
};

export const studentsService = {
  async list() {
    const response = await apiClient.get(API_ENDPOINTS.students.root);
    return normalizeArrayPayload<Parameters<typeof mapStudent>[0]>(response.data).map(mapStudent);
  },
  async create(payload: StudentFormValues) {
    const response = await apiClient.post(API_ENDPOINTS.students.root, payload);
    return mapStudent(normalizeEntity<Parameters<typeof mapStudent>[0]>(response.data));
  },
  async listOptions() {
    const items = await studentsService.list();
    return items.map<SelectionOption>((student) => ({
      value: String(student.id),
      label: student.fullName,
      description: student.email,
    }));
  },
};

export const coursesService = {
  async list() {
    const response = await apiClient.get(API_ENDPOINTS.courses.root);
    return normalizeArrayPayload<Parameters<typeof mapCourse>[0]>(response.data).map(mapCourse);
  },
  async create(payload: CourseFormValues) {
    const response = await apiClient.post(API_ENDPOINTS.courses.root, payload);
    return mapCourse(normalizeEntity<Parameters<typeof mapCourse>[0]>(response.data));
  },
  async update(id: number, payload: Partial<CourseFormValues>) {
    const response = await apiClient.patch(API_ENDPOINTS.courses.detail(id), payload);
    return mapCourse(normalizeEntity<Parameters<typeof mapCourse>[0]>(response.data));
  },
  async togglePublish(id: number, published: boolean) {
    return coursesService.update(id, {
      status: published ? "PUBLISHED" : "DRAFT",
    });
  },
  async listOptions() {
    const items = await coursesService.list();
    return items.map<SelectionOption>((course) => ({
      value: String(course.id),
      label: course.title,
      description: course.category,
    }));
  },
};

export const batchesService = {
  async list() {
    const response = await apiClient.get(API_ENDPOINTS.batches.root);
    return normalizeArrayPayload<Parameters<typeof mapBatch>[0]>(response.data).map(mapBatch);
  },
  async create(payload: BatchFormValues) {
    const createdResponse = await apiClient.post(API_ENDPOINTS.batches.root, {
      courseId: Number(payload.courseId),
      name: payload.name,
      startDate: payload.startDate,
      endDate: payload.endDate,
      status: payload.status,
    });

    let batch = mapBatch(normalizeEntity<Parameters<typeof mapBatch>[0]>(createdResponse.data));

    if (payload.teacherIds.length > 0) {
      const teacherResponse = await apiClient.post(API_ENDPOINTS.batches.assignTeachers(batch.id), {
        teacherIds: payload.teacherIds.map(Number),
      });
      batch = mapBatch(normalizeEntity<Parameters<typeof mapBatch>[0]>(teacherResponse.data));
    }

    if (payload.studentIds.length > 0) {
      const studentResponse = await apiClient.post(API_ENDPOINTS.batches.assignStudents(batch.id), {
        studentIds: payload.studentIds.map(Number),
      });
      batch = mapBatch(normalizeEntity<Parameters<typeof mapBatch>[0]>(studentResponse.data));
    }

    return batch;
  },
};

export const dashboardService = {
  async getAdminSummary() {
    const [teachers, students, courses, batches] = await Promise.all([
      teachersService.list(),
      studentsService.list(),
      coursesService.list(),
      batchesService.list(),
    ]);

    return {
      metrics: [
        { label: "Teachers", value: teachers.length, trend: "Faculty base" },
        { label: "Students", value: students.length, trend: "Learner base" },
        { label: "Courses", value: courses.length, trend: "Catalog size" },
        {
          label: "Active batches",
          value: batches.filter((batch) => batch.status === "ACTIVE").length,
          trend: "Live cohorts",
        },
      ],
      recentBatches: sortByNewest(batches).slice(0, 5),
      recentCourses: sortByNewest(courses).slice(0, 5),
    } satisfies AdminDashboardSummary;
  },
  async getTeacherSummary() {
    const response = await apiClient.get(API_ENDPOINTS.dashboard.teacherBatches);
    const assignedBatches = normalizeArrayPayload<Parameters<typeof mapBatch>[0]>(response.data).map(mapBatch);

    return {
      metrics: [
        { label: "Assigned batches", value: assignedBatches.length, trend: "Teaching load" },
        {
          label: "Assigned students",
          value: assignedBatches.reduce((sum, batch) => sum + batch.assignedStudentsCount, 0),
          trend: "Across cohorts",
        },
      ],
      assignedBatches,
    } satisfies TeacherDashboardSummary;
  },
  async getStudentSummary() {
    const response = await apiClient.get(API_ENDPOINTS.dashboard.studentBatches);
    const assignedBatches = normalizeArrayPayload<Parameters<typeof mapBatch>[0]>(response.data).map(mapBatch);
    const courses = Array.from(
      new Map(
        assignedBatches.map((batch) => [
          batch.course.id,
          {
            id: batch.course.id,
            title: batch.course.title,
            description: "",
            category: batch.course.category,
            status: batch.course.status,
          } satisfies Course,
        ]),
      ).values(),
    );

    return {
      metrics: [
        { label: "Assigned courses", value: courses.length, trend: "Learning path" },
        { label: "Assigned batches", value: assignedBatches.length, trend: "Current cohorts" },
      ],
      assignedBatches,
      assignedCourses: courses,
    } satisfies StudentDashboardSummary;
  },
};
