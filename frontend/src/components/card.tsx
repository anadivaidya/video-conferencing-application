interface CardProps {
  heading: string;
  text: string;
  className?: string;
}

export default function Card({ heading, text, className = "" }: CardProps) {
  return (
    <div
      className={`border border-[#DEDFD7] rounded-xl p-5 font-inter h-full ${className}`}
    >
      <h3 className="text-[20px] sm:text-[22px] font-bold text-[#222722]">
        {heading}
      </h3>
      <p className="mt-2 text-[15px] sm:text-[16px] text-[#555E56] leading-relaxed">
        {text}
      </p>
    </div>
  );
}