export function SystemGuide({ step }: { step: number }) {
  return (
    <div className="system-guide">
      {step === 2 &&
        [
          "Applications",
          "Noyau du système",
          "CPU · Mémoire · Périphériques",
        ].map((label) => (
          <div key={label} className="layer">
            {label}
          </div>
        ))}
      {step === 3 && (
        <code>
          fd = open(&quot;photo.jpg&quot;, O_RDONLY)
          <br />
          si fd ≥ 0 → read(fd, buf, 4096)
        </code>
      )}
      {step === 4 && (
        <>
          Tranches successives sur un cœur
          <div className="sequence">
            {[1, 2, 3, 1, 2, 3].map((n, i) => (
              <span key={i}>P{n}</span>
            ))}
          </div>
        </>
      )}
      {step === 5 && (
        <div className="sequence">
          <span>P1</span>
          <span>P2</span>
          <span>P3</span>
        </div>
      )}
      {step === 6 && (
        <dl>
          {[
            ["Clavier", "Événement d’entrée"],
            ["Fichier", "Blocs du disque"],
            ["Écran", "Pixels à afficher"],
          ].map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
