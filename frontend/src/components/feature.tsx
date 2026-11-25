import Card from "./card";
export default function Feature() {
  return (
    <>
      <div className="mx-auto max-w-5xl my-5">
        <div className="mx-auto max-w-5xl my-5">
          <h1 className="font-inter text-[42px] font-bold">What you can try</h1>
          <p className="font-inter text-[16px] text-[#555E56]">
            A simple set of tools for your daily video call
          </p>
        </div>
        <div className="flex gap-4 mt-5">
          <Card
            heading="Instant Video Rooms"
            text="Create or join video meeting in seconds using a simple room code."
          />
          <Card
            heading="Real-Time In-Call Chat"
            text="Send messages and links to everyone in the room alongside your live video stream."
          />
          <Card
            heading="Meeting History"
            text="Automatically Save and Revisit past meeting codes anytime from your personal dashboard."
          />
          <Card
            heading="Quick Guest Access"
            text="Hop into a call immediately as a guest, or sign in to keep track of your"
          />
        </div>
      </div>
      <hr className="mx-auto mt-5 max-w-7xl border-[#DEDFD7]" />
    </>
  );
}
