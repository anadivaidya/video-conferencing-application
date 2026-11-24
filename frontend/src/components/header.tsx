export default function Header() {
  return (
    <>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-1 py-5">
        <h1 className="font-itim text-[#222722] text-[27px]">huddle.</h1>
        <div className="flex items-center gap-5 pd font-inter text-[14px] text-[#555E56] font-semibold">
          <h2>How it works</h2>
          <h2>Features</h2>
        </div>
        <button className="border-[#D5DACF] border rounded-md py-1 px-1 font-semibold text-[14px] text-[#222722] h-[41px] w-[135px]">
          Join a meeting
        </button>
      </div>
      <hr className="mx-auto max-w-7xl border-[#DEDFD7]" />
    </>
  );
}
