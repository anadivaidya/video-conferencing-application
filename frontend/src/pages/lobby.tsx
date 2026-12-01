import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";

export default function Lobby() {
  const [roomId, setRoomId] = useState("");
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((mediaStream) => {
        if (!active) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      })
      .catch(() => {
        setCamEnabled(false);
      });
    return () => {
      active = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const toggleMic = () => {
    const next = !micEnabled;
    stream?.getAudioTracks().forEach((t) => (t.enabled = next));
    setMicEnabled(next);
  }

  const toggleCam = () => {
    const next = !camEnabled;
    stream?.getVideoTracks().forEach((t) => (t.enabled = next));
    setCamEnabled(next);
  };

  const joinRoom = (targetId: string) => {
    const cleaned = targetId.trim();
    if (!cleaned) return ;
    stream?.getTracks().forEach((t) => t.stop());
    navigate(`/room/${encodeURIComponent(cleaned)}`, {
        state: {micEnabled, camEnabled},
    });
  };

  const createRoom = () => {
    const code = Math.random().toString(36).slice(2, 8);
    joinRoom(code);
  }

  return(
    <div className="min-h-screen bg-[#F7F9F7] p-6 flex flex-col items-center justify-center gap-6">
      <div className="w-full max-w-2xl bg-white border border-[#D5DACF] rounded-2xl p-5 space-y-4">
        <div className="aspect-video bg-[#141A16] rounded-xl overflow-hidden relative">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={toggleMic}
              className="px-4 py-2 rounded-xl border border-[#D5DACF] text-sm font-medium cursor-pointer"
            >
              {micEnabled ? "Mic (On)" : "Mic (Muted)"}
            </button>
            <button
              type="button"
              onClick={toggleCam}
              className="px-4 py-2 rounded-xl border border-[#D5DACF] text-sm font-medium cursor-pointer"
            >
              {camEnabled ? "Camera (On)" : "Camera (Off)"}
            </button>
          </div>

          <div className="flex flex-1 min-w-[240px] gap-2">
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Enter room code"
              className="flex-1 border border-[#D5DACF] rounded-xl px-3.5 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => joinRoom(roomId)}
              className="px-4 py-2 rounded-xl bg-[#295D46] text-white text-sm font-medium cursor-pointer"
            >
              Join
            </button>
            <button
              type="button"
              onClick={createRoom}
              className="px-4 py-2 rounded-xl bg-[#222722] text-white text-sm font-medium cursor-pointer"
            >
              New Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
