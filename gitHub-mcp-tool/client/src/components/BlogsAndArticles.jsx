import React from 'react';
import '../foodieland/styles.css';

const BlogsAndArticles = () => {
  return (
    <div>
      {/* Navigation */}
      <nav className="navbar">
        <div className="container">
          <div className="logo">Foodieland<span className="dot">.</span></div>
          <div className="nav-links">
            <a href="#" className="active">Home</a>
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

      {/* Hero Section */}
      <header className="hero">
        <div className="container">
          <h1>Food Blog</h1>
          <p>Home Made By Your Recipe</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container main-content">
        {/* Featured Post */}
        <section className="featured-post">
          <div className="post-image">
            <img src="https://via.placeholder.com/800x500" alt="Featured Recipe" />
            <div className="post-category">Lunch</div>
          </div>
          <div className="post-content">
            <span className="post-meta">By Admin | March 10, 2025</span>
            <h2>Best Way to Store Fresh Herbs</h2>
            <p>Learn the best methods to store fresh herbs to keep them fresh for weeks...</p>
            <a href="#" className="read-more">Read More</a>
          </div>
        </section>

        {/* Blog Posts Grid */}
        <div className="blog-grid">
          {/* Blog Post 1 */}
          <article className="blog-card">
            <div className="post-image">
              <img src="https://via.placeholder.com/400x250" alt="Recipe 1" />
              <div className="post-category">Breakfast</div>
            </div>
            <div className="post-content">
              <span className="post-meta">By Admin | March 8, 2025</span>
              <h3>5 Easy Breakfast Ideas</h3>
              <p>Quick and healthy breakfast recipes to start your day right...</p>
              <a href="#" className="read-more">Read More</a>
            </div>
          </article>

          {/* Blog Post 2 */}
          <article className="blog-card">
            <div className="post-image">
              <img src="https://via.placeholder.com/400x250" alt="Recipe 2" />
              <div className="post-category">Dinner</div>
            </div>
            <div className="post-content">
              <span className="post-meta">By Admin | March 5, 2025</span>
              <h3>30-Minute Dinner Recipes</h3>
              <p>Delicious dinner recipes that can be made in just 30 minutes...</p>
              <a href="#" className="read-more">Read More</a>
            </div>
          </article>

          {/* Blog Post 3 */}
          <article className="blog-card">
            <div className="post-image">
              <img src="https://via.placeholder.com/400x250" alt="Recipe 3" />
              <div className="post-category">Dessert</div>
            </div>
            <div className="post-content">
              <span className="post-meta">By Admin | March 1, 2025</span>
              <h3>Easy Chocolate Cake Recipe</h3>
              <p>The most delicious and moist chocolate cake you'll ever make...</p>
              <a href="#" className="read-more">Read More</a>
            </div>
          </article>
        </div>

        {/* Load More Button */}
        <div className="load-more">
          <button className="btn">Load More</button>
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

export default BlogsAndArticles; 