export function SaveBar({ dirty, saving, onSave, onReset }: { dirty: boolean; saving: boolean; onSave: () => void; onReset: () => void }) {
  return (
    <div className={`a-savebar ${dirty ? 'is-dirty' : ''}`}>
      <span>{dirty ? 'Tienes cambios sin guardar' : 'Todo guardado'}</span>
      <button type="button" className="a-btn a-btn--ghost" onClick={onReset} disabled={!dirty || saving}>Descartar</button>
      <button type="button" className="a-btn a-btn--primary" onClick={onSave} disabled={!dirty || saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
    </div>
  );
}
