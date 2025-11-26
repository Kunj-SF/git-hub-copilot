import React from 'react';
import '../foodieland/styles.css';

const featuredPost = {
  image: '/figma-images/ads-01.png',
  category: 'Lunch',
  date: 'March 10, 2025',
  title: 'Best Way to Store Fresh Herbs',
  description: 'Learn the best methods to store fresh herbs to keep them fresh for weeks...',
};

const blogPosts = [
  {
    image: 'https://via.placeholder.com/400x250',
    category: 'Breakfast',
    date: 'March 8, 2025',
    title: '5 Easy Breakfast Ideas',
    description: 'Quick and healthy breakfast recipes to start your day right...'
  },
  {
    image: 'https://via.placeholder.com/400x250',
    category: 'Dinner',
    date: 'March 5, 2025',
    title: '30-Minute Dinner Recipes',
    description: 'Delicious dinner recipes that can be made in just 30 minutes...'
  },
  {
    image: 'https://via.placeholder.com/400x250',
    category: 'Dessert',
    date: 'March 1, 2025',
    title: 'Easy Chocolate Cake Recipe',
    description: "The most delicious and moist chocolate cake you'll ever make..."
  }
];

const CookingList = () => {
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
      {/* Divider SVG below navigation */}
      <img src="/figma-images/vector-2.svg" alt="divider" style={{ width: '100%', display: 'block' }} />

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
            <img src={featuredPost.image} alt="Featured Recipe" />
            <div className="post-category">{featuredPost.category}</div>
          </div>
          <div className="post-content">
            <span className="post-meta">By Admin | {featuredPost.date}</span>
            <h2>{featuredPost.title}</h2>
            <p>{featuredPost.description}</p>
            <a href="#" className="read-more">Read More</a>
          </div>
        </section>

        {/* Blog Posts Grid */}
        <div className="blog-grid">
          {blogPosts.map((post, idx) => (
            <article className="blog-card" key={idx}>
              <div className="post-image">
                <img src={post.image} alt={post.title} />
                <div className="post-category">{post.category}</div>
              </div>
              <div className="post-content">
                <span className="post-meta">By Admin | {post.date}</span>
                <h3>{post.title}</h3>
                <p>{post.description}</p>
                <a href="#" className="read-more">Read More</a>
              </div>
            </article>
          ))}
        </div>

        {/* Load More Button */}
        <div className="load-more">
          <button className="btn">Load More</button>
        </div>
      </main>

      {/* Footer */}
      {/* Divider SVG above footer */}
      <img src="/figma-images/vector-1.svg" alt="divider" style={{ width: '100%', display: 'block', marginTop: 40 }} />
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

export default CookingList; 