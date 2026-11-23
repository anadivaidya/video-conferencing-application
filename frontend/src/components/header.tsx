export default function Header() {
  return (
    <>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-2 py-2">
        <h1 className="font-itim text-[#222722] text-5xl">huddle.</h1>
        <div className="flex items-center gap-5 pd text-2xl text-[#555E56]">
          <h2>How it works</h2>
          <h2>Features</h2>
        </div>
        <button className="border-[#D5DACF] border rounded-md py-1 px-2 font-medium text-2xl text-[#222722]">
          Join a meeting
        </button>
      </div>
      <hr className="mx-auto max-w-7xl border-[#DEDFD7]" />
    </>
  );
}
