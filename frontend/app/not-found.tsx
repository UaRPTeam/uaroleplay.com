import StatusScreen from "../components/StatusScreen";

export default function NotFound() {
  return (
    <div className="story-page">
      <StatusScreen kind="missing" />
    </div>
  );
}
