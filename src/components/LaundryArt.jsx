// Original, self-contained vector UI artwork; no remote image dependencies.
export default function LaundryArt({ variant = "wash" }) {
  const support = variant === "support";
  const mini = variant === "machine";
  return (
    <svg
      className={`lm-illustration lm-illustration-${variant}`}
      viewBox="0 0 240 160"
      role="img"
      aria-label={
        support
          ? "Laundry support illustration"
          : "Washing machine illustration"
      }
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="120" cy="145" rx="92" ry="8" fill="#123e38" opacity=".12" />
      <circle cx="120" cy="78" r="72" fill="#bcebdc" opacity=".55" />
      {support ? (
        <>
          <rect
            x="49"
            y="28"
            width="142"
            height="91"
            rx="25"
            fill="#f9fffc"
            stroke="#86c6b3"
            strokeWidth="3"
          />
          <path
            d="M77 117l-8 23 35-23"
            fill="#f9fffc"
            stroke="#86c6b3"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M87 67h66M87 83h44"
            stroke="#16856a"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="166" cy="108" r="23" fill="#16856a" />
          <path
            d="m155 108 8 8 14-17"
            fill="none"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <rect
            x="72"
            y="16"
            width="96"
            height="126"
            rx="13"
            fill="#f8fffc"
            stroke="#83b8a8"
            strokeWidth="3"
          />
          <path d="M74 45h92" stroke="#a4cfc1" strokeWidth="2" />
          <circle cx="87" cy="31" r="5" fill="#16856a" />
          <circle cx="101" cy="31" r="4" fill="#a4cfc1" />
          <rect x="130" y="26" width="24" height="9" rx="3" fill="#cde9df" />
          <circle cx="120" cy="90" r="36" fill="#c1e0d5" />
          <circle cx="120" cy="90" r="29" fill="#164b48" />
          <path d="M92 94q14-14 28 0t28 0a28 28 0 0 1-56 0" fill="#52bba5" />
          <path
            d="M102 76q8-8 16-7"
            fill="none"
            stroke="#bcebdc"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M86 142v5m68-5v5"
            stroke="#547f73"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {!mini && (
            <>
              <path
                d="M155 112h57l-8 30h-41z"
                fill="#f2c88d"
                stroke="#d5a46b"
                strokeWidth="2"
              />
              <path
                d="M164 119h39m-35 8h31m-28 8h25"
                stroke="#d5a46b"
                strokeWidth="2"
              />
              <rect
                x="160"
                y="102"
                width="45"
                height="12"
                rx="5"
                fill="#f7f6e8"
              />
              <rect
                x="169"
                y="93"
                width="33"
                height="11"
                rx="4"
                fill="#92cfc0"
              />
            </>
          )}
        </>
      )}
      <g fill="#fff" opacity=".9">
        <circle cx="45" cy="39" r="8" />
        <circle cx="32" cy="62" r="4" />
        <circle cx="194" cy="33" r="6" />
        <circle cx="207" cy="57" r="4" />
      </g>
      <path
        d="M43 97v16m-8-8h16M190 15v14m-7-7h14"
        stroke="#79c5b0"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
