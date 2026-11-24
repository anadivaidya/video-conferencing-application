interface CardProps{
    heading: string;
    text: string;
}

export default function Card({heading, text}: CardProps) {
  return (
    <>
      <div className="border h-[150px] w-[571px] rounded-xl py-2 px-4 font-inter">
        <h3 className="text-[22px] font-bold">{heading}</h3>
        <p className="text-[16px] text-[#555E56]">{text}</p>
      </div>
    </>
  );
}
