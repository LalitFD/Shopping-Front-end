import { useState } from "react";
import { toast } from "react-toastify";
import "./Contact.css";

function Contact() {
  const [form, setForm] = useState({ first: "", last: "", email: "", message: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email || !form.message) {
      toast.warn("Please enter your email and message.");
      return;
    }
    toast.success("Thanks for reaching out! We'll get back to you shortly.");
    setForm({ first: "", last: "", email: "", message: "" });
  };

  return (
    <section className="lp-contact-section" id="contact">
      <div className="lp-contact-inner">
        <div className="lp-contact-head">
          <span className="lp-eyebrow">Contact</span>
          <h2 className="lp-section-title">
            Get in <span className="lp-accent">touch</span>
          </h2>
          <p className="lp-section-sub">
            Have feedback, partnership ideas, or questions about the platform? Drop us a note anytime.
          </p>
        </div>

        <div className="lp-contact-grid">
          <div className="lp-contact-info">
            <div className="lp-info-row">
              <div className="lp-info-icon"><i className="bi bi-envelope" /></div>
              <div>
                <strong>Email</strong>
                <span>hello@social.app</span>
              </div>
            </div>
            <div className="lp-info-row">
              <div className="lp-info-icon"><i className="bi bi-telephone" /></div>
              <div>
                <strong>Phone</strong>
                <span>+91 76107 12047</span>
              </div>
            </div>
            <div className="lp-info-row">
              <div className="lp-info-icon"><i className="bi bi-geo-alt" /></div>
              <div>
                <strong>Location</strong>
                <span>Vijay Nagar, Indore</span>
              </div>
            </div>
          </div>

          <form className="lp-contact-form" onSubmit={handleSubmit}>
            <div className="lp-form-row">
              <input
                type="text"
                placeholder="First name"
                value={form.first}
                onChange={(e) => setForm({ ...form, first: e.target.value })}
              />
              <input
                type="text"
                placeholder="Last name"
                value={form.last}
                onChange={(e) => setForm({ ...form, last: e.target.value })}
              />
            </div>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <textarea
              rows={4}
              placeholder="Tell us what you're building or how we can help..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
            <button type="submit" className="lp-btn-primary lp-btn-lg" style={{ width: "100%" }}>
              Send Message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Contact;
