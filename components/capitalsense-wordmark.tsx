export default function CapitalSenseWordmark({ className = "" }: { className?: string }) {
  return <span className={`capitalsense-wordmark ${className}`.trim()} aria-label="CapitalSense"><span>Capital</span><b>Sense</b><i>.</i></span>;
}
