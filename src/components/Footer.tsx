import { Link } from 'react-router-dom';
import { ADDRESS, EMAIL, PHONE_DISPLAY, PHONE_TEL } from '../site';
import { useLang } from '../i18n';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer>
      <div className="wrap">
        <div className="footer-inner">
          <div>
            <Link className="brand" to="/" aria-label={t('nav.homeAria')}>
              <img src="/assets/logo-white.svg" alt="Lobsang Solutions" />
            </Link>
            <div className="footer-links">
              <Link to="/">{t('nav.home')}</Link>
              <Link to="/automation">{t('nav.automation')}</Link>
              <Link to="/enterprise">{t('nav.enterprise')}</Link>
              <Link to="/staffing">{t('nav.staffing')}</Link>
              <a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }); }}>
                {t('nav.about')}
              </a>
              <a href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }}>
                {t('nav.contact')}
              </a>
              <Link to="/privacy-policy">{t('footer.privacy')}</Link>
              <Link to="/terms-of-service">{t('footer.terms')}</Link>
            </div>
          </div>
          <div className="footer-meta">
            <div style={{ maxWidth: '34em', marginBottom: 10 }}>
              {t('footer.blurb')}
            </div>
            <div>
              <a href={PHONE_TEL}>{PHONE_DISPLAY}</a> ·{' '}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </div>
            <div>{ADDRESS}</div>
            <div>{t('footer.serviceArea')}</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
