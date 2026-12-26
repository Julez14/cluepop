export function Background() {
  return (
    <div className="sky" aria-hidden="true">
      <svg className="bolt" viewBox="0 0 86 106">
        <path d="M46 4 6 60 38 57 33 100 80 37 48 42 62 6Z" />
      </svg>
      <svg className="loop" viewBox="0 0 130 94">
        <path d="M6 78c8-43 72-66 69-34-4 32-48 19-15-13 12-11 35-21 60-20" />
      </svg>
      <svg className="bigstar" viewBox="0 0 90 100">
        <path d="M47 4Q47 48 85 50Q45 52 44 95Q43 51 6 50Q45 48 47 4Z" />
      </svg>
      <svg className="wave" viewBox="0 0 125 55">
        <path d="M6 41Q9 5 26 22T47 23Q55 0 71 18T95 17Q102 0 119 16" />
      </svg>
      <svg className="tiny" viewBox="0 0 55 55">
        <path d="M29 5Q29 27 51 28Q27 29 27 50Q25 29 5 28Q26 27 29 5Z" />
      </svg>
      <svg className="ring" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="15" />
      </svg>
    </div>
  )
}

export function Brand() {
  return (
    <div className="brand" aria-label="CluePop!">
      <div aria-hidden="true" className="logo">
        <span>Clue</span>
        <span>Pop!</span>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 32 30"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      >
        <path d="M4 13 8 3 M13 18 25 9 M17 26 29 26" />
      </svg>
    </div>
  )
}

export function CategoryIcon({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width="23"
      height="23"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      {index === 0 && (
        <>
          <circle cx="16" cy="16" r="14" fill="white" />
          <path
            d="m16 10 6 4-2.5 7h-7L10 14Zm-5-6 5 3 5-3Q16 1 11 4ZM3 12l3 1-1 6-2 1M29 12l-3 1 1 6 2 1M7 26l4-1 2 4M25 26l-4-1-2 4"
            fill="currentColor"
          />
          <path d="M16 6v5m6 3 5-1M6 13l5 1m9 6 2 6m-10-6-2 6" strokeWidth="1.3" />
        </>
      )}
      {index === 1 && (
        <g transform="rotate(-9 16 16)">
          <rect x="3" y="13" width="26" height="15" rx="2" fill="#474454" />
          <path d="M3 13h26v4H3zm0 0L2 8 27 3l1 5Z" fill="#fff" />
          <path
            d="m6 8 4 4 4-1-4-4Zm11-2 3 4 4-1-4-4ZM6 17l3-4h4l-3 4Zm11 0 3-4h4l-3 4Z"
            fill="currentColor"
            strokeWidth="1"
          />
          <path d="M9 22h14" stroke="white" />
        </g>
      )}
      {index === 2 && (
        <g transform="rotate(8 16 16)">
          <path d="M10 24V7l16-4v18h-3V10l-10 2v12Z" fill="#b482ff" />
          <ellipse cx="8" cy="25" rx="5.5" ry="4.5" fill="#d678fe" />
          <ellipse cx="21" cy="21" rx="5.5" ry="4.5" fill="#d678fe" />
        </g>
      )}
      {index === 3 && (
        <g transform="rotate(25 16 16)">
          <circle cx="16" cy="16" r="14" fill="#ff923e" />
          <path d="M2 16h28M16 2v28M6 6Q16 16 6 26M26 6Q16 16 26 26" />
        </g>
      )}
    </svg>
  )
}

export function Face({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 26 26"
      width="23"
      height="23"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="13" cy="13" r="11.5" fill={['#78e2ad', '#ffdb50', '#ff907b'][index]} />
      {index === 0 ? (
        <path d="M6 11q2-5 4 0m6 0q2-5 4 0M8 15q5 8 10 0" />
      ) : index === 1 ? (
        <path d="M8.5 9v2.5m9-2.5v2.5M9 16q4 3 8 0" />
      ) : (
        <path d="m6 8 4 2-1 2m11-4-4 2 1 2M9 18q4-4 8 0" />
      )}
    </svg>
  )
}
