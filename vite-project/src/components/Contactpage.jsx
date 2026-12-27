
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  MessageCircle,
  MapPin,
  ShoppingBag
} from "lucide-react";

export default function Contactpage({ user, onLogout }) {
  return (
    <div className="contact-page">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <ShoppingBag size={23} />
          </span>
          Campus <b>Chart</b>
        </Link>

        <div className="account-area">
          {user ? (
            <button
              className="outline-btn"
              onClick={onLogout}
            >
              Sign out
            </button>
          ) : (
            <Link
              className="primary-btn compact"
              to="/login"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      <main className="contact-wrap">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          Back to marketplace
        </Link>

        <span className="eyebrow purple">
          WE'RE HERE TO HELP
        </span>

        <h1>Contact Campus Chart</h1>

        <p className="muted contact-intro">
          Questions about a listing, need help using the
          marketplace, or want to report a safety concern?
          Reach out to our support team.
        </p>

        <div className="contact-cards">
          <article>
            <span className="contact-icon">
              <Mail />
            </span>

            <h3>Email support</h3>

            <p>
              For account, listing, and technical questions.
            </p>

            <a href="mailto:campuschart.support@example.com">
              campuschart.support@example.com
            </a>
          </article>

          <article>
            <span className="contact-icon">
              <ShieldCheck />
            </span>

            <h3>Safety reports</h3>

            <p>
              Use the Report button on a listing to flag
              suspected fraud for admin review.
            </p>

            <Link to="/">Browse listings</Link>
          </article>

          <article>
            <span className="contact-icon">
              <MessageCircle />
            </span>

            <h3>Contact a seller</h3>

            <p>
              Select Contact seller on a product to send
              an enquiry.
            </p>

            <Link to="/">Find a product</Link>
          </article>
        </div>

        <div className="safety-note">
          <MapPin />

          <div>
            <b>Meet safely</b>

            <p>
              Arrange collection in a public, well-lit campus
              location. Inspect the item before paying and
              never share your account password or
              verification codes.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
