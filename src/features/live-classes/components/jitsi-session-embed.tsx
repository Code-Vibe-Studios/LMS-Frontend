"use client";

import { JitsiMeeting } from "@jitsi/react-sdk";
import type IJitsiMeetExternalApi from "@jitsi/react-sdk/lib/types/IJitsiMeetExternalApi";
import { useCallback, useRef } from "react";

import { mapParticipantEvent } from "@/features/live-classes/api/live-classes-api";
import { resolveLiveClassJitsiDomain } from "@/features/live-classes/constants";
import type { JitsiJoinPayload, LiveClassParticipantEvent, RecordingStatus } from "@/features/live-classes/types/live-class";

type JitsiApiLike = Pick<IJitsiMeetExternalApi, "addEventListener" | "executeCommand" | "on"> & {
  isModerator?: () => boolean;
};

type RecordingEventPayload = {
  mode?: string;
  on?: boolean;
  status?: string;
  sessionId?: string;
  sessionID?: string;
  id?: string | number;
  errorType?: string;
  error?: unknown;
};

type RecordingCallbackPayload = {
  sessionId?: string | null;
};

declare global {
  interface Window {
    jitsiApi?: JitsiApiLike | null;
  }
}

function buildConfig(mode: "teacher" | "student", recordingEnabled: boolean) {
  if (mode === "teacher") {
    return {
      startWithAudioMuted: false,
      startWithVideoMuted: false,
      prejoinPageEnabled: false,
      disableDeepLinking: true,
      enableClosePage: false,
      enableNoAudioDetection: true,
      enableNoisyMicDetection: true,
      fileRecordingsEnabled: true,
      fileRecordingsServiceEnabled: true,
      liveStreamingEnabled: false,
      localRecording: { disable: true },
      recordings: {
        recordAudioAndVideo: true,
        suggestRecording: false,
        showPrejoinWarning: true,
        showRecordingLink: false,
      },
      buttonsWithNotifyClick: [
        "hangup",
        { key: "recording", preventExecution: false },
      ],
      toolbarButtons: [
        "microphone",
        "camera",
        "desktop",
        "chat",
        "fullscreen",
        "participants-pane",
        "raisehand",
        "settings",
        "tileview",
        "hangup",
        ...(recordingEnabled ? ["recording"] : []),
      ],
    };
  }

  return {
    startWithAudioMuted: true,
    startWithVideoMuted: true,
    prejoinPageEnabled: false,
    disableDeepLinking: true,
    enableClosePage: false,
    enableNoAudioDetection: true,
    enableNoisyMicDetection: true,
    fileRecordingsEnabled: false,
    liveStreamingEnabled: false,
    localRecording: { disable: true },
    toolbarButtons: [
      "microphone",
      "camera",
      "chat",
      "raisehand",
      "tileview",
      "fullscreen",
      "hangup",
    ],
  };
}

function mergeConfig(
  baseConfig: Record<string, unknown>,
  overrideConfig?: Record<string, unknown> | null,
) {
  if (!overrideConfig) {
    return baseConfig;
  }

  const merged: Record<string, unknown> = { ...baseConfig };

  for (const [key, value] of Object.entries(overrideConfig)) {
    const current = merged[key];

    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      current &&
      typeof current === "object" &&
      !Array.isArray(current)
    ) {
      merged[key] = {
        ...(current as Record<string, unknown>),
        ...(value as Record<string, unknown>),
      };
      continue;
    }

    merged[key] = value;
  }

  return merged;
}

function asRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function getRoleFromPayload(payload: unknown) {
  if (typeof payload === "string") {
    return payload;
  }

  const value = asRecord(payload);
  const role = value.role;

  return typeof role === "string" ? role : "";
}

function isModeratorRole(role?: string | null) {
  const normalized = role?.trim().toUpperCase();
  return normalized === "HOST" || normalized === "MODERATOR" || normalized === "OWNER";
}

function isRecordingOn(payload: RecordingEventPayload) {
  if (typeof payload.on === "boolean") {
    return payload.on;
  }

  const status = payload.status?.trim().toLowerCase();
  return status === "on" || status === "recording" || status === "started";
}

function isRecordingFailure(payload: RecordingEventPayload) {
  if (payload.error) {
    return true;
  }

  const status = payload.status?.trim().toLowerCase();
  return status === "failed" || status === "error" || status === "off-with-error";
}

function getRecordingSessionId(payload: unknown) {
  const value = asRecord(payload);
  const candidate = value.sessionId ?? value.sessionID ?? value.id;

  if (typeof candidate === "string" && candidate.trim()) {
    return candidate;
  }

  if (typeof candidate === "number" && Number.isFinite(candidate)) {
    return String(candidate);
  }

  return null;
}

function safeIsModerator(api: JitsiApiLike) {
  try {
    return api.isModerator?.() === true;
  } catch {
    return false;
  }
}

