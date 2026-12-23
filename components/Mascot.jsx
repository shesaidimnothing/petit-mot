export default function Mascot() {
  return (
    <svg viewBox="0 0 360 310" aria-hidden="true">
      <ellipse cx="187" cy="279" rx="103" ry="10" fill="#c7cdf7" />
      <g fill="none" stroke="#212345" strokeWidth="5" strokeLinecap="round">
        <path d="M165 218l-16 51h-16m65-51 18 51h15M137 164Q91 186 78 132m145 46q43 5 54-35M78 132l-10-4m10 4 2-12m197 23 10-7m-10 7-2-12" />
      </g>
      <g transform="rotate(13 180 150)" stroke="#212345" strokeWidth="3.5">
        <rect x="129" y="37" width="109" height="210" rx="55" fill="#ffbe63" />
        <rect
          x="131"
          y="38"
          width="95"
          height="201"
          rx="48"
          stroke="none"
          fill="#ffda91"
        />
        <path
          d="M131 96q36-29 65-19-24 0-66 37M132 190q34-30 70-26-42 14-71 41M144 224q29-25 55-22-21 7-45 30"
          fill="#ed9847"
          stroke="none"
        />
        <path
          d="M140 69Q86 48 162 25Q224 4 237 48Q248 70 219 68Z"
          fill="#3754d6"
        />
        <path d="M184 23q-6-12 8-15" strokeWidth="7" fill="none" />
        <path d="M134 69q46-14 91-1" strokeWidth="10" />
        <g fill="#212345">
          <ellipse cx="161" cy="112" rx="3" ry="6" />
          <ellipse cx="207" cy="112" rx="3" ry="6" />
        </g>
        <path d="M174 120q10 16 21 0" fill="none" />
        <g fill="#ff9078" stroke="none">
          <ellipse cx="148" cy="124" rx="10" ry="6" />
          <ellipse cx="218" cy="124" rx="10" ry="6" />
        </g>
        <path
          d="M222 151q48-29 78-14l-13 12 13 14-73 2q49 1 57 29l-20-2-5 12-42-42Z"
          fill="#fa5548"
        />
        <path d="M128 143q56 14 110-5l4 19q-52 23-116 5Z" fill="#fa5548" />
      </g>
      <path d="M75 82C27 61 63 36 75 58 86 31 119 55 75 82" fill="#f35a52" />
      <path
        id="star"
        d="M0-20Q2-2 16 0Q2 2 0 20Q-2 2-16 0Q-2-2 0-20"
        transform="translate(302 73)"
        fill="#4054ca"
      />
      <use href="#star" x="-221" y="150" />
      <use href="#star" transform="translate(93 192) scale(.7)" />
    </svg>
  );
}
