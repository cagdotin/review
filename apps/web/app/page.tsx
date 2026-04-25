export default function Home() {
  return (
    <main className="landing-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Native Diff Review For Coding Agents</p>
          <h1>Review diffs in a real window, then send the result back to Pi.</h1>
          <p className="lede">
            A focused monorepo for a portable diff review tool: reusable core
            logic, a React UI package, a standalone CLI, and thin adapters for
            host environments.
          </p>
          <div className="actions">
            <a className="primaryAction" href="https://github.com/cgn/diff">
              View repository
            </a>
            <a className="secondaryAction" href="#packages">
              Explore structure
            </a>
          </div>
        </div>

        <div className="hero-panel">
          <div className="terminal-card">
            <div className="terminal-bar">
              <span />
              <span />
              <span />
            </div>
            <pre>
              <code>{`packages/
  core
  ui
  cli
  pi-adapter

apps/
  web`}</code>
            </pre>
          </div>
        </div>
      </section>

      <section className="feature-grid" id="packages">
        <article>
          <h2>core</h2>
          <p>
            Review contracts, git-backed loading, scope resolution, and shared
            result formatting.
          </p>
        </article>
        <article>
          <h2>ui</h2>
          <p>
            React and shadcn-oriented review surfaces that stay independent from
            any single host.
          </p>
        </article>
        <article>
          <h2>cli</h2>
          <p>
            The main runtime shell that will open Glimpse, wire the UI, and act
            as the primary debug entrypoint.
          </p>
        </article>
        <article>
          <h2>pi-adapter</h2>
          <p>
            A thin Pi integration that hands off to the CLI and routes the
            submitted review result back to Pi.
          </p>
        </article>
      </section>

      <section className="notes">
        <div>
          <h2>Why this shape</h2>
          <p>
            The review product is centered on the standalone CLI, not on a
            single host. That keeps adapters small and the core reusable.
          </p>
        </div>
        <div>
          <h2>What comes next</h2>
          <p>
            Build out the contracts in <code>core</code>, compose the native
            window flow in <code>cli</code>, and keep the Pi adapter intentionally
            boring.
          </p>
        </div>
      </section>
    </main>
  );
}
