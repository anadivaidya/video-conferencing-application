import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import Header from "../components/header";
import Footer from "../components/footer";
import HistorySpan from "../components/historySpan";
import { useAuth } from "../contexts/AuthContext";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export interface ActivityItem {
  _id?: string;
  user_id?: string;
  meetingCode: string;
  date?: string | Date;
}

function createRoomCode(): string {
  const part = () => Math.random().toString(36).slice(2, 5);
  return `${part()}-${part()}-${part()}`;
}

function normalizeRoomCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    const segment = parsed.pathname.split("/").filter(Boolean).at(-1);
    return (segment || "").toLowerCase();
  } catch {
    const segment = trimmed.split("/").filter(Boolean).at(-1);
    return (segment || trimmed).toLowerCase();
  }
}

export default function Home() {
  const navigate = useNavigate();
  const { userData } = useAuth();

  const [meetingCode, setMeetingCode] = useState("");
  const [error, setError] = useState("");
  const [historyItems, setHistoryItems] = useState<ActivityItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const userIdentifier = userData?.username?.trim() || "";
  const visibleHistory = userIdentifier? historyItems: []

  useEffect(() => {
    if (!userIdentifier) return;

    const controller = new AbortController();

    async function loadHistory() {
      setLoadingHistory(true);
      setHistoryError("");

      try {
        const res = await axios.get(`${API_URL}/get-all-activity`, {
          params: { user_id: userIdentifier },
          signal: controller.signal,
          withCredentials: true,
        });

        const data = res.data;
        const list: ActivityItem[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.activities)
            ? data.activities
            : [];

        setHistoryItems(list);
      } catch (err) {
        if (!axios.isCancel(err) && (err as { name?: string })?.name !== "CanceledError") {
          setHistoryError("Could not load call history.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingHistory(false);
        }
      }
    }

    void loadHistory();

    return () => controller.abort();
  }, [userIdentifier]);

  async function recordAndNavigate(code: string) {
    if (userIdentifier) {
      try {
        await axios.post(
          `${API_URL}/add-to-activity`,
          {
            user_id: userIdentifier,
            meetingCode: code,
          },
          { withCredentials: true },
        );
      } catch {
        // Don't block entering the room if logging fails
      }
    }

    navigate(`/room/${code}`);
  }

  function handleJoinNow(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = normalizeRoomCode(meetingCode);
    if (!code) {
      setError("Enter a meeting code or invite link.");
      return;
    }
    setError("");
    void recordAndNavigate(code);
  }

  function handleNewMeeting() {
    void recordAndNavigate(createRoomCode());
  }

  return (
    <div className="min-h-dvh bg-white font-inter text-[#222722] flex flex-col justify-between">
      <Header showFeatures={false} showButton={false}to="/" />

      <div className="mx-auto w-full max-w-5xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <h1 className="font-inter text-3xl sm:text-5xl font-semibold tracking-tight text-[#222722]">
          Home
        </h1>
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col lg:flex-row items-stretch justify-center gap-6 lg:gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section className="w-full lg:flex-1 rounded-2xl border border-[#D5DACF] bg-white p-6 sm:p-8 shadow-xs h-fit">
          <h2 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight text-[#222722]">
            Join a Meeting
          </h2>
          <p className="mt-1.5 text-sm text-[#555E56]">
            Start a new room or enter a code
          </p>

          <button
            type="button"
            onClick={handleNewMeeting}
            className="mt-6 w-full rounded-xl bg-[#295D46] hover:bg-[#214b38] transition-colors py-3 px-4 text-[14px] font-medium text-white cursor-pointer"
          >
            New Meeting
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-[#555E56]/70">
            <span className="h-px flex-1 bg-[#DEDFD7]" />
            <span>or join with code</span>
            <span className="h-px flex-1 bg-[#DEDFD7]" />
          </div>

          <form onSubmit={handleJoinNow} className="flex flex-col gap-3">
            <input
              type="text"
              value={meetingCode}
              placeholder="Meeting code or link (e.g. abc-bcd-abs)"
              onChange={(e) => {
                setMeetingCode(e.target.value);
                if (error) setError("");
              }}
              className="w-full rounded-xl border border-[#D5DACF] bg-white px-3.5 py-2.5 text-[15px] text-[#222722] placeholder:text-[#555E56]/60 focus:border-[#295D46] focus:outline-none"
            />

            {error && <p className="text-xs text-[#C2453B]">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-xl border border-[#D5DACF] bg-white hover:bg-gray-50 transition-colors py-3 px-4 text-[14px] font-medium text-[#222722] cursor-pointer"
            >
              Join Now
            </button>
          </form>
        </section>

        <section className="w-full lg:flex-1 rounded-2xl border border-[#D5DACF] bg-white p-6 sm:p-8 shadow-xs h-fit">
          <h2 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight text-[#222722]">
            History
          </h2>
          <p className="mt-1.5 text-sm text-[#555E56]">
            Your past call activity
          </p>

          {loadingHistory ? (
            <p className="mt-5 rounded-xl border border-[#DEDFD7] px-4 py-6 text-center text-sm text-[#555E56]">
              Loading history...
            </p>
          ) : historyError ? (
            <p className="mt-5 rounded-xl border border-[#DEDFD7] px-4 py-6 text-center text-sm text-[#C2453B]">
              {historyError}
            </p>
          ) : visibleHistory.length === 0 ? (
            <p className="mt-5 rounded-xl border border-[#DEDFD7] px-4 py-6 text-center text-sm text-[#555E56]">
              No recent meetings yet.
            </p>
          ) : (
            <div className="mt-4 max-h-64 overflow-y-auto flex flex-col gap-2.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-none]">
              {visibleHistory.map((item, idx) => (
                <HistorySpan
                  key={item._id ?? `${idx}-${item.meetingCode}`}
                  meetingCode={item.meetingCode}
                  date={item.date}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <div className="w-full border-t border-[#DEDFD7]">
        <Footer />
      </div>
    </div>
  );
}