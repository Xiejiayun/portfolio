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

export function TerminalHero() {
  return (
    <section className="crt-panel crt-hero" aria-labelledby="force-heading">
      <div className="crt-boot">
        <span className="crt-ok">[ OK ]</span> REBEL TERMINAL // SIGNAL LOCKED
      </div>

      <div className="crt-hero-stage">
        <div className="crt-force-wrap">
          <h1 id="force-heading" className="sr-only">
            May the Force be with You
          </h1>
          <pre className="crt-force-ascii" aria-hidden="true">
            {FORCE_ASCII}
          </pre>
        </div>

        <pre className="crt-xwing" aria-hidden="true">
          {XWING_ASCII}
        </pre>
      </div>
    </section>
  );
}
