"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { liveClassesApi } from "@/features/live-classes/api/live-classes-api";
import type {
  CreateLiveClassPayload,
  LiveClassListFilters,
  LiveClassScope,
  MeetingScope,
  RecordingListFilters,
  TeacherParticipantEventPayload,
  TeacherRecordingEventPayload,
} from "@/features/live-classes/types/live-class";
import { getApiErrorMessage } from "@/lib/api/axios";
import { showEmailAwareSuccessToast } from "@/lib/api/email-notifications";
import { queryKeys } from "@/lib/api/queryKeys";

function triggerBlobDownload(blob: Blob, fileName: string) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.click();

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 0);
}

function invalidateLiveClassQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.liveClassesRoot, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.liveClassDetails, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.liveClassMeetings, refetchType: "active" });
}

function invalidateRecordingQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.recordingsRoot, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.recordingDetails, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.playbackUrls, refetchType: "active" });
}

export function useLiveClasses(
  scope: LiveClassScope,
  filters: LiveClassListFilters = {},
  options?: { enabled?: boolean; refetchInterval?: number | false },
) {
  return useQuery({
    queryKey: queryKeys.liveClassesList(scope, filters),
    queryFn: () => liveClassesApi.listLiveClasses(scope, filters),
    placeholderData: (previousData) => previousData,
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval,
  });
}

export function useLiveClass(
  scope: LiveClassScope,
  sessionId: string,
  options?: { enabled?: boolean; refetchInterval?: number | false },
) {
  return useQuery({
    queryKey: queryKeys.liveClassDetail(scope, sessionId),
    queryFn: () => liveClassesApi.getLiveClass(scope, sessionId),
    enabled: (options?.enabled ?? true) && Boolean(sessionId),
    refetchInterval: options?.refetchInterval,
  });
}

export function useLiveClassMeeting(
  scope: MeetingScope,
  sessionId: string,
  options?: { enabled?: boolean; refetchInterval?: number | false },
) {
  return useQuery({
    queryKey: queryKeys.liveClassMeeting(scope, sessionId),
    queryFn: () => liveClassesApi.getMeetingPayload(scope, sessionId),
    enabled: (options?.enabled ?? true) && Boolean(sessionId),
    refetchInterval: options?.refetchInterval,
    staleTime: 30_000,
  });
}

export function useCreateLiveClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLiveClassPayload) => liveClassesApi.createLiveClass(payload),
    onSuccess: (liveClass) => {
      showEmailAwareSuccessToast(liveClass, {
        success: "Live class scheduled successfully.",
        emailSuccess: "Live class scheduled successfully. Email notifications have been sent to assigned users.",
        emailFailure: "Live class scheduled successfully, but email notification could not be sent.",
      });
      queryClient.setQueryData(queryKeys.liveClassDetail("institute-admin", liveClass.sessionId), liveClass);
      invalidateLiveClassQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to schedule this live class."));
    },
  });
}

export function useCancelLiveClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => liveClassesApi.cancelLiveClass(sessionId),
    onSuccess: (liveClass) => {
      showEmailAwareSuccessToast(liveClass, {
        success: "Live class cancelled.",
        emailSuccess: "Live class cancelled. Email notifications have been sent to assigned users.",
        emailFailure: "Live class cancelled, but email notification could not be sent.",
      });
      queryClient.setQueryData(queryKeys.liveClassDetail("institute-admin", liveClass.sessionId), liveClass);
      invalidateLiveClassQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to cancel this live class."));
    },
  });
}

export function useStartLiveClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => liveClassesApi.startLiveClass(sessionId),
    onSuccess: (liveClass) => {
      showEmailAwareSuccessToast(liveClass, {
        success: "Session started.",
      });
      queryClient.setQueryData(queryKeys.liveClassDetail("teacher", liveClass.sessionId), liveClass);
      invalidateLiveClassQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to start the session."));
    },
  });
}

export function useEndLiveClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      scope,
      sessionId,
      reason,
    }: {
      scope: Extract<LiveClassScope, "institute-admin" | "teacher">;
      sessionId: string;
      reason?: string;
    }) => liveClassesApi.endLiveClass(scope, sessionId, reason),
    onSuccess: (liveClass) => {
      showEmailAwareSuccessToast(liveClass, {
        success: "Session ended.",
      });
      queryClient.setQueryData(queryKeys.liveClassDetail("teacher", liveClass.sessionId), liveClass);
      queryClient.setQueryData(queryKeys.liveClassDetail("student", liveClass.sessionId), liveClass);
      queryClient.setQueryData(queryKeys.liveClassDetail("institute-admin", liveClass.sessionId), liveClass);
      invalidateLiveClassQueries(queryClient);
      invalidateRecordingQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to end the session."));
    },
  });
}

export function useTeacherParticipantEvent(options?: { silent?: boolean }) {
  return useMutation({
    mutationFn: ({ sessionId, payload }: { sessionId: string; payload: TeacherParticipantEventPayload }) =>
      liveClassesApi.recordTeacherParticipantEvent(sessionId, payload),
    onError: (error) => {
      if (!options?.silent) {
        toast.error(getApiErrorMessage(error, "Unable to capture this participant event."));
      }
    },
  });
}

export function useTeacherRecordingEvent(options?: { silent?: boolean }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, payload }: { sessionId: string; payload: TeacherRecordingEventPayload }) =>
      liveClassesApi.recordTeacherRecordingEvent(sessionId, payload),
    onSuccess: (_, { sessionId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.liveClassDetail("teacher", sessionId), refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: queryKeys.liveClassDetail("student", sessionId), refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: queryKeys.liveClassDetail("institute-admin", sessionId), refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: queryKeys.recordingsRoot, refetchType: "active" });
    },
    onError: (error) => {
      if (!options?.silent) {
        toast.error(getApiErrorMessage(error, "Unable to update recording status."));
      }
    },
  });
}

export function useStudentJoinLiveClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => liveClassesApi.studentJoinLiveClass(sessionId),
    onSuccess: (_, sessionId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.liveClassDetail("student", sessionId) });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to register your join event."));
    },
  });
}

export function useStudentLeaveLiveClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => liveClassesApi.studentLeaveLiveClass(sessionId),
    onSuccess: (_, sessionId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.liveClassDetail("student", sessionId) });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to register your leave event."));
    },
  });
}

export function useDownloadAttendance() {
  return useMutation({
    mutationFn: ({ sessionId }: { sessionId: string }) => liveClassesApi.downloadAttendance(sessionId),
    onSuccess: ({ blob, fileName }) => {
      triggerBlobDownload(blob, fileName);
      toast.success("Attendance download started.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to download attendance."));
    },
  });
}

export function useRecordings(filters: RecordingListFilters = {}, options?: { enabled?: boolean; refetchInterval?: number | false }) {
  return useQuery({
    queryKey: queryKeys.recordingsList(filters),
    queryFn: () => liveClassesApi.listRecordings(filters),
    placeholderData: (previousData) => previousData,
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval,
  });
}

export function useRecording(recordingId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.recordingDetail(recordingId),
    queryFn: () => liveClassesApi.getRecording(recordingId),
    enabled: enabled && Boolean(recordingId),
  });
}

export function usePlaybackUrl(recordingId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.playbackUrl(recordingId),
    queryFn: () => liveClassesApi.getPlaybackUrl(recordingId),
    enabled: enabled && Boolean(recordingId),
    staleTime: 0,
    gcTime: 60_000,
    refetchOnMount: "always",
  });
}
