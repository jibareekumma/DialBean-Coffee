

import type { ReactElement } from "react";
import "../styles/Home.scss";



import logoIcon from "/icons/icon-logo.png"
import coffeeIcon from "/icons/coffee-icon.png"
import fastIcon from "/icons/fast-icon.png"
import secureIcon from "/icons/premium-icon.png"
import supportIcon from "/icons/support1-icon.png"
import plusIcon from "/icons/plus-icon.png"


import espresso from "/images/espresso.png"
import latte from "/images/latte.png"
import capuccino from "/images/capuccino.png"
import americano from "/images/americano.png"
import spilledBeans from "/images/beans-bag.png"

import search from "/icons/search.png"
import bag from "/icons/bag.png"
import play from "/icons/play.png"

import instagram from "/icons/ig.png"
import x from "/icons/x.png"
import github from "/icons/github.png"
import tiktok from "/icons/tiktok.png"
import { useNavigate } from "react-router-dom";

const navLinks = ["Home", "About", "Menu", "Our Coffee", "Contact"];

const features = [
  { id: "quality", title: "Premium Quality", 
    text: "Only the finest beans", icon: coffeeIcon },
  { id: "delivery", title: "Fast Delivery", 
    text: "Coffee, on time", icon: fastIcon },
  { id: "payment", title: "Secure Payment", 
    text: "Shop with confidence", icon: secureIcon },
  { id: "support", title: "24/7 Support", 
    text: "Always here to help", icon: supportIcon },
];

const menuItems = [
  { id: "espresso", name: "Espresso", 
    price: "$3.50", extra: false, image: espresso },
  { id: "latte", name: "Latte", 
    price: "$4.50", extra: false, image: latte },
  { id: "cappuccino", name: "Cappuccino", 
    price: "$4.50", extra: false, image: capuccino },
  { id: "americano", name: "Americano", 
    price: "$3.50", extra: true, image: americano },
];

const avatars = ["one", "two", "three", "four"];

const footerLinks = ["Home", "About", "Menu", "Contact"];



const socials = [
  {id: "1", name: "instagram", image: instagram},
   {id: "2", name: "x", image: x},
    {id: "3", name: "github", image: github},
     {id: "4", name: "tiktok", image: tiktok}
];

