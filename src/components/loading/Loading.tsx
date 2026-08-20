import './Loading.css';

function Loading() {
  return (
    <div className="loading-screen">
      <svg
        className="loading-trace"
        width="120"
        height="120"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="40"
          y="40"
          width="40"
          height="40"
          rx="4"
          stroke="var(--accent-green)"
          strokeWidth="2"
        />
        <path
          className="loading-trace-path"
          d="M60 10 V40 M60 80 V110 M10 60 H40 M80 60 H110"
          stroke="var(--accent-green)"
          strokeWidth="2"
          strokeDasharray="30"
          strokeDashoffset="30"
        />
      </svg>
      <p className="loading-text">Just a second babe...</p>
    </div>
  );
}

export default Loading;