function debugLiveClassJitsi(message: string, details: Record<string, unknown>) {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  console.info(`[LMS live class] ${message}`, details);
}

export function JitsiSessionEmbed({
  meeting,
  mode,
  onApiReady,
  onJoined,
  onLeft,
  onMeetingClosed,
  onParticipantJoined,
  onParticipantLeft,
  autoRecordingEnabled = false,
  recordingStatus = "NOT_STARTED",
  returnTo,
  onAutoRecordingError,
  onRecordingStarted,
  onRecordingStopped,
  onRecordingFailed,
}: {
  meeting: JitsiJoinPayload;
  mode: "teacher" | "student";
  onApiReady?: (api: JitsiApiLike) => void;
  onJoined?: () => void;
  onLeft?: () => void;
  onMeetingClosed?: () => void;
  onParticipantJoined?: (payload: LiveClassParticipantEvent) => void;
  onParticipantLeft?: (payload: LiveClassParticipantEvent) => void;
  autoRecordingEnabled?: boolean;
  recordingStatus?: RecordingStatus;
  returnTo?: string;
  onAutoRecordingError?: (message: string) => void;
  onRecordingStarted?: (payload?: RecordingCallbackPayload) => void;
  onRecordingStopped?: (payload?: RecordingCallbackPayload) => void;
  onRecordingFailed?: (payload?: RecordingCallbackPayload) => void;
}) {
  const roomName = meeting.roomName.trim();
  const recordingStartAttemptedRef = useRef(false);
  const readyToCloseHandledRef = useRef(false);
  const moderatorRef = useRef(meeting.isModerator || meeting.canStart || isModeratorRole(meeting.role));
  const redirectTarget = returnTo ?? meeting.returnUrl ?? "current LMS route";
  const jitsiDomain = resolveLiveClassJitsiDomain(meeting.domain);

  const handleMeetingClosed = useCallback(() => {
    if (readyToCloseHandledRef.current) {
      return;
    }

    readyToCloseHandledRef.current = true;
    debugLiveClassJitsi("onReadyToClose triggered", {
      liveClassId: meeting.sessionId,
      roomName,
      redirectTarget,
    });
    onMeetingClosed?.();
  }, [meeting.sessionId, onMeetingClosed, redirectTarget, roomName]);

  const attemptAutoRecording = useCallback(
    (api: JitsiApiLike, reason: string) => {
      const shouldStartRecording =
        mode === "teacher" &&
        autoRecordingEnabled &&
        meeting.recordingEnabled &&
        !meeting.serverSideRecordingTriggerSupported &&
        recordingStatus === "NOT_STARTED";

      debugLiveClassJitsi("auto-record check", {
        liveClassId: meeting.sessionId,
        roomName,
        autoRecordingEnabled,
        recordingEnabled: meeting.recordingEnabled,
        serverSideRecordingTriggerSupported: meeting.serverSideRecordingTriggerSupported,
        recordingStatus,
        reason,
      });

      if (!shouldStartRecording || recordingStartAttemptedRef.current) {
        return;
      }

      const isModerator = moderatorRef.current || meeting.isModerator || meeting.canStart || safeIsModerator(api);

      debugLiveClassJitsi("participant role/moderator status", {
        liveClassId: meeting.sessionId,
        roomName,
        role: meeting.role,
        isModerator,
      });

      if (!isModerator) {
        onAutoRecordingError?.("Auto recording is waiting for moderator permissions. If it does not start, check the teacher meeting JWT/host role.");
        return;
      }

      recordingStartAttemptedRef.current = true;
      debugLiveClassJitsi("recording start attempted", {
        liveClassId: meeting.sessionId,
        roomName,
        autoRecordingEnabled,
      });

      try {
        api.executeCommand("startRecording", {
          mode: "file",
          shouldShare: false,
        });
      } catch {
        recordingStartAttemptedRef.current = false;
        onAutoRecordingError?.("Auto recording failed to start. Check that the recording service is available and that the teacher is moderator.");
        onRecordingFailed?.();
      }
    },
    [
      autoRecordingEnabled,
      meeting.canStart,
      meeting.isModerator,
      meeting.recordingEnabled,
      meeting.role,
      meeting.sessionId,
      meeting.serverSideRecordingTriggerSupported,
      mode,
      onAutoRecordingError,
      onRecordingFailed,
      recordingStatus,
      roomName,
    ],
  );

  if (!roomName) {
    return (
      <div className="flex h-[720px] min-h-[720px] flex-col items-center justify-center gap-3 rounded-[32px] border border-danger-500/15 bg-danger-50 px-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-danger-500">Classroom unavailable</p>
        <h3 className="text-2xl font-semibold text-ink-900">Backend room name is missing</h3>
        <p className="max-w-xl text-sm leading-6 text-ink-500">
          The LMS did not receive a meeting room name for this class. Refresh the session state or ask an administrator to check the live class setup.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[720px] min-h-[720px] overflow-hidden rounded-[32px] border border-white/60 bg-white/60">
      <JitsiMeeting
        configOverwrite={mergeConfig(meeting.configOverrides ?? {}, buildConfig(mode, meeting.recordingEnabled))}
        domain={jitsiDomain}
        getIFrameRef={(ref) => {
          const node = ref as HTMLDivElement & HTMLIFrameElement;
          node.style.display = "block";
          node.style.width = "100%";
          node.style.height = "100%";
          node.style.minHeight = "720px";
          node.style.border = "0";

          if ("allow" in node) {
            node.allow = "camera; microphone; fullscreen; display-capture";
          }
        }}
        interfaceConfigOverwrite={{
          DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
        }}
        jwt={meeting.jwt ?? undefined}
        onApiReady={(api) => {
          window.jitsiApi = api;
          debugLiveClassJitsi("Jitsi API ready", {
            liveClassId: meeting.sessionId,
            roomName,
            autoRecordingEnabled,
            recordingStatus,
            serverSideRecordingTriggerSupported: meeting.serverSideRecordingTriggerSupported,
            domain: jitsiDomain,
          });

          const registerListener = (event: string, handler: (payload?: unknown) => void) => {
            if (typeof api.on === "function") {
              api.on(event, handler);
              return;
            }

            api.addEventListener?.(event, handler as () => void);
          };

          registerListener("videoConferenceJoined", () => {
            moderatorRef.current = moderatorRef.current || safeIsModerator(api);
            debugLiveClassJitsi("video conference joined", {
              liveClassId: meeting.sessionId,
              roomName,
              role: meeting.role,
              isModerator: moderatorRef.current,
            });
            onJoined?.();
            attemptAutoRecording(api, "videoConferenceJoined");
            window.setTimeout(() => {
              moderatorRef.current = moderatorRef.current || safeIsModerator(api);
              attemptAutoRecording(api, "post-join moderator retry");
            }, 3000);
          });

          registerListener("videoConferenceLeft", () => {
            onLeft?.();
          });

          registerListener("readyToClose", () => {
            handleMeetingClosed();
          });

          registerListener("participantRoleChanged", (payload) => {
            const role = getRoleFromPayload(payload);
            moderatorRef.current = isModeratorRole(role) || safeIsModerator(api);
            debugLiveClassJitsi("participant role/moderator status", {
              liveClassId: meeting.sessionId,
              roomName,
              role,
              isModerator: moderatorRef.current,
            });
            attemptAutoRecording(api, "participantRoleChanged");
          });

          registerListener("localRoleChanged", (payload) => {
            const role = getRoleFromPayload(payload);
            moderatorRef.current = isModeratorRole(role) || safeIsModerator(api);
            debugLiveClassJitsi("participant role/moderator status", {
              liveClassId: meeting.sessionId,
              roomName,
              role,
              isModerator: moderatorRef.current,
            });
            attemptAutoRecording(api, "localRoleChanged");
          });

          registerListener("recordingStatusChanged", (payload) => {
            const recordingPayload = asRecord(payload) as RecordingEventPayload;
            const jitsiSessionId = getRecordingSessionId(recordingPayload);
            debugLiveClassJitsi("recording status event", {
              liveClassId: meeting.sessionId,
              roomName,
              mode: recordingPayload.mode,
              on: recordingPayload.on,
              status: recordingPayload.status,
              jitsiSessionId,
              errorType: recordingPayload.errorType,
              hasError: Boolean(recordingPayload.error),
            });

            if (isRecordingFailure(recordingPayload)) {
              onAutoRecordingError?.("Recording service unavailable. The LMS will keep checking the backend status.");
              onRecordingFailed?.({ sessionId: jitsiSessionId });
              return;
            }

            if (isRecordingOn(recordingPayload)) {
              onRecordingStarted?.({ sessionId: jitsiSessionId });
              return;
            }

            onRecordingStopped?.({ sessionId: jitsiSessionId });
          });

          registerListener("recordingLinkAvailable", (payload) => {
            const jitsiSessionId = getRecordingSessionId(payload);
            debugLiveClassJitsi("recording link available event", {
              liveClassId: meeting.sessionId,
              roomName,
              jitsiSessionId,
              payload: asRecord(payload),
            });
            onRecordingStopped?.({ sessionId: jitsiSessionId });
          });

          registerListener("participantJoined", (payload) => {
            onParticipantJoined?.(mapParticipantEvent(payload));
          });

          registerListener("participantLeft", (payload) => {
            onParticipantLeft?.(mapParticipantEvent(payload));
          });

          api.executeCommand("subject", meeting.subject);
          onApiReady?.(api);
        }}
        onReadyToClose={() => {
          handleMeetingClosed();
        }}
        roomName={roomName}
        userInfo={{
          displayName: meeting.displayName,
          email: meeting.email,
        }}
      />
    </div>
  );
}
