const Dot = ({ c }) => <span className="dot" style={{ background: c }} />;

export default function MapPage() {
  return (
    <>
      <h3>Live flood map</h3>
      <p>Only authority-verified information is shown.</p>
      <p><Dot c="#0073CF" />Flood report<Dot c="#2C3E50" />Assistance (SOS)<Dot c="#E63946" />Pin being placed</p>
      <p className="m">Relief centers (RC):<br /><Dot c="#48C9B0" />Open<Dot c="#F39C12" />Full<Dot c="#9AA9B2" />Closed</p>
      <p className="m">Flood zones by depth risk:<br /><Dot c="#7FB8E3" />Low (light blue)<Dot c="#F57C00" />Medium (orange)<Dot c="#D62828" />High (red)</p>
    </>
  );
}