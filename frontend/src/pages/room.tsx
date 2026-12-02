import { useRef, useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { useRoomMedia, type RemoteTrackItem } from "../hooks/useRoomMedia";
import {useAuth} from "../contexts/AuthContext";

function MediaTrackPlayer({
    track,
    kind,
    muted = false,
    className = ""
}: {
    track: MediaStreamTrack | null;
    kind: "audio" | "video";
    muted?: boolean;
    className?:string
}) {
    const MediaRef = useRef<HTMLVideoElement | HTMLAudioElement | null> (null);

    useEffect(() => {
        const el = MediaRef.current;
        if(!el) return;

        if(track){
            el.srcObject = new MediaStream([track]);
            void el.play().catch(() => {
                // Autoplay browser policy.
            });
        }else{
            el.srcObject = null;
        };
    }, [track]);
    if(kind === "audio"){
        return <audio ref={MediaRef as React.RefObject<HTMLAudioElement>} autoPlay playsInline/>
    }
    return (
        <video
         ref={MediaRef as React.RefObject<HTMLVideoElement>}
         autoPlay
         playsInline
         muted={muted}
         className={className}   
        />
    )
}

interface GroupedPeerMedia{
    peerId: string;
    peerName: string;
    videoTrack: MediaStreamTrack | null;
    audioTrack: MediaStreamTrack | null;
}  

function RemotePeerTile({peer}: {peer: GroupedPeerMedia}){
    const label = peer.peerName.trim() || `Peer ${peer.peerId.slice(0,6)}`;
    const initials = label.slice(0,2).toUpperCase();
    return(
        <div className="bg-[#1B221E] rounded-xl overflow-hidden relative aspect-video border border-white/10 flex items-center justify-center">
      {peer.videoTrack ? (
        <MediaTrackPlayer
          track={peer.videoTrack}
          kind="video"
          muted
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-sm font-semibold">
          {initials}
        </div>
      )}

      <MediaTrackPlayer track={peer.audioTrack} kind="audio" />

      <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/60 text-white text-xs">
        {label}
      </span>
    </div>
    )
}

export default function Room() {
    const {roomId = "demo-room"} = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const {userData} = useAuth();

    const state = (location.state as {micEnabled?: boolean; camEnabled?: boolean} | null) ?? {};
    const [micOn, setMicOn] = useState(state.micEnabled ?? true);
    const [camOn, setCamOn] = useState(state.camEnabled ?? true);
    const [chatOpen, setChatOpen] = useState(true);
    const [draft, setDraft] = useState("");
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);

    const localVideoRef = useRef<HTMLVideoElement | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);

    const displayName = userData?.username || "Guest";

    async function getLocalStream(): Promise<MediaStream | null> {
      const attempts: MediaStreamConstraints[] = [
        { video: true, audio: true},
      {video: false, audio: true},
    {video: true, audio: false},];
    for(const constraints of attempts){
      try{
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch(err){
        console.error("getUserMedia failed for", constraints, err)
      }
    }
      return null
    }

    const {connected, peerIds,peerNames, messages, remoteTracks, sendMessage} = useRoomMedia({
        roomId,
        username: displayName,
        localStream,
    });

    useEffect(() => {
  let active = true;
  getLocalStream().then((stream) => {
    if (!stream) {
      setCamOn(false);
      setMicOn(false);
      return;
    }
    if (!active) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    if (stream.getVideoTracks().length === 0) setCamOn(false);
    if (stream.getAudioTracks().length === 0) setMicOn(false);
    stream.getAudioTracks().forEach((t) => (t.enabled = micOn));
    stream.getVideoTracks().forEach((t) => (t.enabled = camOn));
    localStreamRef.current = stream;
    setLocalStream(stream);
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
  });
  return () => {
    active = false;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setLocalStream(null);
  };
}, []);

    const groupedPeers = useMemo<GroupedPeerMedia[]>(() => {
        const map = new Map<string, GroupedPeerMedia>();
        for(const id of peerIds){
            map.set(id, {peerId: id, peerName: peerNames[id] ?? `Peer ${id.slice(0,6)}`,videoTrack: null, audioTrack: null});
        }
        for(const item of remoteTracks as RemoteTrackItem[]){
            const existing = map.get(item.peerId) ?? {
                peerId: item.peerId,
                peerName: peerNames[item.peerId] ?? `Peer ${item.peerId.slice(0,6)}`,
                videoTrack: null,
                audioTrack: null,
            };
            existing.peerName = peerNames[item.peerId] ?? existing.peerName;

            if(item.kind === "video"){
                existing.videoTrack = item.track;
            } else if (item.kind === "audio"){
                existing.audioTrack = item.track;
            }
            map.set(item.peerId, existing);
        }
        return Array.from(map.values());
    }, [peerIds, peerNames, remoteTracks]);

    const toggleMic = () => {
        const next = !micOn;
        localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = next));
        setMicOn(next);
    };

    const toggleCam = () => {
        const next = !camOn;
        localStreamRef.current?.getVideoTracks().forEach((t) => (t.enabled = next));
        setCamOn(next);
    }

    const leaveRoom = () => {
        localStreamRef.current?.getTracks().forEach((t) => t.stop());
        navigate("/home");
    }

    const handleSend = (e :React.FormEvent) => {
        e.preventDefault();
        if(!draft.trim()) return;
        sendMessage(draft);
        setDraft("");
    }
  return (
    <div className="h-screen bg-[#111512] text-white flex flex-col">
      <header className="h-14 px-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Room: {roomId}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10">
            {connected ? "Connected" : "Connecting..."}
          </span>
        </div>
        <span className="text-xs text-white/70">{groupedPeers.length + 1} in room</span>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-fr overflow-y-auto">
          <div className="bg-[#1B221E] rounded-xl overflow-hidden relative aspect-video border border-[#295D46]">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/60 text-white text-xs">
              {displayName} (You)
            </span>
          </div>

          {groupedPeers.map((peer) => (
            <RemotePeerTile key={peer.peerId} peer={peer} />
          ))}
        </main>

        {chatOpen && (
          <aside className="w-80 border-l border-white/10 bg-[#171C19] flex flex-col">
            <div className="p-3.5 border-b border-white/10 text-sm font-medium">
              In-Room Chat
            </div>
            <div className="flex-1 p-3.5 space-y-2.5 overflow-y-auto">
              {messages.map((m) => (
                <div key={m.id} className="bg-white/5 rounded-lg p-2.5 text-xs">
                  <div className="flex justify-between text-white/60 mb-1">
                    <span className="font-semibold text-white">{m.sender}</span>
                    <span>{m.timestamp}</span>
                  </div>
                  <p className="text-white/90">{m.text}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleSend} className="p-3 border-t border-white/10 flex gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Send a message..."
                className="flex-1 bg-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-[#295D46] text-xs font-medium cursor-pointer"
              >
                Send
              </button>
            </form>
          </aside>
        )}
      </div>

      <footer className="h-16 border-t border-white/10 flex items-center justify-center gap-3 px-4">
        <button
          type="button"
          onClick={toggleMic}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium cursor-pointer"
        >
          {micOn ? "Mute Mic" : "Unmute Mic"}
        </button>
        <button
          type="button"
          onClick={toggleCam}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium cursor-pointer"
        >
          {camOn ? "Stop Camera" : "Start Camera"}
        </button>
        <button
          type="button"
          onClick={() => setChatOpen((o) => !o)}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium cursor-pointer"
        >
          {chatOpen ? "Hide Chat" : "Show Chat"}
        </button>
        <button
          type="button"
          onClick={leaveRoom}
          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-medium cursor-pointer"
        >
          Leave
        </button>
      </footer>
    </div>
  );
}
