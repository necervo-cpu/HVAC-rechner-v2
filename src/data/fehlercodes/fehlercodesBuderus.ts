// Buderus nutzt dieselben Herstellerunterlagen wie die Bosch-Tabelle:
// Die EMS-plus-Liste stammt aus dem Buderus-Servicehandbuch, die Wärmepumpen-Alarmliste aus dem
// gemeinsamen Servicehandbuch Compress 5800i/6800i AW und Logatherm WLW176i. Keine eigene Kopie der Daten.
import { FEHLERCODES_BOSCH } from './fehlercodesBosch';
import type { FehlercodeGeraet, FehlercodeHersteller } from './types';

const NAMEN: Record<string, Pick<FehlercodeGeraet, 'name' | 'art'>> = {
  ems: { name: 'EMS / EMS plus (Logamax, Logano, Logamatic)', art: 'Gas, Öl, Regler und Module' },
  cs5800: { name: 'Logatherm WLW176i AR', art: 'Luft/Wasser-Wärmepumpe' },
};

export const FEHLERCODES_BUDERUS: FehlercodeHersteller = {
  id: 'buderus',
  name: 'Buderus',
  hinweis:
    'Buderus-Geräte zeigen einen Störungscode und einen Zusatzcode (z. B. 6A 227). Den Zusatzcode zeigt die Bedieneinheit oder die Servicetaste am Wärmeerzeuger. Die EMS-Liste gilt gleich für Buderus, Bosch und Junkers. Je nach Gerät und Softwarestand erscheint nur ein Teil der Codes.',
  geraete: FEHLERCODES_BOSCH.geraete.map((g) => ({ ...g, ...NAMEN[g.id] })),
  eintraege: FEHLERCODES_BOSCH.eintraege,
};
