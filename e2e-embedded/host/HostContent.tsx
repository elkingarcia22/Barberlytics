/** Contenido con las clases de siempre: lo que ya existe en la app y no puede cambiar. */
export function HostContent({ id }: { id: string }) {
  return (
    <div id={id} className="container">
      <h1>Título de la app</h1>
      <h3>Subtítulo</h3>
      <p className="text-muted">Texto con <a href="#x">un enlace</a> y <strong>negrita</strong>.</p>
      <ul><li>Uno</li><li>Dos</li></ul>
      <div className="row"><div className="card p-3 mb-3 rounded shadow">Tarjeta</div><div className="collapse show">Plegable</div></div>
      <label htmlFor={`${id}-name`}>Nombre</label>
      <input id={`${id}-name`} type="text" placeholder="Escribe" />
      <select><option>Uno</option></select>
      <button type="button" className="btn bg-primary border">Guardar</button>
      <table><thead><tr><th>Servicio</th></tr></thead><tbody><tr><td>Corte</td></tr></tbody></table>
      <span className="spin">·</span>
      <svg width="10" height="10"><path d="M0 0h10v10z" /></svg>
      <div role="dialog">Un diálogo ajeno</div>
    </div>
  );
}
