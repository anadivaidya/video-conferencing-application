import Card from "./card";
export default function Content() {
  return (
    <>
      <div className="mx-auto max-w-5xl my-5">
        <div>
            <h1 className="font-inter text-[42px] font-bold">How calls connect</h1>
            <p className="font-inter text-[16px] text-[#555E56]">One-on-one and group calls use different routes for audio and video.</p>
        </div>
        <div className="flex gap-4 mt-5">
            <Card heading="Peer-to-peer" text="Two browsers exchange audio and video directly when the network allows. A TURN relay can help when a direct connection is unavailable."/>
            <Card heading="Selective forwarding" text="Each participant sends media to a Selective Forwarding Unit (SFU). It forwards streams to other participants, so senders avoid uploading a separate copy to each peer."/>
        </div>
      </div>
      <hr className="mx-auto mt-5 max-w-7xl border-[#DEDFD7]" />
    </>
  );
}
