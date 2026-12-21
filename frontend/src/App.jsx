

import { useState, useEffect } from 'react';
import { createWorker } from 'tesseract.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import { auth } from './firebase';
import './App.css';

const tools = [
  { icon: '🔍', title: 'Scam Scanner', desc: 'Analyze suspicious messages and emails.', tag: 'AI ANALYSIS' },
  { icon: '🔗', title: 'URL Safety Checker', desc: 'Check suspicious links before opening.', tag: 'LINK SECURITY' },
  { icon: '🚨', title: 'Cyber Rescue', desc: 'Get help after a cyber incident.', tag: 'EMERGENCY HELP' },
  { icon: '🤖', title: 'AI Safety Assistant', desc: 'Get digital safety guidance in your language.', tag: 'AI ASSISTANT' },
  { icon: '📚', title: 'Learning Lab', desc: 'Learn through quizzes and simulations.', tag: 'LEARNING' },
  { icon: '👨‍👩‍👧', title: 'Family Safety Circle', desc: 'Build safer digital habits together.', tag: 'FAMILY SAFETY' }
];

const warningRules = [
  { words: ['otp', 'one time password', 'share your code', 'verification code'], reason: 'Requests for OTP or verification codes can lead to account takeover.', risk: 'High' },
  { words: ['password', 'bank details', 'pin number', 'cvv', 'atm pin'], reason: 'The message requests sensitive banking or account information.', risk: 'High' },
  { words: ['urgent', 'immediately', 'account blocked', 'account suspended', 'act now'], reason: 'Urgent language may pressure you into making unsafe decisions.', risk: 'Medium' },
  { words: ['lottery', 'winner', 'won a prize', 'free gift', 'claim reward'], reason: 'Unexpected prizes and rewards may be used to attract victims.', risk: 'Medium' },
  { words: ['click here', 'verify now', 'unknown link', 'http://'], reason: 'The message encourages clicking a link that should be checked first.', risk: 'Medium' },
  { words: ['ओटीपी', 'ओटीपी बताएं', 'पासवर्ड', 'बैंक विवरण', 'पिन नंबर', 'सीवीवी'], reason: 'यह संदेश संवेदनशील बैंकिंग या अकाउंट जानकारी मांग सकता है।', risk: 'High' },
  { words: ['तुरंत', 'अभी करें', 'खाता बंद', 'खाता ब्लॉक', 'इनाम', 'लॉटरी', 'पुरस्कार'], reason: 'जल्दी निर्णय लेने का दबाव या अनपेक्षित इनाम धोखाधड़ी का संकेत हो सकता है।', risk: 'Medium' },
  { words: ['ओटीपी सांगा', 'पासवर्ड', 'बँक तपशील', 'पिन नंबर', 'सीव्हीव्ही'], reason: 'हा संदेश संवेदनशील बँकिंग किंवा खाते माहिती मागत असू शकतो.', risk: 'High' },
  { words: ['तात्काळ', 'लगेच करा', 'खाते बंद', 'खाते ब्लॉक', 'बक्षीस', 'लॉटरी', 'मोफत'], reason: 'घाई करण्याचा दबाव किंवा अनपेक्षित बक्षीस हा फसवणुकीचा संकेत असू शकतो.', risk: 'Medium' }
];

