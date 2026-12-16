import {useEffect, useRef} from "react";

const TURNSTILE_SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (container: HTMLElement, options: {sitekey: string; callback: (token: string) => void}) => string;
  remove: (widgetId: string) => void;
};

function getTurnstile(): TurnstileApi | undefined {
  return (window as unknown as {turnstile?: TurnstileApi}).turnstile;
}

type TurnstileWidgetProps = {
  readonly onToken: (token: string) => void;
};

export function TurnstileWidget({onToken}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  useEffect(() => {
    const container = containerRef.current;
    if (!siteKey || !container) {
      return;
    }

    let widgetId: string | undefined;
    const renderWidget = () => {
      const api = getTurnstile();
      if (api && container) {
        widgetId = api.render(container, {sitekey: siteKey, callback: onToken});
      }
    };

    if (getTurnstile()) {
      renderWidget();
    } else {
      const script = document.createElement("script");
      script.src = TURNSTILE_SCRIPT_SRC;
      script.async = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    }

    return () => {
      if (widgetId) {
        getTurnstile()?.remove(widgetId);
      }
    };
  }, [onToken, siteKey]);

  return siteKey ? <div ref={containerRef} className="mt-2" /> : null;
}
