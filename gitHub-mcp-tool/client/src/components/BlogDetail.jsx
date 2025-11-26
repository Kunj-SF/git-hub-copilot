import React from 'react';
import '../foodieland/styles.css';
import '../view/figma.css';

const BlogDetail = () => {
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
            <a href="#">Contact</a>
            <a href="#">About us</a>
          </div>
          <div className="social-links">
            <a href="#"><i className="fab fa-facebook"></i></a>
            <a href="#"><i className="fab fa-twitter"></i></a>
            <a href="#"><i className="fab fa-instagram"></i></a>
          </div>
        </div>
      </nav>

      {/* Blog Detail Main Section */}
      <main className="recipe-container main-content">
        <div className="recipe-header">
          <div className="recipe-number">
            <img src="/figma-images/01.png" alt="Recipe Number" />
          </div>
          <div className="recipe-title">
            <h1>Mixed Green Salad with Mango & Avocado</h1>
            <div className="recipe-description">
              A refreshing and healthy salad packed with fresh greens, juicy mango, creamy avocado, and a zesty dressing.
            </div>
          </div>
        </div>
        <div className="recipe-main">
          <div className="recipe-image-container">
            <img src="/figma-images/image-plate.png" alt="Salad plate" className="main-plate" style={{width: '100%', maxWidth: 480, height: 'auto', borderRadius: 24}} />
            <img src="/figma-images/rucola-png.png" alt="Rucola leaves" className="rucola-decoration" style={{width: 120, top: -20, right: -30}} />
            <div className="circle-decoration" style={{width: 100, bottom: -20, left: -20}}>
              <img src="/figma-images/Ellipse-2.png" alt="Decorative circle" style={{width: '100%', height: 'auto'}} />
            </div>
          </div>
          <div className="recipe-details">
            <div className="ingredients-section">
              <h2>Ingredients</h2>
              <ul>
                <li>Fresh mixed greens</li>
                <li>Cherry tomatoes</li>
                <li>Cucumber slices</li>
                <li>Avocado</li>
                <li>Mango chunks</li>
                <li>Red onion</li>
              </ul>
            </div>
            <div className="nutrition-info">
              <img src="/figma-images/image-26.png" alt="Nutrition information" className="nutrition-image" style={{width: '100%', maxWidth: 320, height: 'auto'}} />
            </div>
          </div>
        </div>
      </main>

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
                <li><a href="#">Contact</a></li>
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

export default BlogDetail; 