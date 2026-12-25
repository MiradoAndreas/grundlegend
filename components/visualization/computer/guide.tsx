import { levels } from "./board";
const guide = [
  [
    ["CPU", "Exécuter les instructions"],
    ["RAM", "Garder les données actives"],
    ["Stockage", "Conserver les fichiers"],
  ],
  [
    ["Adresse", "Où lire ?"],
    ["Contrôle", "Lire ou écrire ?"],
    ["Données", "Quelle valeur ?"],
  ],
  [
    ["Pilote", "Logiciel du noyau"],
    ["Contrôleur", "Circuit matériel"],
    ["Interruption", "Signal envoyé au CPU"],
  ],
  [...levels].reverse(),
  [
    ["Premier accès", "Cache → RAM"],
    ["Accès suivant", "Réponse du cache"],
  ],
  [
    ["Cœurs", "4 dans ce modèle"],
    ["L1 et L2", "Privés"],
    ["L3", "Partagé"],
  ],
];
export function ComputerGuide({ step }: { step: number }) {
  return (
    <div className="system-guide">
      <dl>
        {guide[step - 1]?.map(([term, description]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
