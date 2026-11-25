import Card from "./card";

export default function Feature() {
  return (
    <section id="features" className="scroll-mt-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div>
          <h2 className="font-inter text-[30px] sm:text-[36px] lg:text-[42px] font-bold text-[#222722] leading-tight">
            What you can try
          </h2>
          <p className="mt-2 font-inter text-[15px] sm:text-[16px] text-[#555E56]">
            A simple set of tools for your daily video call
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-6">
          <Card
            heading="Instant Video Rooms"
            text="Create or join a video meeting in seconds using a simple room code."
          />
          <Card
            heading="Real-Time In-Call Chat"
            text="Send messages and links to everyone in the room alongside your live video stream."
          />
          <Card
            heading="Meeting History"
            text="Automatically save and revisit past meeting codes anytime from your personal dashboard."
          />
          <Card
            heading="Quick Guest Access"
            text="Hop into a call immediately as a guest, or sign in to keep track of your activity."
          />
        </div>
      </div>
      <hr className="mx-auto max-w-7xl border-[#DEDFD7]" />
    </section>
  );
}