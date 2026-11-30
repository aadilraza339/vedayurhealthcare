export default function Treatments() {
  return (
    <section id="treatments">
      <div className="title">
        <h2>Our Treatments</h2>
        <p>Care for Every Aspect of Your Life</p>
      </div>
      <div className="cards">
        <article className="card">
          <div
            className="card-photo"
            style={{ backgroundImage: "url('/assets/products/men-wellness.jpeg')" }}
          ></div>
          <div className="card-body">
            <h3>Men Wellness</h3>
            <p>Boost stamina, energy, vitality and overall performance naturally.</p>
            <a className="learn" href="#enquiry">
              Learn More →
            </a>
          </div>
        </article>
        <article className="card">
          <div
            className="card-photo"
            style={{ backgroundImage: "url('/assets/products/skin-care.jpeg')" }}
          ></div>
          <div className="card-body">
            <h3>Skin Care</h3>
            <p>Clear, healthy and glowing skin with the power of Ayurveda.</p>
            <a className="learn" href="#enquiry">
              Learn More →
            </a>
          </div>
        </article>
        <article className="card">
          <div
            className="card-photo"
            style={{ backgroundImage: "url('/assets/products/hair-care.jpeg')" }}
          ></div>
          <div className="card-body">
            <h3>Hair Care</h3>
            <p>Stronger, thicker and healthier hair — naturally.</p>
            <a className="learn" href="#enquiry">
              Learn More →
            </a>
          </div>
        </article>
        <article className="card">
          <div
            className="card-photo"
            style={{ backgroundImage: "url('/assets/products/immunity-booster.jpeg')" }}
          ></div>
          <div className="card-body">
            <h3>Immunity Booster</h3>
            <p>Build your natural defence and stay healthy, every day.</p>
            <a className="learn" href="#enquiry">
              Learn More →
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
