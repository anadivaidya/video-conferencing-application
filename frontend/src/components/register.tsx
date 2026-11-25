import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";

export default function Register() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: call POST /register
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <div>
          <label className="block text-[13px] font-medium text-[#222722] mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            placeholder="Your Name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-[#D5DACF] rounded-xl px-3.5 py-2.5 text-[15px] placeholder:text-[#555E56]/60 focus:outline-none focus:border-[#295D46]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#222722] mb-1.5">
            Username
          </label>
          <input
            type="text"
            placeholder="Your Username"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border border-[#D5DACF] rounded-xl px-3.5 py-2.5 text-[15px] placeholder:text-[#555E56]/60 focus:outline-none focus:border-[#295D46]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#222722] mb-1.5">
            Password
          </label>
          <input
            type="password"
            placeholder="Set a Password"
            autoComplete="new-password"
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-[#D5DACF] rounded-xl px-3.5 py-2.5 text-[15px] placeholder:text-[#555E56]/60 focus:outline-none focus:border-[#295D46]"
          />
        </div>

        <button
          type="submit"
          className="mt-2 bg-[#295D46] hover:bg-[#214b38] transition-colors text-[14px] font-medium text-white rounded-xl py-3 w-full cursor-pointer"
        >
          Create Account
        </button>
      </form>

      <p className="mt-5 text-center text-[13px] text-[#555E56]">
        Already have an account?{" "}
        <Link
          to="/authentication/login"
          className="font-semibold text-[#295D46] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}