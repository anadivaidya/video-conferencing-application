export default function Hero() {
  return (
    <>
      <div className="flex justify-between mx-auto max-w-5xl py-5 my-1 items-center gap-15">
        <div>
          <h1 className="flex flex-col gap-1 text-[66px] leading-none font-inter font-bold">
            <span>Video Meetings</span>
            <span>
              with <span className="font-itim font-light">huddle.</span>
            </span>
          </h1>
          <br />
          <p className="font-inter text-[18px] text-[#555E56]">
            Try a one-on-one or group meeting. Enter a <br />
            meeting code to see how joining works.
          </p>
          <br />
          <div className="flex gap-4">
            <button
              type="button"
              className="border bg-[#295D46] text-[#ffffff] px-2 py-2 rounded-xl flex justify-center items-center gap-2 text-14 font-medium h-15 w-full font-inter"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 5H10C11.3807 5 12.5 6.11929 12.5 7.5V12.5C12.5 13.8807 11.3807 15 10 15H5C3.61929 15 2.5 13.8807 2.5 12.5V7.5C2.5 6.11929 3.61929 5 5 5Z"
                  strokeWidth="1.41667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="white"
                />
                <path
                  d="M12.5 8.33331L17.5 5.83331V14.1666L12.5 11.6666"
                  strokeWidth="1.41667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="white"
                />
              </svg>
              <span>Get Started</span>
            </button>
            {/* <button
              type="button"
              className="flex items-center gap-2 rounded-xl border px-2 py-2 justify-center text-14 font-medium h-15 w-full font-inter"
            >
              {" "}
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3.75 3.75H14.25C15.4926 3.75 16.5 4.75736 16.5 6V12C16.5 13.2426 15.4926 14.25 14.25 14.25H3.75C2.50736 14.25 1.5 13.2426 1.5 12V6C1.5 4.75736 2.50736 3.75 3.75 3.75Z"
                  strokeWidth="1.275"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="#222722"
                />
                <path
                  d="M4.5 6.75H5.25M7.5 6.75H8.25M10.5 6.75H11.25M13.5 6.75H14.25M4.5 9.75H5.25M7.5 9.75H8.25M10.5 9.75H11.25M13.5 9.75H14.25M7.5 12H12"
                  strokeWidth="1.275"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="#222722"
                />
              </svg>
              <span>Join with a code</span>
            </button> */}
          </div>
        </div>
        <div className="h-[463px] w-[600px]">
          <img
            src="/Meeting preview.png"
            alt="VCImage"
            className=""
          />
        </div>
      </div>
      <hr className="mx-auto max-w-7xl border-[#DEDFD7]" />
    </>
  );
}
