"use client";

import { JitsiMeeting } from "@jitsi/react-sdk";
import type IJitsiMeetExternalApi from "@jitsi/react-sdk/lib/types/IJitsiMeetExternalApi";

import { mapParticipantEvent } from "@/features/live-classes/api/live-classes-api";
import type { JitsiJoinPayload, LiveClassParticipantEvent } from "@/features/live-classes/types/live-class";

type JitsiApiLike = Pick<IJitsiMeetExternalApi, "addEventListener" | "executeCommand" | "stopRecording" | "on">;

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
      enableNoAudioDetection: true,
      enableNoisyMicDetection: true,
      fileRecordingsEnabled: true,
      fileRecordingsServiceEnabled: true,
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
    enableNoAudioDetection: true,
    enableNoisyMicDetection: true,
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

export function JitsiSessionEmbed({
  meeting,
  mode,
  onApiReady,
  onJoined,
  onLeft,
  onMeetingClosed,
  onParticipantJoined,
  onParticipantLeft,
}: {
  meeting: JitsiJoinPayload;
  mode: "teacher" | "student";
  onApiReady?: (api: JitsiApiLike) => void;
  onJoined?: () => void;
  onLeft?: () => void;
  onMeetingClosed?: () => void;
  onParticipantJoined?: (payload: LiveClassParticipantEvent) => void;
  onParticipantLeft?: (payload: LiveClassParticipantEvent) => void;
}) {
  return (
    <div className="h-[720px] min-h-[720px] overflow-hidden rounded-[32px] border border-white/60 bg-white/60">
      <JitsiMeeting
        configOverwrite={mergeConfig(meeting.configOverrides ?? {}, buildConfig(mode, meeting.recordingEnabled))}
        domain={meeting.domain}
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

          const registerListener = (event: string, handler: (payload?: unknown) => void) => {
            if (typeof api.on === "function") {
              api.on(event, handler);
              return;
            }

            api.addEventListener?.(event, handler as () => void);
          };

          registerListener("videoConferenceJoined", () => {
            if (mode === "teacher" && meeting.recordingEnabled) {
              try {
                api.executeCommand("startRecording", { mode: "file", shouldShare: false });
              } catch {
                // Some deployments manage recording automatically when the backend starts the session.
              }
            }

            onJoined?.();
          });

          registerListener("videoConferenceLeft", () => {
            onLeft?.();
          });

          registerListener("readyToClose", () => {
            onMeetingClosed?.();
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
          onMeetingClosed?.();
        }}
        roomName={meeting.roomName}
        userInfo={{
          displayName: meeting.displayName,
          email: meeting.email,
        }}
      />
    </div>
  );
}
