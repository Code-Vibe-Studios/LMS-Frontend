import assert from "node:assert/strict";
import test from "node:test";

import { liveClassesApiMappers } from "./live-classes-mappers.ts";

test("mapLiveClassDetail aligns phase 4 live class detail responses", () => {
  const liveClass = liveClassesApiMappers.mapLiveClassDetail({
    id: 101,
    courseId: 7,
    courseTitle: "Physics",
    batchId: 45,
    batchName: "Batch A",
    hostTeacherId: 12,
    hostTeacherName: "Anita Rao",
    title: "Physics Live Revision",
    description: "Motion and vectors revision class",
    provider: "JITSI",
    status: "LIVE",
    recordingStatus: "RECORDING",
    scheduledStartAt: "2026-04-08T10:00:00Z",
    scheduledEndAt: "2026-04-08T11:00:00Z",
    actualStartAt: "2026-04-08T10:00:30Z",
    autoRecordEnabled: true,
    attendanceRequired: true,
    instituteId: 12,
    createdByAdminId: 3,
    createdByAdminName: "Priya Singh",
    jitsiDomain: "meet.lms.codevibestudios.com",
    roomName: "liveclass-101",
    recordingProcessingStartedAt: "2026-04-08T11:00:00Z",
    recordingEstimatedAvailableAt: "2026-04-08T11:06:30Z",
    recordingAvailabilityEtaSeconds: 390,
    recordingProgressPercent: 35,
    recordingStatusMessage: "Jibri upload complete. Transcoding in progress.",
    recordingFailureReason: null,
    createdAt: "2026-04-07T08:00:00Z",
    updatedAt: "2026-04-07T08:10:00Z",
  });

  assert.equal(liveClass.sessionId, "101");
  assert.equal(liveClass.provider, "JITSI");
  assert.equal(liveClass.courseTitle, "Physics");
  assert.equal(liveClass.batch.id, 45);
  assert.equal(liveClass.teacher.id, 12);
  assert.equal(liveClass.autoRecordEnabled, true);
  assert.equal(liveClass.attendanceRequired, true);
  assert.equal(liveClass.jitsiDomain, "meet.lms.codevibestudios.com");
  assert.equal(liveClass.roomName, "liveclass-101");
  assert.equal(liveClass.recordingAvailabilityEtaSeconds, 390);
  assert.equal(liveClass.recordingProgressPercent, 35);
  assert.equal(liveClass.recordingStatusMessage, "Jibri upload complete. Transcoding in progress.");
});

test("mapMeetingPayload keeps numeric ids and backend config overrides", () => {
  const meeting = liveClassesApiMappers.mapMeetingPayload({
    success: true,
    message: "Meeting payload generated successfully",
    data: {
      sessionId: 101,
      domain: "meet.lms.codevibestudios.com",
      roomName: "liveclass-101",
      jwt: "jwt-token",
      displayName: "Anita Rao",
      email: "anita@school.com",
      role: "TEACHER",
      subject: "Physics - Batch A",
      canStart: true,
      canJoin: true,
      recordingEnabled: true,
      autoRecordingEnabled: true,
      recordingStatus: "NOT_STARTED",
      isModerator: true,
      serverSideRecordingTriggerSupported: false,
      returnUrl: "https://lms.codevibestudios.com/teacher/live-classes/101",
      configOverrides: {
        returnUrl: "https://lms.codevibestudios.com/teacher/live-classes/101",
        closeUrl: "https://lms.codevibestudios.com/teacher/live-classes/101",
        fileRecordingsEnabled: true,
        recordings: {
          showRecordingLink: false,
        },
      },
    },
  });

  assert.equal(meeting.sessionId, "101");
  assert.equal(meeting.domain, "meet.lms.codevibestudios.com");
  assert.equal(meeting.roomName, "liveclass-101");
  assert.equal(meeting.recordingEnabled, true);
  assert.equal(meeting.autoRecordingEnabled, true);
  assert.equal(meeting.recordingStatus, "NOT_STARTED");
  assert.equal(meeting.isModerator, true);
  assert.equal(meeting.serverSideRecordingTriggerSupported, false);
  assert.equal(meeting.returnUrl, "https://lms.codevibestudios.com/teacher/live-classes/101");
  assert.deepEqual(meeting.configOverrides, {
    returnUrl: "https://lms.codevibestudios.com/teacher/live-classes/101",
    closeUrl: "https://lms.codevibestudios.com/teacher/live-classes/101",
    fileRecordingsEnabled: true,
    recordings: {
      showRecordingLink: false,
    },
  });
});

test("mapMeetingPayload defaults to self-hosted Jitsi without inventing a room name", () => {
  const meeting = liveClassesApiMappers.mapMeetingPayload({
    data: {
      sessionId: 102,
      roomName: "liveclass-102",
      displayName: "Anita Rao",
      role: "TEACHER",
      canStart: true,
      canJoin: true,
      recordingEnabled: true,
    },
  });

  assert.equal(meeting.domain, "meet.lms.codevibestudios.com");
  assert.equal(meeting.roomName, "liveclass-102");
  assert.equal(meeting.isModerator, true);
});

test("mapLiveClassDetail keeps backend recording lifecycle statuses", () => {
  const statuses = ["NOT_STARTED", "RECORDING", "PROCESSING", "AVAILABLE", "FAILED"] as const;

  for (const status of statuses) {
    const liveClass = liveClassesApiMappers.mapLiveClassDetail({
      id: 101,
      courseId: 7,
      batchId: 45,
      hostTeacherId: 12,
      title: "Physics Live Revision",
      status: "COMPLETED",
      recordingStatus: status,
      scheduledStartAt: "2026-04-08T10:00:00Z",
      scheduledEndAt: "2026-04-08T11:00:00Z",
      roomName: "liveclass-101",
    });

    assert.equal(liveClass.recordingStatus, status);
  }
});

test("mapRecording and mapPlaybackUrl align phase 4 student recording responses", () => {
  const recording = liveClassesApiMappers.mapRecording({
    id: 9001,
    sessionId: 101,
    sessionTitle: "Physics Live Revision",
    courseId: 7,
    courseTitle: "Physics",
    batchId: 45,
    batchName: "Batch A",
    originalFileName: "physics-revision.mp4",
    mimeType: "video/mp4",
    sizeBytes: 734003200,
    durationSeconds: 3540,
    processingStatus: "AVAILABLE",
    visibleToStudents: true,
    createdAt: "2026-04-08T11:10:00Z",
  });
  const playback = liveClassesApiMappers.mapPlaybackUrl(
    {
      success: true,
      message: "Playback URL generated successfully",
      data: {
        url: "https://storage.example.com/private/object?signature=abc",
        expiresInSeconds: 600,
        expiresAt: "2026-04-08T12:15:00Z",
        canDownload: false,
      },
    },
    "9001",
  );

  assert.equal(recording.recordingId, "9001");
  assert.equal(recording.playbackReady, true);
  assert.equal(recording.status, "AVAILABLE");
  assert.equal(recording.processingStatus, "AVAILABLE");
  assert.equal(playback.recordingId, "9001");
  assert.equal(playback.playbackUrl, "https://storage.example.com/private/object?signature=abc");
  assert.equal(playback.expiresInSeconds, 600);
  assert.equal(playback.canDownload, false);
});
