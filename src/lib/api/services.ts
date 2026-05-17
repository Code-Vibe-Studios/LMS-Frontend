"use client";

import { apiClient, type ApiRequestConfig } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { getEmailNotificationStatus, withEmailNotificationStatus } from "@/lib/api/email-notifications";
import { normalizeArrayPayload, normalizeEntity } from "@/lib/api/helpers";
import type { LoginPayload, LoginResponse, UserRole } from "@/types/auth";
import type { ApiResponse } from "@/types/api";
import type {
  AdminDashboardSummary,
  Batch,
  BatchMembershipMutationData,
  BatchMembershipMutationResponse,
  BatchStudent,
  BatchTeacher,
  Course,
  SelectionOption,
  Student,
  StudentDashboardSummary,
  SuperAdminDashboardSummary,
  Teacher,
  TeacherDashboardSummary,
} from "@/types/entities";
import type {
  AddStudentsFormValues,
  AddTeachersFormValues,
  BatchFormValues,
  CourseFormValues,
  StudentFormValues,
  TeacherFormValues,
} from "@/types/forms";

function getFullName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`.trim();
}

function parseUserRole(value: unknown, fallback: UserRole = "STUDENT"): UserRole {
  const normalized = typeof value === "string" ? value.trim().toUpperCase() : "";

  if (
    normalized === "SUPER_ADMIN" ||
    normalized === "INSTITUTE_ADMIN" ||
    normalized === "MANAGER" ||
    normalized === "TEACHER" ||
    normalized === "STUDENT"
  ) {
    return normalized;
  }

  return fallback;
}

function mapAuthUser(rawUser: Record<string, unknown>, fallbackEmail?: string) {
  const rawInstitute = rawUser.institute as Record<string, unknown> | undefined;
  const firstName = String(rawUser.firstName ?? "").trim();
  const lastName = String(rawUser.lastName ?? "").trim();

  return {
    id: Number(rawUser.id),
    firstName,
    lastName,
    fullName: getFullName(firstName, lastName),
    email: String(rawUser.email ?? fallbackEmail ?? ""),
    phone: rawUser.phone == null ? null : String(rawUser.phone),
    role: parseUserRole(rawUser.role),
    status: String(rawUser.status ?? "ACTIVE") as LoginResponse["user"]["status"],
    instituteName: rawInstitute ? String(rawInstitute.name ?? "") : null,
  } satisfies LoginResponse["user"];
}

function mapTeacher(payload: {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role?: string;
  status: Teacher["status"];
}): Teacher {
  return {
    ...payload,
    role: parseUserRole(payload.role, "TEACHER"),
    fullName: getFullName(payload.firstName, payload.lastName),
  };
}

function toInstituteStaffPayload(payload: TeacherFormValues) {
  return {
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    phone: payload.phone,
    password: payload.password,
    status: payload.status,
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

function mapBatchTeacher(payload: {
  id: number;
  teacherId: number;
  fullName: string;
  email: string;
  status: BatchTeacher["status"];
}): BatchTeacher {
  return {
    ...payload,
  };
}

function mapBatchStudent(payload: {
  id: number;
  studentId: number;
  fullName: string;
  email: string;
  status: BatchStudent["status"];
}): BatchStudent {
  return {
    ...payload,
  };
}

function mapBatchMembershipMutationResponse(payload: unknown, fallbackMessage: string): BatchMembershipMutationResponse {
  const envelope = (payload && typeof payload === "object" ? payload : {}) as Partial<ApiResponse<unknown>>;
  const data = normalizeEntity<Partial<BatchMembershipMutationData>>(payload);
  const message = data.message ?? envelope.message ?? fallbackMessage;
  const emailNotification = getEmailNotificationStatus(payload);

  return {
    success: envelope.success ?? true,
    message,
    ...(emailNotification ? { emailNotification } : {}),
    data: {
      batchId: Number(data.batchId ?? 0),
      addedCount: Number(data.addedCount ?? 0),
      skippedCount: Number(data.skippedCount ?? 0),
      removedCount: Number(data.removedCount ?? 0),
      addedIds: Array.isArray(data.addedIds) ? data.addedIds.map(Number) : [],
      skippedIds: Array.isArray(data.skippedIds) ? data.skippedIds.map(Number) : [],
      removedIds: Array.isArray(data.removedIds) ? data.removedIds.map(Number) : [],
      message,
    },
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

    return {
      accessToken: String(data.accessToken ?? data.token ?? data.jwtToken ?? ""),
      tokenType: "Bearer",
      user: mapAuthUser(rawUser, payload.email),
    } satisfies LoginResponse;
  },
  async getCurrentUser(config?: ApiRequestConfig) {
    const response = await apiClient.get(API_ENDPOINTS.auth.me, config);
    const data = normalizeEntity<Record<string, unknown>>(response.data);
    return mapAuthUser(data);
  },
};

export const teachersService = {
  async list() {
    const response = await apiClient.get(API_ENDPOINTS.teachers.root);
    return normalizeArrayPayload<Parameters<typeof mapTeacher>[0]>(response.data).map(mapTeacher);
  },
  async create(payload: TeacherFormValues) {
    const requestPayload = toInstituteStaffPayload(payload);
    const response =
      payload.role === "MANAGER"
        ? await apiClient.post(API_ENDPOINTS.managers.root, requestPayload)
        : await apiClient.post(API_ENDPOINTS.teachers.root, requestPayload);

    return withEmailNotificationStatus(
      mapTeacher(normalizeEntity<Parameters<typeof mapTeacher>[0]>(response.data)),
      response.data,
    );
  },
  async updateStatus(id: number, active: boolean) {
    const response = await apiClient.patch(API_ENDPOINTS.teachers.status(id), {
      status: active ? "ACTIVE" : "INACTIVE",
    });

    return withEmailNotificationStatus(
      mapTeacher(normalizeEntity<Parameters<typeof mapTeacher>[0]>(response.data)),
      response.data,
    );
  },
  async listOptions() {
    const items = await teachersService.list();
    return items
      .filter((teacher) => teacher.role === "TEACHER")
      .map<SelectionOption>((teacher) => ({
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
    return withEmailNotificationStatus(
      mapStudent(normalizeEntity<Parameters<typeof mapStudent>[0]>(response.data)),
      response.data,
    );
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
  async detail(id: number) {
    const batches = await batchesService.list();
    const batch = batches.find((item) => item.id === id);

    if (!batch) {
      throw new Error("Batch not found.");
    }

    return batch;
  },
  async create(payload: BatchFormValues) {
    const response = await apiClient.post(API_ENDPOINTS.batches.root, {
      courseId: Number(payload.courseId),
      name: payload.name,
      startDate: payload.startDate,
      endDate: payload.endDate,
      status: payload.status,
    });

    return mapBatch(normalizeEntity<Parameters<typeof mapBatch>[0]>(response.data));
  },
  async listTeachers(batchId: number) {
    const response = await apiClient.get(API_ENDPOINTS.batches.teachers(batchId));
    return normalizeArrayPayload<Parameters<typeof mapBatchTeacher>[0]>(response.data).map(mapBatchTeacher);
  },
  async addTeachers(batchId: number, payload: AddTeachersFormValues) {
    const response = await apiClient.post(API_ENDPOINTS.batches.teachers(batchId), payload);
    return mapBatchMembershipMutationResponse(response.data, "Teachers added successfully.");
  },
  async removeTeacher(batchId: number, teacherId: number) {
    const response = await apiClient.delete(API_ENDPOINTS.batches.teacher(batchId, teacherId));
    return mapBatchMembershipMutationResponse(response.data, "Teacher removed successfully.");
  },
  async listStudents(batchId: number) {
    const response = await apiClient.get(API_ENDPOINTS.batches.students(batchId));
    return normalizeArrayPayload<Parameters<typeof mapBatchStudent>[0]>(response.data).map(mapBatchStudent);
  },
  async addStudents(batchId: number, payload: AddStudentsFormValues) {
    const response = await apiClient.post(API_ENDPOINTS.batches.students(batchId), payload);
    return mapBatchMembershipMutationResponse(response.data, "Students added successfully.");
  },
  async removeStudent(batchId: number, studentId: number) {
    const response = await apiClient.delete(API_ENDPOINTS.batches.student(batchId, studentId));
    return mapBatchMembershipMutationResponse(response.data, "Student removed successfully.");
  },
};

export const dashboardService = {
  async getSuperAdminSummary() {
    const response = await apiClient.get(API_ENDPOINTS.superAdmin.dashboard);
    const data = normalizeEntity<Record<string, unknown>>(response.data);

    return {
      metrics: [
        { label: "Institutes", value: Number(data.totalInstitutes ?? 0), trend: "Platform tenants" },
        { label: "Active institutes", value: Number(data.activeInstitutes ?? 0), trend: "Currently operating" },
        { label: "Inactive institutes", value: Number(data.inactiveInstitutes ?? 0), trend: "Needs attention" },
        { label: "Institute admins", value: Number(data.totalInstituteAdmins ?? 0), trend: "Admin coverage" },
      ],
    } satisfies SuperAdminDashboardSummary;
  },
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