function analyzeMessage(text) {
  const normalized = text.toLowerCase();
  const findings = [];

  warningRules.forEach(rule => {
    const matched = rule.words.filter(word => normalized.includes(word.toLowerCase()));
    if (matched.length > 0) {
      findings.push({ ...rule, matched });
    }
  });

  const hasHigh = findings.some(item => item.risk === 'High');
  const hasMedium = findings.some(item => item.risk === 'Medium');

  const risk = hasHigh ? 'High' : hasMedium ? 'Medium' : 'Low';

  return {
    risk,
    findings,
    summary: risk === 'High'
      ? 'Strong warning signs detected. Do not share personal or banking information.'
      : risk === 'Medium'
      ? 'Some suspicious signs were detected. Verify the sender independently.'
      : 'No listed warning patterns were found. This does not guarantee that the message is safe.'
  };
}
function getAssistantResponse(question) {
  const text = question.toLowerCase();

  if (
    text.includes('otp') ||
    text.includes('ओटीपी') ||
    text.includes('ओटिपी')
  ) {
    return '🔐 Never share your OTP with anyone. If you have already shared it, contact your bank or service provider immediately and secure your account.';
  }

  if (
    text.includes('money') ||
    text.includes('पैसे') ||
    text.includes('पैसा')
  ) {
    return '💳 If you lost money in a cyber fraud in India, call 1930 immediately and report the incident at cybercrime.gov.in. Also contact your bank.';
  }

  if (
    text.includes('password') ||
    text.includes('पासवर्ड')
  ) {
    return '🔑 Change your password immediately using the official website. Sign out of other sessions and enable two-factor authentication.';
  }

  if (
    text.includes('link') ||
    text.includes('लिंक')
  ) {
    return '🔗 Do not open suspicious links. Never enter personal information on unknown websites. Verify the domain using the official website.';
  }

  if (
    text.includes('scam') ||
    text.includes('fraud') ||
    text.includes('फसवणूक') ||
    text.includes('धोखाधड़ी')
  ) {
    return '🚨 Do not share personal details or send money. Verify the sender independently. If money is lost in India, call 1930 and report at cybercrime.gov.in.';
  }

  return '🛡️ Stay alert! Never share OTP, passwords, PIN or banking details. Verify suspicious messages through official sources. Please describe your problem in more detail.';
}
function getRescueGuidance(type) {
  const guidance = {
    'Clicked a Link': {
      title: 'You clicked a suspicious link',
      steps: [
        'Close the suspicious website.',
        'Do not enter OTP, passwords or banking details.',
        'Check whether any unknown file was downloaded.',
        'If you entered credentials, change your password using the official website.',
        'If you notice suspicious activity, contact the relevant service provider.'
      ]
    },
    'Shared OTP': {
      title: 'You shared an OTP',
      steps: [
        'Contact your bank or relevant service provider immediately.',
        'Check your account for unauthorized activity.',
        'Change affected account credentials.',
        'Block or secure affected banking services if necessary.',
        'Report financial cyber fraud by calling 1930 in India.'
      ]
    },
    'Lost Money': {
      title: 'You lost money in a suspected cyber fraud',
      steps: [
        'Call 1930 immediately in India.',
        'Report the incident at cybercrime.gov.in.',
        'Contact your bank immediately and request assistance.',
        'Keep transaction IDs, messages and screenshots as evidence.',
        'Never pay anyone promising guaranteed recovery of your money.'
      ]
    },
    'Shared Password': {
      title: 'You shared your password',
      steps: [
        'Change your password immediately using the official website or app.',
        'Sign out of other active sessions.',
        'Enable two-factor authentication.',
        'Change the same password on other accounts if reused.',
        'Check account activity for unauthorized access.'
      ]
    }
  };

  return guidance[type];
}
function analyzeURL(input) {
  const value = input.trim();

  if (!value) {
    return { error: 'Please enter a URL.' };
  }

  let url;

  try {
    url = new URL(
      /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(value)
        ? value
        : `https://${value}`
    );
  } catch {
    return { error: 'Invalid URL. Please enter a valid website address.' };
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    return { error: 'Only HTTP and HTTPS website URLs are supported.' };
  }

  const findings = [];
  const host = url.hostname.toLowerCase();
  const fullURL = value.toLowerCase();

  const shorteners = [
    'bit.ly', 'tinyurl.com', 't.co',
    'goo.gl', 'is.gd', 'cutt.ly'
  ];

  const suspiciousWords = [
    'login', 'verify', 'account-update',
    'free-prize', 'claim-reward', 'urgent',
    'banking', 'password-reset'
  ];

  const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

  if (url.protocol === 'http:') {
    findings.push('This URL uses HTTP instead of encrypted HTTPS.');
  }

  if (isIP) {
    findings.push('The website uses an IP address instead of a normal domain name.');
  }

  if (shorteners.includes(host)) {
    findings.push('This is a shortened URL. Its final destination is not visible here.');
  }

  if (url.username || url.password) {
    findings.push('The URL contains embedded username or password information.');
  }

  if (host.includes('xn--')) {
    findings.push('The domain uses encoded international characters. Check for lookalike domains.');
  }

  const matchedWords = suspiciousWords.filter(word =>
    fullURL.includes(word)
  );

  if (matchedWords.length > 0) {
    findings.push(`Suspicious URL terms detected: ${matchedWords.join(', ')}.`);
  }

  const risk =
    isIP || url.username || url.password
      ? 'High'
      : findings.length >= 2
      ? 'High'
      : findings.length === 1
      ? 'Medium'
      : 'Low';

  return {
    risk,
    host,
    findings,
    summary:
      risk === 'High'
        ? 'Multiple or serious warning signs were found. Avoid opening this link until independently verified.'
        : risk === 'Medium'
        ? 'A warning sign was found. Verify the destination before proceeding.'
        : 'No listed warning patterns were detected. This does not prove that the website is safe.'
  };
}

