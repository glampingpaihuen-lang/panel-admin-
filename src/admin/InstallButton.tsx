import { useState } from 'react';
import { Icon } from '../components/Icon';
import { IS_IOS, useInstall } from '../lib/install';

/** Botón "Instalar app": deja el panel como aplicación en el escritorio o en el celular. */
export function InstallButton({ variant = 'rail' }: { variant?: 'rail' | 'login' }) {
  const { installed, install } = useInstall();
  const [help, setHelp] = useState(false);
  if (installed) return null;

  const click = async () => {
    const opened = await install();
    if (!opened) setHelp(true);
  };

  return (
    <>
      {variant === 'rail' ? (
        <button className="a-nav-link a-install-rail" data-tip="Instalar app" aria-label="Instalar app" onClick={click}>
          <Icon name="download" size={18} /> <span className="a-nav-label">Instalar app</span>
        </button>
      ) : (
        <button type="button" className="a-install-login" onClick={click}>
          <Icon name="download" size={18} /> Instalar el panel en este equipo
        </button>
      )}
      {help && (
        <div className="a-install-help" role="dialog" aria-modal="true" onClick={() => setHelp(false)}>
          <div className="a-install-card" onClick={(e) => e.stopPropagation()}>
            <img src="/icon-192.png" alt="" width={64} height={64} />
            <h2>Instalar el panel</h2>
            {IS_IOS ? (
              <ol>
                <li>Abre esta página en <b>Safari</b>.</li>
                <li>Toca el botón <b>Compartir</b> (cuadro con flecha hacia arriba).</li>
                <li>Elige <b>Agregar a pantalla de inicio</b> y luego <b>Agregar</b>.</li>
              </ol>
            ) : (
              <ol>
                <li>Abre esta página en <b>Google Chrome</b> o <b>Microsoft Edge</b>.</li>
                <li>En la barra de direcciones, arriba a la derecha, toca el ícono de <b>instalar</b> (una pantalla con flecha).</li>
                <li>O abre el menú <b>⋮</b> y elige <b>Instalar Panel Rosalinda</b> / <b>Agregar a la pantalla principal</b>.</li>
              </ol>
            )}
            <p>Quedará un ícono en tu escritorio o en tu celular para abrir el panel como una aplicación.</p>
            <button className="a-btn a-btn--primary a-btn--block" onClick={() => setHelp(false)}>Entendido</button>
          </div>
        </div>
      )}
    </>
  );
}
