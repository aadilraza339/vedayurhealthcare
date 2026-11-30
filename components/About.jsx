export default function About() {
  return (
    <section className="about" id="about">
      <div className="about-copy">
        <h2>About Vedayur Healthcare</h2>
        <p>
          <b>Tradition &nbsp; | &nbsp; Purity &nbsp; | &nbsp; Wellness</b>
        </p>
        <p>
          Vedayur Healthcare is dedicated to bringing you the best of Ayurveda through pure, natural and
          time-tested formulations. Our focus is on holistic wellness, helping you live a healthier, happier
          and more balanced life.
        </p>
        <a className="btn" href="#enquiry">
          Know More →
        </a>
      </div>
      <div className="about-rating" aria-label="Customer rating">
        <div className="rating-stars" aria-hidden="true">
          ★★★★★
        </div>
        <div className="rating-score">
          4.8<span>/5</span>
        </div>
        <div className="rating-label">14,326 verified customers</div>
        <div className="rating-note">Trusted wellness care from Vedayur Healthcare</div>
      </div>
    </section>
  );
}
