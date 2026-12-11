import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'paused'
  | 'permission-denied'
  | 'unavailable'
  | 'disconnected'
  | 'error';

export type CameraFacingMode = 'user' | 'environment';

export interface CameraDeviceInfo {
  deviceId: string;
  label: string;
}

export interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  status: CameraStatus;
  errorMessage: string | null;
  devices: CameraDeviceInfo[];
  selectedDeviceId: string | null;
  facingMode: CameraFacingMode;
  isMirrored: boolean;
  canSwitchFacing: boolean;
  startCamera: (opts?: { deviceId?: string; facingMode?: CameraFacingMode }) => Promise<void>;
  stopCamera: () => void;
  pauseCamera: () => void;
  resumeCamera: () => void;
  selectDevice: (deviceId: string) => Promise<void>;
  toggleFacingMode: () => Promise<void>;
  setMirroredOverride: (mirrored: boolean | null) => void;
}

export function useCamera(): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<CameraDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<CameraFacingMode>('user');
  const [mirroredOverride, setMirroredOverride] = useState<boolean | null>(null);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      streamRef.current = null;
    }
    setStream(null);
  }, []);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices
        .filter((d) => d.kind === 'videoinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${idx + 1}`,
        }));
      setDevices(videoInputs);
    } catch {
      // Device enumeration can fail silently if permissions aren't granted yet
    }
  }, []);

  const startCamera = useCallback(
    async (opts?: { deviceId?: string; facingMode?: CameraFacingMode }) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('unavailable');
        setErrorMessage(
          'Your browser does not support HTML5 camera access (getUserMedia). Try a modern Chrome, Safari, or Edge browser.'
        );
        return;
      }

      const targetFacing = opts?.facingMode ?? facingMode;
      const targetDeviceId = opts?.deviceId;

      stopTracks();
      setStatus('requesting');
      setErrorMessage(null);

      const videoConstraints: MediaTrackConstraints = targetDeviceId
        ? {
            deviceId: { exact: targetDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30, max: 60 },
          }
        : {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30, max: 60 },
          };

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        streamRef.current = mediaStream;
        setStream(mediaStream);

        const activeTrack = mediaStream.getVideoTracks()[0];
        if (activeTrack) {
          const settings = activeTrack.getSettings();
          if (settings.deviceId) {
            setSelectedDeviceId(settings.deviceId);
          }
          if (
            settings.facingMode === 'user' ||
            settings.facingMode === 'environment'
          ) {
            setFacingMode(settings.facingMode);
          } else if (!targetDeviceId) {
            setFacingMode(targetFacing);
          }

          activeTrack.onended = () => {
            setStatus('disconnected');
            setErrorMessage(
              'Camera stream disconnected. Reconnect your camera or select another device.'
            );
          };
        }

        setStatus('active');
        await refreshDevices();
      } catch (err) {
        stopTracks();
        const domErr = err as DOMException | undefined;
        const name = domErr?.name ?? '';

        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setStatus('permission-denied');
          setErrorMessage(
            'Camera permission was denied. Allow camera access in your browser site settings and retry.'
          );
        } else if (
          name === 'NotFoundError' ||
          name === 'DevicesNotFoundError' ||
          name === 'OverconstrainedError'
        ) {
          setStatus('unavailable');
          setErrorMessage(
            'No compatible camera was found on this device. Connect a webcam or check hardware availability.'
          );
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          setStatus('error');
          setErrorMessage(
            'Camera is currently in use by another application. Close other video apps and try again.'
          );
        } else {
          setStatus('error');
          setErrorMessage(
            domErr?.message || 'Unable to initialize camera stream.'
          );
        }
      }
    },
    [facingMode, refreshDevices, stopTracks]
  );

  const stopCamera = useCallback(() => {
    stopTracks();
    setStatus('idle');
    setErrorMessage(null);
  }, [stopTracks]);

  const pauseCamera = useCallback(() => {
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = false;
    });
    if (status === 'active') {
      setStatus('paused');
    }
  }, [status]);

  const resumeCamera = useCallback(() => {
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = true;
    });
    if (videoRef.current && videoRef.current.paused) {
      void videoRef.current.play().catch(() => {});
    }
    if (status === 'paused') {
      setStatus('active');
    }
  }, [status]);

  const selectDevice = useCallback(
    async (deviceId: string) => {
      setSelectedDeviceId(deviceId);
      setMirroredOverride(null);
      await startCamera({ deviceId });
    },
    [startCamera]
  );

  const toggleFacingMode = useCallback(async () => {
    const nextFacing: CameraFacingMode =
      facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    setSelectedDeviceId(null);
    setMirroredOverride(null);
    await startCamera({ facingMode: nextFacing });
  }, [facingMode, startCamera]);

  // Attach active MediaStream whenever the mounted <video> element or stream changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (stream) {
      if (video.srcObject !== stream) {
        video.srcObject = stream;
      }
      if (status === 'active') {
        void video.play().catch(() => {});
      }
    } else {
      video.srcObject = null;
    }
  }, [stream, status]);

  // Listen for camera plug/unplug events
  useEffect(() => {
    const handleDeviceChange = () => {
      void refreshDevices();
    };
    navigator.mediaDevices?.addEventListener?.('devicechange', handleDeviceChange);
    return () => {
      navigator.mediaDevices?.removeEventListener?.(
        'devicechange',
        handleDeviceChange
      );
    };
  }, [refreshDevices]);

  // Clean up hardware tracks on unmount
  useEffect(() => {
    return () => {
      stopTracks();
    };
  }, [stopTracks]);

  const isMirrored =
    mirroredOverride !== null ? mirroredOverride : facingMode === 'user';
  const canSwitchFacing = devices.length > 1 || facingMode === 'environment';

  return {
    videoRef,
    stream,
    status,
    errorMessage,
    devices,
    selectedDeviceId,
    facingMode,
    isMirrored,
    canSwitchFacing,
    startCamera,
    stopCamera,
    pauseCamera,
    resumeCamera,
    selectDevice,
    toggleFacingMode,
    setMirroredOverride,
  };
}
