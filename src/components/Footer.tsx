import { Link } from 'react-router-dom';
import { ADDRESS, EMAIL, PHONE_DISPLAY, PHONE_TEL } from '../site';

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-inner">
          <div>
            <Link className="brand" to="/" aria-label="Lobsang Solutions home">
              <img src="/assets/logo-white.svg" alt="Lobsang Solutions" />
            </Link>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/automation">Automation</Link>
              <Link to="/enterprise">Enterprise</Link>
              <Link to="/staffing">Staffing</Link>
              <a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }); }}>
                About
              </a>
              <a href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }}>
                Contact
              </a>
              <Link to="/privacy-policy">Privacy Policy</Link>
              <Link to="/terms-of-service">Terms of Service</Link>
            </div>
          </div>
          <div className="footer-meta">
            <div style={{ maxWidth: '34em', marginBottom: 10 }}>
              Our team brings together architects and engineers across cloud, AI,
              forward-deployed and production roles, at senior, manager and
              executive levels, people who have worked with multinational
              companies and organizations of various sizes. We staff government
              and enterprise teams across Texas and nationwide, and help local
              shops across the Austin area never miss a call.
            </div>
            <div>
              <a href={PHONE_TEL}>{PHONE_DISPLAY}</a> ·{' '}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </div>
            <div>{ADDRESS}</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
