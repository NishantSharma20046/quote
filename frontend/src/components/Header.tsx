export default function Header() {
  return (
    <header className="flex h-14 items-center justify-between gap-3 border-b border-[#D5E0EC] bg-white px-4 lg:h-16 lg:px-5">
      <div className="flex min-w-0 items-center gap-[9px]">
        <svg viewBox="0 0 36 32" className="h-8 w-9 shrink-0 lg:h-10 lg:w-11" aria-hidden="true">
          <path
            fill="#2F7CF6"
            d="M7 1h13a7 7 0 0 1 7 7v7a7 7 0 0 1-7 7h-8l-8 6 1.500-7.500A7 7 0 0 1 0 15V8a7 7 0 0 1 7-7Z"
          />
          <path
            fill="#fff"
            d="M11.500 7v4.500q0 4-4 5.500l-.8-1.600q2-.9 2.300-2.400H6.500V7Zm8 0v4.500q0 4-4 5.500l-.8-1.600q2-.9 2.300-2.400h-2.500V7Z"
          />
          <path
            fill="#F47458"
            stroke="#fff"
            strokeWidth="1.500"
            d="M23 14h7a5.500 5.500 0 0 1 5.500 5.500v1a5.500 5.500 0 0 1-3 4.900L33.500 31l-7-5H23a5.500 5.500 0 0 1-5.500-5.500v-1A5.500 5.500 0 0 1 23 14Z"
          />
        </svg>
        <h1 className="text-xl leading-7 font-bold tracking-tight lg:text-[26px] lg:leading-8">Request a Quote</h1>
      </div>

      <svg viewBox="0 0 30 30" className="size-8 shrink-0 select-none lg:size-10" aria-hidden="true">
        <defs>
          <clipPath id="avatar-clip">
            <circle cx="15" cy="15" r="15" />
          </clipPath>
        </defs>
        <g clipPath="url(#avatar-clip)">
          <rect width="30" height="30" fill="#CBE4FB" />
          <path fill="#3B82D9" d="M4 30q1-8 11-8t11 8Z" />
          <path fill="#F2BC9B" d="M12.500 19h5v4q-2.500 2-5 0Z" />
          <circle cx="8.300" cy="14" r="1.800" fill="#F7C5A8" />
          <circle cx="21.700" cy="14" r="1.800" fill="#F7C5A8" />
          <ellipse cx="15" cy="13.500" rx="6.800" ry="7.500" fill="#F7C5A8" />
          <path
            fill="#5C3A28"
            d="M7.800 13q-1-9 7-9.500 5-.3 6.500 2 2 2 .9 7.500l-1.400-4q-4 1.500-9.500-.5-2 1.500-2.300 4.500Z"
          />
          <circle cx="12.300" cy="13.800" r="1.100" fill="#2E1A12" />
          <circle cx="17.700" cy="13.800" r="1.100" fill="#2E1A12" />
          <path d="M12.300 17q2.700 2.400 5.400 0" fill="none" stroke="#7A2E2A" strokeWidth="1.100" strokeLinecap="round" />
        </g>
      </svg>
    </header>
  );
}
