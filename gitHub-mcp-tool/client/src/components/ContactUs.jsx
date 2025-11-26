import React from 'react';
import '../foodieland/styles.css';

const ContactUs = () => {
  return (
    <div>
      {/* Navigation */}
      <nav className="navbar">
        <div className="container">
          <div className="logo">Foodieland<span className="dot">.</span></div>
          <div className="nav-links">
            <a href="/" >Home</a>
            <a href="#">Recipes</a>
            <a href="#">Blog</a>
            <a href="/contact-us" className="active">Contact</a>
            <a href="#">About us</a>
          </div>
          <div className="social-links">
            <a href="#"><i className="fab fa-facebook"></i></a>
            <a href="#"><i className="fab fa-twitter"></i></a>
            <a href="#"><i className="fab fa-instagram"></i></a>
          </div>
        </div>
      </nav>
      {/* Divider below navigation */}
      <img src="/figma-images/contact-vector-2.png" alt="divider" style={{ width: '100%', display: 'block' }} />

      {/* Contact Section */}
      <section className="container main-content" style={{ display: 'flex', gap: 40, alignItems: 'center', marginTop: 40 }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 48, fontWeight: 600, marginBottom: 16 }}>Contact us</h1>
          <p style={{ fontSize: 18, color: '#666', marginBottom: 32 }}>We'd love to hear from you! Fill out the form and our team will get back to you soon.</p>
          <form style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 400 }}>
            <input type="text" placeholder="Your Name" style={{ padding: 12, borderRadius: 4, border: '1px solid #E5E5E5' }} />
            <input type="email" placeholder="Your Email" style={{ padding: 12, borderRadius: 4, border: '1px solid #E5E5E5' }} />
            <textarea placeholder="Your Message" rows={5} style={{ padding: 12, borderRadius: 4, border: '1px solid #E5E5E5' }} />
            <button type="submit" className="btn">Send Message</button>
          </form>
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <img src="/figma-images/contact-group-13936.png" alt="Contact Illustration" style={{ maxWidth: '100%', borderRadius: 16 }} />
        </div>
      </section>

      {/* Recommendation Recipe Section */}
      <section className="container main-content" style={{ marginTop: 80, marginBottom: 80 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ flex: 1 }}>
            <img src="/figma-images/contact-recipe-mask-group.png" alt="Recipe" style={{ width: '100%', borderRadius: 16 }} />
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 36, fontWeight: 600, marginBottom: 16 }}>Check out the delicious recipe</h2>
            <p style={{ fontSize: 18, color: '#666', marginBottom: 16 }}>Mixed Tropical Fruit Salad with Superfood Boosts</p>
            <span style={{ display: 'inline-block', background: '#F9F9F9', padding: '8px 16px', borderRadius: 20, fontWeight: 500, color: '#FF7A50', marginBottom: 16 }}>30 Minutes</span>
          </div>
        </div>
      </section>

      {/* Subscribe Card */}
      <section className="container main-content" style={{ marginBottom: 80 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, background: '#FFF', borderRadius: 16, boxShadow: '0 5px 15px rgba(0,0,0,0.05)', padding: 40 }}>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 32, fontWeight: 600, marginBottom: 16 }}>Subscribe to our Newsletter</h2>
            <form style={{ display: 'flex', gap: 10 }}>
              <input type="email" placeholder="Email Address" style={{ flex: 1, padding: 12, borderRadius: 4, border: '1px solid #E5E5E5' }} />
              <button type="submit" className="btn">Subscribe</button>
            </form>
          </div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <img src="/figma-images/contact-mask-group.png" alt="Subscribe Illustration" style={{ maxWidth: '100%', borderRadius: 16 }} />
          </div>
        </div>
      </section>

      {/* Divider above footer */}
      <img src="/figma-images/contact-vector-1.png" alt="divider" style={{ width: '100%', display: 'block', marginTop: 40 }} />
      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-about">
              <h3>Foodieland<span>.</span></h3>
              <p>Lorem ipsum dolor sit amet, consectetuipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqut enim ad minim </p>
            </div>
            <div className="footer-links">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="#">About us</a></li>
                <li><a href="#">Recipes</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="/contact-us">Contact</a></li>
              </ul>
            </div>
            <div className="footer-subscribe">
              <h4>Subscribe to our Newsletter</h4>
              <form className="subscribe-form">
                <input type="email" placeholder="Email Address" />
                <button type="submit" className="btn">Subscribe</button>
              </form>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2025 Foodieland. All rights reserved.</p>
            <div className="social-links">
              <a href="#"><i className="fab fa-facebook"></i></a>
              <a href="#"><i className="fab fa-twitter"></i></a>
              <a href="#"><i className="fab fa-instagram"></i></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ContactUs; 