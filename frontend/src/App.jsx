
import './App.css'

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <h2>🛡️ CyberShield Saathi</h2>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#tools">Safety Tools</a>
          <a href="#learn">Learn</a>
          <button className="login-btn">Login / Sign Up</button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="tag">YOUR DIGITAL SAFETY PARTNER</span>
            <h1>Stay Safe in the <span>Digital World.</span></h1>
            <p>
              Detect online scams, understand digital threats,
              and get step-by-step help to protect yourself.
              Your safety starts here.
            </p>
            <a href="#tools" className="primary-btn">
              Explore Safety Tools →
            </a>
          </div>
          <div className="shield">🛡️</div>
        </section>

        <section className="tools" id="tools">
          <h2>Your Digital Safety Toolkit</h2>
          <p className="section-subtitle">
            Everything you need to stay protected online.
          </p>

          <div className="tool-grid">
            <div className="tool-card">
              <span>🔍</span>
              <h3>Scam Scanner</h3>
              <p>Check suspicious SMS, WhatsApp messages and emails.</p>
            </div>

            <div className="tool-card">
              <span>🔗</span>
              <h3>URL Safety Checker</h3>
              <p>Identify suspicious links before you open them.</p>
            </div>

            <div className="tool-card">
              <span>🚨</span>
              <h3>Cyber Rescue</h3>
              <p>Get guidance if you clicked a link or shared an OTP.</p>
            </div>

            <div className="tool-card">
              <span>🤖</span>
              <h3>AI Safety Assistant</h3>
              <p>Understand digital threats in your preferred language.</p>
            </div>

            <div className="tool-card" id="learn">
              <span>📚</span>
              <h3>Safety Learning Lab</h3>
              <p>Learn cyber safety through quizzes and simulations.</p>
            </div>

            <div className="tool-card">
              <span>👨‍👩‍👧</span>
              <h3>Family Safety Circle</h3>
              <p>Build safer digital habits together with your family.</p>
            </div>
          </div>
        </section>

        <section className="bottom-banner">
          <h2>Think Before You Click.</h2>
          <p>Stay Alert. Stay Informed. Stay Cyber Safe.</p>
        </section>
      </main>

      <footer>
        © 2026 CyberShield Saathi | Digital Safety for Everyone
      </footer>
    </div>
  )
}

export default App
