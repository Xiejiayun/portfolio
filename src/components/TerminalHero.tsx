import type { Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface TerminalHeroProps {
  locale: Locale;
}

const FORCE_ASCII = `  __  __    _ __   __  _____ _   _ _____   _____ ___  ____   ____ _____
 |  \\/  |  / \\\\ \\ / / |_   _| | | | ____| |  ___/ _ \\|  _ \\ / ___| ____|
 | |\\/| | / _ \\\\ V /    | | | |_| |  _|   | |_ | | | | |_) | |   |  _|
 | |  | |/ ___ \\| |     | | |  _  | |___  |  _|| |_| |  _ <| |___| |___
 |_|  |_/_/   \\_\\_|     |_| |_| |_|_____| |_|   \\___/|_| \\_\\\\____|_____|

        ____  _____  __        _____ _____ _   _   __   _____  _   _
       | __ )| ____| \\ \\      / /_ _|_   _| | | |  \\ \\ / / _ \\| | | |
       |  _ \\|  _|    \\ \\ /\\ / / | |  | | | |_| |   \\ V / | | | | | |
       | |_) | |___    \\ V  V /  | |  | | |  _  |    | || |_| | |_| |
       |____/|_____|    \\_/\\_/  |___| |_| |_| |_|    |_| \\___/ \\___/`;

const XWING_ASCII = `       __
 _____/  \\_____
==|  (o)(o)  |==
  \\____/\\____/
    /      \\
  _/________\\_`;

export function TerminalHero({ locale }: TerminalHeroProps) {
  const copy = getCopy(locale).hero;

  return (
    <section className="crt-panel crt-hero" aria-labelledby="force-heading">
      <div className="crt-boot">
        <div>
          <span className="crt-ok">[ OK ]</span> {copy.bootLine1}
        </div>
        <div>
          <span className="crt-ok">[ OK ]</span> {copy.bootLine2}
        </div>
      </div>

      <div className="crt-hero-stage">
        <div className="crt-force-wrap">
          <pre className="crt-force-ascii" aria-hidden="true">
            {FORCE_ASCII}
          </pre>
          <h1 id="force-heading" className="crt-force-heading">
            ✦ {copy.forcePhrase} ✦
          </h1>
        </div>

        <pre className="crt-xwing" aria-hidden="true">
          {XWING_ASCII}
        </pre>
      </div>

      <div className="crt-hero-foot">
        <span className="crt-force-sub">{copy.forceSub}</span>
        <span className="crt-author-quiet">{copy.authorQuiet}</span>
      </div>
    </section>
  );
}