const Home = function (): ReactElement {
  const navigate = useNavigate();
  return (
    <div className="home flex flex-col">
      <header className="home-header">
        <div className="home-header-inner flex items-center justify-between">
          <a className="home-logo flex items-center" href="/">
            <img className="home-logo-icon" 
                src={logoIcon} 
            />
            <span className="home-logo-text">DialBean</span>
          </a>

          <nav className="home-nav">
            <ul className="home-nav-list flex items-center">
              {navLinks.map((link, index) => (
                <li className="home-nav-item" key={link}>
                  <a
                    className={
                      index === 0
                        ? "home-nav-link home-nav-link-active"
                        : "home-nav-link"
                    }
                    href="#"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="home-header-actions flex items-center">
            <button
              className="home-icon-button flex items-center justify-center"
              type="button"
              aria-label="Search"
            >
              <img src={search} 
              className="upper-dsk-icon" alt="" />
              
            </button>
            <button
              className="home-icon-button flex items-center justify-center"
              type="button"
              aria-label="Cart"
            >
             <img src={bag} 
              className="upper-dsk-icon" alt="" /> 
            </button>
                       <button
              className="home-order-button"
              type="button"
              onClick={() => navigate("/register")}
            >
              Order Now
            </button>
            <button
              className="home-menu-toggle flex items-center justify-center"
              type="button"
              aria-label="Open menu"
            >
              {/* <span className="home-icon" /> */}
            </button>
          </div>
        </div>
      </header>

      <section className="home-hero relative overflow-hidden">
        <div className="home-hero-ring absolute" />
        <div className="home-hero-inner relative flex items-center">
          <div className="home-hero-content relative">
            <h1 className="home-hero-title">
              <span className="home-hero-title-line">More Than</span>
              <span className="home-hero-title-line">Coffee.</span>
              <span className="home-hero-title-line home-hero-title-accent">
                A Lifestyle.
              </span>
            </h1>
            <p className="home-hero-text">
              Premium coffee. Exceptional taste. Delivered to your moments.
            </p>
            <div className="home-hero-actions flex items-center">
             <button
             onClick={() => navigate("/register")}
            className="home-primary-button flex items-center"
            type="button">
            <span className="home-button-label">Order Now →</span>
            </button>
              <button
                className="home-watch-button flex items-center"
                type="button"
              >
                <span className="home-watch-circle flex items-center justify-center">
                  <img src={play} alt=""
                  className="other-icon" />
                </span>
                <span className="home-button-label">Watch Story</span>
              </button>
            </div>
            <div className="home-trusted flex items-center">
              <div className="home-avatars flex items-center">
                {avatars.map((avatar) => (
                  <span
                    className={`home-avatar home-avatar-${avatar}`}
                    key={avatar}
                  />
                ))}
              </div>
              <p className="home-trusted-text">Trusted by 50k+ coffee lovers</p>
            </div>
          </div>

          <div className="home-hero-image absolute">
            <img
              className="home-hero-img"
              src="/images/hero-image.png"
              alt=""
            />
          </div>
        </div>
      </section>

      <section className="home-features">
        <ul className="home-features-list grid">
          {features.map((feature) => (
            <li
              className="home-feature flex flex-col items-center"
              key={feature.id}
            >
              <img className="features-icon" src={feature.icon}
              />
              <h3 className="home-feature-title">{feature.title}</h3>
              <p className="home-feature-text">{feature.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-about">
        <div className="home-about-inner grid">
          <div className="home-about-image">
            <img
              className="home-about-img"
                src={spilledBeans}
              alt=""
            />
          </div>
          <div className="home-about-content">
            <span className="home-section-label">About DialBean</span>
            <h2 className="home-section-title">
              <span className="home-section-title-line">Crafting Better</span>
              <span className="home-section-title-line home-title-accent">
                Coffee Experiences
              </span>
            </h2>
            <p className="home-about-text">
              At DialBean, we believe coffee is more than a drink — it's a
              moment of joy, focus and connection. Our premium blends are
              carefully sourced to bring you the perfect cup, every time.
            </p>
            <button
              className="home-outline-button flex items-center"
              type="button"
            >
              <span className="home-button-label"
                onClick = {() => navigate("/register")}
              >Learn More →</span>
            </button>
          </div>
        </div>
      </section>

      <section className="home-menu">
        <div className="home-menu-inner">
          <div className="home-menu-head flex items-end justify-between">
            <div className="home-menu-heading">
              <span className="home-section-label">Our Menu</span>
              <h2 className="home-section-title">A Cup for Every Mood</h2>
            </div>
            <a className="home-menu-link flex items-center" href="#">
              <span className="home-menu-link-long">Explore our full menu</span>
              <span className="home-menu-link-short"
                onClick = { () => navigate("/register")}
              >Explore all →</span>
              
            </a>
          </div>
          <ul className="home-menu-grid grid">
            {menuItems.map((item) => (
              <li
                className={
                  item.extra
                    ? "home-menu-card home-menu-card-extra relative flex items-end justify-between overflow-hidden"
                    : "home-menu-card relative flex items-end justify-between overflow-hidden"
                }
                key={item.id}
              >
                <div
                  className={`home-menu-card-image home-menu-card-image-${item.id} absolute`}
                >
                  <img
                    className="home-menu-card-img"
                    src={item.image}
                    alt={item.name}
                  />
                </div>
                <div className="home-menu-card-info relative">
                  <h3 className="home-menu-card-name">{item.name}</h3>
                  <p className="home-menu-card-price">{item.price}</p>
                </div>
                <button
                  className="home-menu-add relative flex items-center justify-center"
                  type="button"
                  aria-label={`Add ${item.name}`}
                >
                  <img className="plus-icon" 
                  src = {plusIcon}/>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-bottom">
        <div className="home-bottom-inner grid">
          <div className="home-testimonial flex items-center">
            <div className="home-testimonial-avatar" />
            <div className="home-testimonial-body">
              <span className="home-icon" />
              <p className="home-testimonial-text">
                DialBean has completely changed my coffee routine. The taste is
                unmatched!
              </p>
              <p className="home-testimonial-author">— Sarah Mitchell</p>
            </div>
            <div className="home-carousel-controls flex items-center">
              <button
                className="home-carousel-button flex items-center justify-center"
                type="button"
                aria-label="Previous"
              >
                <span className="home-icon" />
              </button>
              <div className="home-dots flex items-center">
                <span className="home-dot home-dot-active" />
                <span className="home-dot" />
                <span className="home-dot" />
              </div>
              <button
                className="home-carousel-button flex items-center justify-center"
                type="button"
                aria-label="Next"
              >
                
              </button>
            </div>
          </div>

          <div className="home-cta relative flex items-center overflow-hidden">
            <div className="home-cta-image absolute" />
            <div className="home-cta-content relative">
              <h2 className="home-cta-title">
                <span className="home-cta-title-line">Ready to Experience</span>
                <span className="home-cta-title-line">
                  The DialBean Difference?
                </span>
              </h2>
              <button
                className="home-primary-button flex items-center"
                type="button"
              >
                <span className="home-button-label">Order Now →</span>
                
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <div className="home-footer-inner">
          <div className="home-footer-top flex items-center justify-between">
            <a className="home-logo flex items-center" href="/">
              <span className="home-logo-icon" />
              <span className="home-logo-text">DialBean</span>
            </a>
            <nav className="home-footer-nav">
              <ul className="home-footer-list flex items-center">
                {footerLinks.map((link) => (
                  <li className="home-footer-item" key={link}>
                    <a className="home-footer-link" href="#">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <ul className="home-socials flex items-center">
              {socials.map((social) => (
                <li className="home-social-item" key={social.id}>
                  <a
                    className="home-social-link flex items-center justify-center"
                    href="#"
                    aria-label={social.name}
                  >
                    <img src={social.image} 
                    className="social-icon"  alt="" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="home-footer-bottom flex items-center justify-between">
            <p className="home-footer-tagline">Good Coffee, Good Mood.</p>
            <p className="home-footer-copy">
              © 2025 DialBean. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;