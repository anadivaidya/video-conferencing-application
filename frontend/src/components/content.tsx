import Card from "./card";

export default function Content() {
  return (
    <section id="how-it-works" className="scroll-mt-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div>
          <h2 className="font-inter text-[30px] sm:text-[36px] lg:text-[42px] font-bold text-[#222722] leading-tight">
            How calls connect
          </h2>
          <p className="mt-2 font-inter text-[15px] sm:text-[16px] text-[#555E56]">
            One-on-one and group calls use different routes for audio and video.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-6">
          <Card
            heading="Peer-to-peer"
            text="Two browsers exchange audio and video directly when the network allows. A TURN relay can help when a direct connection is unavailable."
          />
          <Card
            heading="Selective forwarding"
            text="Each participant sends media to a Selective Forwarding Unit (SFU). It forwards streams to other participants, so senders avoid uploading a separate copy to each peer."
          />
        </div>
      </div>
      <hr className="mx-auto max-w-7xl border-[#DEDFD7]" />
    </section>
  );
}