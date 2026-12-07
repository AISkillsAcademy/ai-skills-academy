
import "./App.css";

function App() {
  // Link de pagamento configurado por variável de ambiente
  const paymentLink = import.meta.env.VITE_STRIPE_PAYMENT_LINK;

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <a href="#home" className="logo">
          <span className="logo-icon">AI</span>
          <span>AI Skills Academy</span>
        </a>

        <nav className="nav">
          <a href="#home">Home</a>
          <a href="#courses">Products</a>
          <a href="#about">About</a>
          <a href="#faq">FAQ</a>
        </nav>

        <a href="#courses" className="header-button">
          Explore products
        </a>
      </header>

      <main>
        {/* HERO */}
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="tag">LEARN AI. WORK SMARTER.</span>

            <h1>
              Build your skills.
              <br />
              <span>Unlock your potential.</span>
            </h1>

            <p>
              Discover practical digital resources designed to help you
              use artificial intelligence, improve your skills and work
              smarter.
            </p>

            <a href="#courses" className="primary-button">
              Explore our products →
            </a>

            <div className="hero-benefits">
              <span>✓ Practical content</span>
              <span>✓ Instant digital access</span>
              <span>✓ Learn at your own pace</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <span className="visual-label">YOUR NEXT SKILL</span>

              <div className="visual-icon">✦</div>

              <h2>Artificial Intelligence</h2>

              <p>
                Knowledge that transforms the way you work.
              </p>

              <div className="visual-line"></div>

              <span className="visual-footer">
                AI SKILLS ACADEMY
              </span>
            </div>
          </div>
        </section>

        {/* PRODUCTS */}
        <section className="courses" id="courses">
          <div className="section-heading">
            <span className="tag">OUR DIGITAL PRODUCTS</span>

            <h2>Learn new skills. Grow your business.</h2>

            <p>
              Practical digital resources to help you work smarter
              with artificial intelligence.
            </p>
          </div>

          <div className="product-grid">
            <article className="product-card">
              <div className="product-cover">
                <span className="discount">61% OFF</span>

                <img
                  src="/images/prompts-comerciales.png"
                  alt="Prompts Comerciales con Inteligencia Artificial"
                  className="product-cover-image"
                />
              </div>

              <div className="product-info">
                <span className="product-category">
                  BUSINESS & AI
                </span>

                <h3>
                  Prompts Comerciales con Inteligencia Artificial
                </h3>

                <p>
                  Aprende a utilizar la inteligencia artificial para
                  mejorar tus estrategias de venta, optimizar procesos
                  comerciales y desarrollar mejores resultados.
                </p>

                <div className="product-price">
                  <span className="old-price">€49,90</span>
                  <strong>€19,35</strong>
                </div>

                {/* STRIPE CHECKOUT */}
                {paymentLink ? (
                  <a
                    href={paymentLink}
                    className="buy-button"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Buy Now →
                  </a>
                ) : (
                  <span
                    className="buy-button"
                    aria-disabled="true"
                  >
                    Payment link coming soon
                  </span>
                )}

                <span className="product-note">
                  Digital product · Instant access
                </span>
              </div>
            </article>
          </div>
        </section>

        {/* ABOUT */}
        <section className="about" id="about">
          <div className="about-content">
            <span className="tag">ABOUT US</span>

            <h2>Knowledge for a smarter future.</h2>

            <p>
              AI Skills Academy is dedicated to making digital
              knowledge practical and accessible. Our resources
              help individuals and businesses develop skills,
              improve productivity and make better use of technology.
            </p>
          </div>

          <div className="about-highlight">
            <span className="highlight-icon">✦</span>

            <h3>Learn something valuable today.</h3>

            <p>
              Practical knowledge. Real applications. New possibilities.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="faq" id="faq">
          <div className="section-heading">
            <span className="tag">
              FREQUENTLY ASKED QUESTIONS
            </span>

            <h2>Questions? We've got answers.</h2>
          </div>

          <div className="faq-item">
            <h3>How do I receive my product?</h3>

            <p>
              After completing your purchase, you will receive
              instructions to access your digital product.
            </p>
          </div>

          <div className="faq-item">
            <h3>Are the products digital?</h3>

            <p>
              Yes. Our products are digital resources that you can
              access online after purchase.
            </p>
          </div>

          <div className="faq-item">
            <h3>Can I study at my own pace?</h3>

            <p>
              Yes. You can use the materials at your own pace
              and revisit the content whenever you need.
            </p>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="logo footer-logo">
          <span className="logo-icon">AI</span>
          <span>AI Skills Academy</span>
        </a>

        <p>Learn AI. Work Smarter.</p>

        <span className="copyright">
          © 2026 AI Skills Academy. All rights reserved.
        </span>
      </footer>
    </div>
  );
}

export default App;
