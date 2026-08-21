import { useEffect, useState } from 'react';
import { BsFillArrowThroughHeartFill } from 'react-icons/bs';
import { useVisitorCounter } from '../../hooks/useVisitorCounter';
import './Footer.css';

function Footer() {
  const { visitorCount, loading } = useVisitorCounter();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const year = now.getFullYear();
  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  // No `container` class here: the footer spec supplies its own 700px width and
  // 18px padding, and both rules are single-class selectors — which one won
  // would come down to stylesheet order rather than intent.
  return (
    <footer className="footer">
      <p className="footer-quote">"Nothing Is Perfect — But You Can Make It Better."</p>
      <p className="footer-attribution">
        Designed &amp; Made with{' '}
        <BsFillArrowThroughHeartFill className="footer-heart" aria-hidden="true" />
      </p>
      <div className="footer-bottom">
        <span>{year}. All rights reserved</span>
        <span>
          {!loading && visitorCount !== null ? `${visitorCount} visitors · ` : ''}
          {time}
        </span>
      </div>
    </footer>
  );
}

export default Footer;
