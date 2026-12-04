
const TIPS = [
  {
    parts: [
      "Move to ",
      "higher ground early",
      "; never ",
      "walk or drive through flood water",
      ".",
    ],
    bg: "#8FCBC5",
    fg: "#173F43",
    bold: [1, 3],
  },
  {
    parts: [
      "Switch off ",
      "electricity and gas",
      " if water enters your home.",
    ],
    bg: "#A8C8E8",
    fg: "#243B53",
    bold: [1],
  },
  {
    parts: [
      "Keep ",
      "documents, medicines, phone and a power bank",
      " in a bag.",
    ],
    bg: "#B8E2D0",
    fg: "#24483B",
    bold: [1],
  },
  {
    parts: [
      "Trust only ",
      "verified information",
      " on this map.",
    ],
    bg: "#C5DDF0",
    fg: "#29445C",
    bold: [1],
  },
  {
    parts: [
      "Emergency: call ",
      "Rescue 1122",
      ".",
    ],
    bg: "#F5D59A",
    fg: "#59421D",
    bold: [1],
  },
];

export default function TipsPage() {
  return (
    <>
      <h3
        style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 700,
        }}
      >
        Safety tips
      </h3>

      <ul
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {TIPS.map((t) => (
          <li
            key={t.parts.join("")}
            className="safety-tip"
            style={{
              background: t.bg,
              color: t.fg,
              borderRadius: 16,
              padding: "14px 18px",
              fontFamily: "'Inter', sans-serif",
              fontSize: "15px",
              fontWeight: 500,
              lineHeight: 1.7,
              letterSpacing: "0.1px",
            }}
          >
            {t.parts.map((part, index) =>
              t.bold.includes(index) ? (
                <strong key={index} style={{ fontWeight: 800 }}>
                  {part}
                </strong>
              ) : (
                <span key={index}>{part}</span>
              )
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
