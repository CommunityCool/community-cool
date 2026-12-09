import { useState } from 'react'
import { currentCommunity } from './community/sun-prairie'
import { resetDemo, updateDemo, useDemo } from './demoState'

export default function App() {
  const demo = useDemo()
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <div className="app">
      <div className="demo-tag">SAMPLE DATA — DEMO ONLY</div>

      <header className="hero">
        <h1>
          Community <span className="accent">Cool</span>
        </h1>
        <p className="sub">
          {currentCommunity.name}, {currentCommunity.state}
        </p>
      </header>

      <section className="card">
        <p className="label">Setup check</p>
        <p className="big">{demo.walletPoints} pts</p>
        <button
          className="btn primary"
          onClick={() =>
            updateDemo((s) => ({
              ...s,
              walletPoints: s.walletPoints + 50,
              lifetimePoints: s.lifetimePoints + 50,
            }))
          }
        >
          + 50 test points
        </button>
        <p className="hint">
          Tap it, then reload the page: the points stay. “Reset demo” sets
          them back to zero.
        </p>
      </section>

      <button className="btn ghost" onClick={() => setConfirmReset(true)}>
        Reset demo
      </button>

      {confirmReset && (
        <div className="overlay" role="dialog" aria-modal="true">
          <div className="dialog">
            <h2>Reset the demo?</h2>
            <p>All points, check-ins and prizes go back to the start.</p>
            <div className="row">
              <button className="btn ghost" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
              <button
                className="btn danger"
                onClick={() => {
                  resetDemo()
                  setConfirmReset(false)
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