function App() {
  const [user, setUser] = useState(null);
  const [isSignup, setIsSignup] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState('Overview');

  const [scanText, setScanText] = useState('');
  const [scanType, setScanType] = useState('WhatsApp');
  const [scanResult, setScanResult] = useState(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlResult, setUrlResult] = useState(null);
  const [rescueType, setRescueType] = useState('');
  const [assistantQuestion, setAssistantQuestion] = useState('');
  const [assistantReply, setAssistantReply] = useState('');
  const [screenshot, setScreenshot] = useState(null);
const [ocrText, setOcrText] = useState('');
  useEffect(() => {
    return onAuthStateChanged(auth, setUser);
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (isSignup) {
        await createUserWithEmailAndPassword(auth, email, password);
        setMessage('Account created successfully!');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setMessage('Login successful!');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setShowAuth(false);
    setActive('Overview');
  };

  const handleScan = () => {
    if (!scanText.trim()) {
      setScanResult(null);
      return;
    }
    setScanResult(analyzeMessage(scanText));
  };

  if (user) {
    const handleScreenshotChange = (event) => {
  const file = event.target.files[0];

  if (file) {
    setScreenshot(file);
    setOcrText('');
  }
};
const scanScreenshot = async () => {
  if (!screenshot) {
    alert('Please upload a screenshot first.');
    return;
  }

  try {
    const worker = await createWorker('eng');
    const result = await worker.recognize(screenshot);

    setOcrText(result.data.text);
    await worker.terminate();
  } catch (error) {
    console.error('OCR Error:', error);
    alert('Unable to read screenshot.');
  }
};
    return (
      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="brand">
            <span className="brand-icon">🛡️</span>
            <div>CyberShield<span>Saathi</span></div>
          </div>

          <p className="side-label">WORKSPACE</p>
          {['Overview', 'Scam Scanner', 'URL Checker', 'Cyber Rescue', 'AI Assistant'].map(item => (
            <button key={item} className={`side-link ${active === item ? 'active' : ''}`} onClick={() => setActive(item)}>
              <span>{ { Overview: '◈', 'Scam Scanner': '⌕', 'URL Checker': '↗', 'Cyber Rescue': '⚡', 'AI Assistant': '✧' }[item] }</span>
              {item}
            </button>
          ))}

          <p className="side-label">MORE</p>
          {['Learning Lab', 'Family Safety', 'My Profile'].map(item => (
            <button key={item} className={`side-link ${active === item ? 'active' : ''}`} onClick={() => setActive(item)}>
              <span>◇</span>{item}
            </button>
          ))}

          <div className="sidebar-bottom">
            <div className="profile-mini">
              <div className="avatar">{user.email?.[0]?.toUpperCase()}</div>
              <div className="profile-email">{user.email}</div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>↪ Logout</button>
          </div>
        </aside>

        <main className="dashboard-main">
          <header className="topbar">
            <div>
              <p className="eyebrow">CYBERSECURITY WORKSPACE</p>
              <h2>{active}</h2>
            </div>
            <div className="topbar-right">
              <span className="online-dot"></span>
              <span>Protection Workspace</span>
              <div className="avatar">{user.email?.[0]?.toUpperCase()}</div>
            </div>
          </header>

          {active === 'Overview' ? (
            <>
              <section className="welcome-banner">
                <div>
                  <span className="tagline">YOUR DIGITAL SAFETY PARTNER</span>
                  <h1>Welcome back, <span>Saathi!</span></h1>
                  <p>Your digital safety journey starts with awareness. Stay alert and stay protected.</p>
                  <button className="neon-btn" onClick={() => setActive('Scam Scanner')}>Explore Security Tools →</button>
                </div>
                <div className="big-shield">🛡️</div>
              </section>

              <section className="stats-grid">
                <div className="stat-card"><span>🛡️</span><p>Account Status</p><h3>Active</h3><small>Firebase authenticated</small></div>
                <div className="stat-card"><span>🔍</span><p>Scans Completed</p><h3>0</h3><small>Activity tracking coming soon</small></div>
                <div className="stat-card"><span>📚</span><p>Learning Progress</p><h3>0%</h3><small>Start your learning journey</small></div>
                <div className="stat-card"><span>⚡</span><p>Safety Score</p><h3>--</h3><small>Score not calculated yet</small></div>
              </section>

              <div className="section-heading">
                <div><p className="eyebrow">PROTECTION CENTER</p><h2>Your Security Toolkit</h2></div>
                <span className="coming-label">6 MODULES</span>
              </div>

              <section className="dashboard-tools">
                {tools.map(tool => (
                  <button className="dashboard-tool" key={tool.title} onClick={() => setActive(tool.title)}>
                    <div className="tool-top"><span className="tool-icon">{tool.icon}</span><span className="tool-arrow">↗</span></div>
                    <small>{tool.tag}</small><h3>{tool.title}</h3><p>{tool.desc}</p>
                  </button>
                ))}
              </section>

              <section className="activity-panel">
                <div><p className="eyebrow">YOUR ACCOUNT</p><h2>Account Information</h2></div>
                <p>Signed in as <strong>{user.email}</strong></p>
                <p className="muted">Your account is connected to Firebase Authentication.</p>
              </section>
            </>
          ) : active === 'Scam Scanner' ? (
            <section className="scanner-panel">
              <p className="eyebrow">MULTI-LANGUAGE MESSAGE ANALYSIS</p>
              <h1>🛡️ Scam Scanner</h1>
              <p className="muted">Check suspicious SMS, WhatsApp messages and emails before responding.</p>

              <label>Message Source</label>
              <select value={scanType} onChange={e => setScanType(e.target.value)}>
                <option>WhatsApp</option>
                <option>SMS</option>
                <option>Email</option>
                <option>Other</option>
              </select>

              <label>Paste your message here</label>
              <textarea
                rows="7"
                value={scanText}
                onChange={e => { setScanText(e.target.value); setScanResult(null); }}
                placeholder="Paste a suspicious message in English, मराठी किंवा हिंदी..."
              />

              <button className="neon-btn" onClick={handleScan}>🔍 Analyze Message</button>
              <button className="logout-btn" onClick={() => { setScanText(''); setScanResult(null); }}>Clear</button>

              {scanResult && (
                <div className="scan-result">
                  <h2>Analysis Result</h2>
                  <h3 className={`risk-${scanResult.risk.toLowerCase()}`}>Risk Level: {scanResult.risk}</h3>
                  <p>{scanResult.summary}</p>

                  {scanResult.findings.length > 0 ? (
                    <>
                      <h3>Warning Signs Found</h3>
                      {scanResult.findings.map((item, index) => (
                        <div className="finding-card" key={index}>
                          <strong>{item.matched.join(', ')}</strong>
                          <p>{item.reason}</p>
                        </div>
                      ))}
                    </>
                  ) : (
                    <p>No known warning keywords matched. Unknown or new scams may still be dangerous.</p>
                  )}

                  <h3>Safety Recommendations</h3>
                  <ul>
                    <li>Never share OTP, passwords, PIN or CVV.</li>
                    <li>Do not open unexpected links or attachments.</li>
                    <li>Verify requests through the official website or phone number.</li>
                    <li>If money is lost in India, contact your bank immediately and call 1930 or report at cybercrime.gov.in.</li>
                  </ul>
                  <small>Source: {scanType} · Rule-based prototype · Not a verified AI prediction.</small>
                </div>
              )}
            </section>
                    ) : active === 'URL Checker' || active === 'URL Safety Checker' ? (
            <section className="scanner-panel">
              <p className="eyebrow">LINK SECURITY ANALYSIS</p>
              <h1>🔗 URL Safety Checker</h1>
              <p className="muted">
                Check suspicious website links before opening them.
              </p>

              <label>Enter Website URL</label>
              <input
                type="text"
                value={urlInput}
                onChange={e => {
                  setUrlInput(e.target.value);
                  setUrlResult(null);
                }}
                placeholder="Example: https://example.com"
              />

              <button
                className="neon-btn"
                onClick={() => setUrlResult(analyzeURL(urlInput))}
              >
                🔍 Check URL
              </button>

              <button
                className="logout-btn"
                onClick={() => {
                  setUrlInput('');
                  setUrlResult(null);
                }}
              >
                Clear
              </button>

              {urlResult && (
                <div className="scan-result">
                  {urlResult.error ? (
                    <p className="risk-high">{urlResult.error}</p>
                  ) : (
                    <>
                      <h2>URL Analysis Result</h2>
                      <h3 className={`risk-${urlResult.risk.toLowerCase()}`}>
                        Risk Level: {urlResult.risk}
                      </h3>
                      <p><strong>Website:</strong> {urlResult.host}</p>
                      <p>{urlResult.summary}</p>

                      <h3>Warning Signs</h3>
                      {urlResult.findings.length > 0 ? (
                        <ul>
                          {urlResult.findings.map((item, index) => (
                            <li key={index}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>No listed warning patterns detected.</p>
                      )}

                      <h3>Safety Advice</h3>
                      <ul>
                        <li>Never enter OTP, passwords or banking details on unknown websites.</li>
                        <li>Verify the domain name carefully.</li>
                        <li>HTTPS alone does not prove a website is safe.</li>
                      </ul>

                      <small>
                        Rule-based URL checker · The link is not opened or visited.
                        Low risk does not guarantee safety.
                      </small>
                    </>
                  )}
                </div>
              )}
            </section>
                      
) : active === 'AI Assistant' || active === 'AI Safety Assistant' ? (
  <section className="scanner-panel">
    <p className="eyebrow">MULTILINGUAL DIGITAL SAFETY SUPPORT</p>
    <h1>🤖 AI Safety Assistant</h1>

    <p className="muted">
      Ask your digital safety questions in English, Marathi or Hindi.
    </p>

    <label>Ask Your Question</label>

    <textarea
      rows="5"
      value={assistantQuestion}
      onChange={e => {
        setAssistantQuestion(e.target.value);
        setAssistantReply('');
      }}
      placeholder="Example: मी OTP शेअर केला, आता काय करू?"
    />

    <button
      className="neon-btn"
      onClick={() => {
        if (assistantQuestion.trim()) {
          setAssistantReply(getAssistantResponse(assistantQuestion));
        }
      }}
    >
      🤖 Ask Assistant
    </button>

    <button
      className="logout-btn"
      onClick={() => {
        setAssistantQuestion('');
        setAssistantReply('');
      }}
    >
      Clear
    </button>

    {assistantReply && (
      <div className="scan-result">
        <h2>🛡️ Assistant Response</h2>
        <p>{assistantReply}</p>
        <small>Rule-based prototype · Verify urgent advice with official sources.</small>
      </div>
    )}
  </section>

) : active === 'Cyber Rescue' ? (
  <section className="scanner-panel">
    <p className="eyebrow">EMERGENCY DIGITAL SUPPORT</p>
    <h1>🛡️ Cyber Rescue Center</h1>

    <p className="muted">
      Tell us what happened. We will guide you through the next steps.
    </p>

    <h2>What happened to you?</h2>

    <div className="rescue-options">
      <button onClick={() => setRescueType('Clicked a Link')}>🔗 Clicked a Link</button>
      <button onClick={() => setRescueType('Shared OTP')}>🔐 Shared OTP</button>
      <button onClick={() => setRescueType('Lost Money')}>💳 Lost Money</button>
      <button onClick={() => setRescueType('Shared Password')}>🔑 Shared Password</button>
    </div>

    {rescueType && (
      <div className="scan-result">
        <h2>🚨 Emergency Guidance</h2>
        <h3>{getRescueGuidance(rescueType).title}</h3>
        <p>Follow these steps immediately:</p>

        <ol>
          {getRescueGuidance(rescueType).steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>

        <button className="logout-btn" onClick={() => setRescueType('')}>
          ← Change Situation
        </button>
            </div>
    )}
  </section>
          ) : (
            <section className="module-placeholder">
              <div className="module-symbol">🛡️</div>
              <p className="eyebrow">CYBERSHIELD SAATHI MODULE</p>
              <h1>{active}</h1>
              <p>This module's interface and functionality will be developed in the next phase.</p>
              <button className="neon-btn" onClick={() => setActive('Overview')}>
                ← Back to Overview
              </button>
            </section>
          )}
          

          <footer className="dashboard-footer">
            © 2026 CyberShield Saathi · Digital Safety for Everyone
          </footer>
        </main>
      </div>
    );
  }

  return (
    <div className="dark-home">
      <nav className="home-nav">
        <a className="brand" href="#home"><span className="brand-icon">🛡️</span><div>CyberShield<span>Saathi</span></div></a>
        <div className="home-links">
          <a href="#home">Home</a><a href="#tools">Security Tools</a><a href="#about">About</a>
          <button className="nav-cta" onClick={() => { setShowAuth(true); setIsSignup(false); }}>Login / Sign Up ↗</button>
        </div>
      </nav>

      <main>
        <section className="home-hero" id="home">
          <div className="hero-copy">
            <span className="hero-badge"><span className="online-dot"></span> YOUR DIGITAL SAFETY PARTNER</span>
            <h1>Stay one step ahead of <span>Cyber Threats.</span></h1>
            <p>Detect online scams, understand digital threats and get personalized guidance to protect yourself in the digital world.</p>
            <div className="hero-actions">
              <button className="neon-btn" onClick={() => { setShowAuth(true); setIsSignup(true); }}>Get Started Free →</button>
              <a className="text-link" href="#tools">Explore Security Tools ↘</a>
            </div>
            <div className="hero-note">✦ Awareness is your first line of defence.</div>
          </div>
          <div className="hero-art">
            <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
            <div className="hero-shield">🛡️</div>
            <div className="floating-chip chip-one">✓ Digital Safety</div>
            <div className="floating-chip chip-two">✦ AI Powered Concept</div>
          </div>
        </section>

        <section className="home-tools" id="tools">
          <div className="section-heading">
            <div><p className="eyebrow">ALL-IN-ONE PROTECTION</p><h2>Your Digital Safety Toolkit</h2><p className="muted">Explore the tools planned for your digital protection.</p></div>
          </div>
          <div className="dashboard-tools">
            {tools.map(tool => (
              <article className="dashboard-tool" key={tool.title}>
                <div className="tool-top"><span className="tool-icon">{tool.icon}</span><span className="tool-arrow">↗</span></div>
                <small>{tool.tag}</small><h3>{tool.title}</h3><p>{tool.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="home-about" id="about">
          <p className="eyebrow">THINK BEFORE YOU CLICK</p>
          <h2>Stay Alert. Stay Informed.<span> Stay Cyber Safe.</span></h2>
          <p>CyberShield Saathi aims to make digital safety understandable and accessible to everyone.</p>
        </section>
      </main>

      <footer className="dashboard-footer home-footer">© 2026 CyberShield Saathi · Digital Safety for Everyone</footer>

      {showAuth && (
        <div className="auth-overlay">
          <div className="auth-modal">
            <button className="modal-close" onClick={() => { setShowAuth(false); setMessage(''); }}>×</button>
            <div className="modal-logo">🛡️</div>
            <p className="eyebrow">WELCOME TO CYBERSHIELD SAATHI</p>
            <h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2>
            <p className="muted">{isSignup ? 'Start your digital safety journey.' : 'Sign in to your safety workspace.'}</p>
            <form className="auth-form" onSubmit={handleAuth}>
              <label>Email Address</label>
              <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
              <label>Password</label>
              <input type="password" placeholder="Minimum 6 characters" value={password} onChange={e => setPassword(e.target.value)} minLength={6} required />
              <button className="neon-btn auth-submit" disabled={loading}>{loading ? 'Please wait...' : isSignup ? 'Create Account →' : 'Login →'}</button>
            </form>
            {message && <p className="auth-message">{message}</p>}
            <p className="auth-switch">{isSignup ? 'Already have an account?' : "Don't have an account?"}
              <button onClick={() => { setIsSignup(!isSignup); setMessage(''); }}>{isSignup ? ' Login' : ' Sign Up'}</button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
