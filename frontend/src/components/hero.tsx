import { Link } from "react-router";
import hero from "../assets/images/hero.png";
import { useAuth } from "../contexts/AuthContext";

export default function Hero() {
  const { userData } = useAuth();
  const isLoggedIn = Boolean(userData || localStorage.getItem("token"));
  return (
    <section>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12">
        <div className="w-full lg:w-1/2 text-center lg:text-left">
          <h1 className="flex flex-col gap-1 text-[40px] sm:text-[54px] lg:text-[66px] leading-none font-inter font-bold text-[#222722]">
            <span>Video Meetings</span>
            <span>
              with <span className="font-itim font-light">huddle.</span>
            </span>
          </h1>

          <p className="mt-5 font-inter text-[16px] sm:text-[18px] text-[#555E56] max-w-md mx-auto lg:mx-0">
            Try a one-on-one or group meeting. Enter a meeting code to see how
            joining works.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 sm:gap-4 max-w-md mx-auto lg:mx-0">
            <Link
              to={isLoggedIn ? "/home" : "/authentication/register"}
              className="bg-[#295D46] text-white px-5 py-3.5 rounded-xl flex justify-center items-center gap-2 text-[14px] font-medium w-full font-inter hover:bg-[#214b38] transition-colors"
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
            </Link>
          </div>
        </div>

        <div className="w-full lg:w-1/2 flex justify-center">
          <img
            src={hero}
            alt="Video meeting preview"
            className="w-full max-w-135 h-auto object-contain"
          />
        </div>
      </div>
      <hr className="mx-auto max-w-7xl border-[#DEDFD7]" />
    </section>
  );
}
