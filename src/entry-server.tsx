import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import SiteRoutes from './Routes';
import { LangProvider } from './i18n';

export function render(url: string) {
  return renderToString(
    <LangProvider initialLang={url.includes('lang=es') ? 'es' : 'en'}>
      <StaticRouter location={url}>
        <SiteRoutes />
      </StaticRouter>
    </LangProvider>,
  );
}
