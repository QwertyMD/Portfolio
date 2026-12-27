// On-screen control for touch devices. Only the craft needs one.
export default function TouchKeys({ stage }) {
  const release = () => stage.current?.input.release("KeyW");
  return (
    <button
      type="button"
      className="boost"
      tabIndex={-1}
      aria-hidden="true"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        stage.current?.input.press("KeyW");
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      Boost
    </button>
  );
}
