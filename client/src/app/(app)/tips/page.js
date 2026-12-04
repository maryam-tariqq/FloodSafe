
const TIPS = [
  {
    text: "Move to higher ground early; never walk or drive through flood water.",
    bg: "#8FCBC5", // Pastel teal
    fg: "#173F43",
  },
  {
    text: "Switch off electricity and gas if water enters your home.",
    bg: "#A8C8E8", // Pastel blue
    fg: "#243B53",
  },
  {
    text: "Keep documents, medicines, phone and a power bank in a bag.",
    bg: "#B8E2D0", // Pastel mint
    fg: "#24483B",
  },
  {
    text: "Trust only verified information on this map.",
    bg: "#C5DDF0", // Pastel sky
    fg: "#29445C",
  },
  {
    text: "Emergency: call Rescue 1122.",
    bg: "#F5D59A", // Pastel amber
    fg: "#59421D",
  },
];

export default function TipsPage() {
  return (
    <>
      <h3>Safety tips</h3>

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
            key={t.text}
            style={{
              background: t.bg,
              color: t.fg,
              borderRadius: 16,
              padding: "14px 18px",
              fontWeight: 600,
              lineHeight: 1.45,
            }}
          >
            {t.text}
          </li>
        ))}
      </ul>
    </>
  );
}
