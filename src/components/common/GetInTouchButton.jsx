import { useTranslation } from '../../hooks/useTranslation';
import { track } from '../../utils/analytics';

/**
 * Floating "Get in touch" button
 * Used in TestPage and other pages
 */
export function GetInTouchButton({ onClick, visible = true, className = '' }) {
  const { t } = useTranslation();

  return (
    <button
      className={`v2-get-in-touch ${visible ? 'visible' : ''} ${className}`}
      onClick={(e) => {
        track('get_in_touch_click', { page_path: window.location.pathname });
        onClick?.(e);
      }}
    >
      {t({ es: 'Hablemos!', en: 'Get in touch!' })}
    </button>
  );
}

export default GetInTouchButton;
