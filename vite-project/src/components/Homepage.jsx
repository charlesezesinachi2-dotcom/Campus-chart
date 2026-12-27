import { useEffect, useMemo, useState } from "react";

import {
  Search,
  ShoppingBag,
  Heart,
  ShoppingCart,
  Tag,
  MapPin,
  ShieldAlert,
  Menu,
  X,
  SlidersHorizontal,
  PackageOpen,
  ImagePlus,
  ArrowLeft,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import { api, imageUrl } from "../Api";

const categories = [
  "All",
  "Electronics",
  "Books",
  "Utensils",
  "Cycles",
  "Others",
];

const money = (value) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatProduct = (product) => ({
  ...product,
  id: String(product.id),
  sellerId: product.seller_id || product.sellerId,
  sellerName:
    product.seller?.full_name ||
    product.sellerName ||
    "Campus seller",
  image: product.image_url || product.image,
  locationName: product.location_name || product.locationName,
  latitude:
    product.latitude !== null &&
    product.latitude !== undefined
      ? Number(product.latitude)
      : null,
  longitude:
    product.longitude !== null &&
    product.longitude !== undefined
      ? Number(product.longitude)
      : null,
});

// =====================================================
// SELL PAGE
// =====================================================

function SellPage({ user, onBack }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [contact, setContact] = useState("");
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function handleImage(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Please select an image smaller than 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
      setImageFile(file);
      setMessage("");
    };

    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      !name.trim() ||
      !price ||
      !description.trim() ||
      !category ||
      !contact.trim() ||
      !imageFile
    ) {
      setMessage("Please complete all fields and upload an image.");
      return;
    }

    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      setMessage("Please enter a valid price.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("price", String(Number(price)));
      formData.append("description", description.trim());
      formData.append("category", category);
      formData.append("contact", contact.trim());
      formData.append("locationName", "Campus");
      formData.append("image", imageFile);

      await api.post("/products", formData);

      setName("");
      setPrice("");
      setDescription("");
      setCategory("");
      setContact("");
      setImage("");
      setImageFile(null);

      setMessage(
        "Your item has been submitted. It will appear on the marketplace after admin approval."
      );
    } catch (error) {
      console.error("Product submission error:", error);

      setMessage(
        error.response?.data?.message ||
          "Could not submit your item. Please log in again and try."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={sellStyles.page}>
      <div style={sellStyles.card}>
        <button
          type="button"
          onClick={onBack}
          style={sellStyles.back}
        >
          <ArrowLeft size={18} />
          Back to Homepage
        </button>

        <h2 style={sellStyles.heading}>Upload to Sell</h2>

        <form
          onSubmit={handleSubmit}
          style={sellStyles.form}
        >
          <label style={sellStyles.imageUpload}>
            {image ? (
              <img
                src={image}
                alt="Product preview"
                style={sellStyles.preview}
              />
            ) : (
              <div style={sellStyles.imagePlaceholder}>
                <ImagePlus size={30} />
                <span>Add Picture Here</span>
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={handleImage}
              style={{ display: "none" }}
            />
          </label>

          <input
            type="text"
            placeholder="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={sellStyles.input}
          />

          <input
            type="number"
            placeholder="price"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            style={sellStyles.input}
          />

          <textarea
            placeholder="desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={sellStyles.textarea}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={sellStyles.input}
          >
            <option value="">Category</option>

            {categories.slice(1).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            style={sellStyles.input}
          />

          {message && (
            <p style={sellStyles.message}>{message}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            style={sellStyles.submit}
          >
            {saving ? "POSTING..." : "POST ITEM"}
          </button>
        </form>
      </div>
    </div>
  );
}

// =====================================================
// SELL PAGE STYLES
// =====================================================

const sellStyles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background: "#f0f2f7",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "35px 20px",
    boxSizing: "border-box",
  },

  card: {
    width: "100%",
    maxWidth: "520px",
    background: "#fff",
    padding: "25px 22px",
    borderRadius: "14px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
    boxSizing: "border-box",
  },

  back: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    border: "none",
    background: "transparent",
    color: "#555",
    cursor: "pointer",
    marginBottom: "15px",
    fontSize: "14px",
  },

  heading: {
    textAlign: "center",
    color: "#514fc6",
    margin: "0 0 25px",
    fontSize: "26px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "13px",
  },

  imageUpload: {
    height: "120px",
    border: "2px dashed #888",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    overflow: "hidden",
    background: "#fff",
  },

  imagePlaceholder: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    color: "#555",
  },

  preview: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },

  input: {
    width: "100%",
    padding: "17px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "16px",
    outline: "none",
    background: "#fff",
    boxSizing: "border-box",
  },

  textarea: {
    width: "100%",
    minHeight: "100px",
    padding: "17px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "16px",
    resize: "vertical",
    boxSizing: "border-box",
  },

  message: {
    color: "#d33",
    fontSize: "14px",
  },

  submit: {
    width: "100%",
    padding: "20px",
    border: "none",
    borderRadius: "6px",
    background: "#514fc6",
    color: "#fff",
    fontSize: "16px",
    cursor: "pointer",
  },
};

// =====================================================
// MAIN HOMEPAGE
// =====================================================

function Homepage({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [section, setSection] = useState("Buy");
  const [showMap, setShowMap] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [notice, setNotice] = useState("");
  const [reporting, setReporting] = useState(null);
  const [loading, setLoading] = useState(true);

  // LOAD APPROVED PRODUCTS FROM THE BACKEND

  async function loadProducts() {
    try {
      setLoading(true);

      const { data } = await api.get("/products", {
        params: {
          q: query,
          category: category === "All" ? "All" : category,
          minPrice: minPrice || "",
          maxPrice: maxPrice || "",
        },
      });

      const productList = Array.isArray(data)
        ? data
        : data.products || [];

      setProducts(productList.map(formatProduct));
    } catch (error) {
      console.error("Product loading error:", error);

      setNotice(
        error.response?.data?.message ||
          "Cannot reach the server. Please check that the backend is running."
      );

      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  // LOAD FAVORITES

  async function loadFavorites() {
    if (!user) {
      setFavorites([]);
      return;
    }

    try {
      const { data } = await api.get("/favorites");

      const favoriteList = Array.isArray(data) ? data : [];

      setFavorites(
        favoriteList.map((item) =>
          String(item.product_id || item.id)
        )
      );
    } catch (error) {
      console.error("Favorites loading error:", error);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [query, category, minPrice, maxPrice]);

  useEffect(() => {
    loadFavorites();
  }, [user]);

  // FILTER PRODUCTS

  const visibleProducts = useMemo(() => {
    let result = products;

    if (section === "WishList") {
      result = result.filter((product) =>
        favorites.includes(String(product.id))
      );
    }

    if (section === "Products") {
      result = result.filter(
        (product) =>
          String(product.sellerId) === String(user?.id)
      );
    }

    if (category !== "All") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    if (query.trim()) {
      result = result.filter((product) =>
        product.name?.toLowerCase().includes(query.toLowerCase())
      );
    }

    if (minPrice) {
      result = result.filter(
        (product) => Number(product.price) >= Number(minPrice)
      );
    }

    if (maxPrice) {
      result = result.filter(
        (product) => Number(product.price) <= Number(maxPrice)
      );
    }

    return result;
  }, [
    products,
    section,
    favorites,
    user,
    category,
    query,
    minPrice,
    maxPrice,
  ]);

  // ADD OR REMOVE FAVORITE

  async function toggleFavorite(id) {
    if (!user) {
      setNotice("Please log in to save your favorite products.");
      return;
    }

    const productId = String(id);
    const isFavorite = favorites.includes(productId);

    try {
      await api.post(`/favorites/${id}`);
      await loadFavorites();

      setNotice(
        isFavorite
          ? "Removed from your wishlist."
          : "Added to your wishlist."
      );
    } catch (error) {
      console.error("Favorite error:", error);

      setNotice(
        error.response?.data?.message ||
          "Could not update your wishlist."
      );
    }
  }

  // DELETE PRODUCT

  async function removeListing(id) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this listing?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/products/${id}`);
      await loadProducts();

      setNotice("Listing removed successfully.");
    } catch (error) {
      setNotice(
        error.response?.data?.message ||
          "Could not remove listing."
      );
    }
  }
    // REPORT PRODUCT

  async function submitReport(e) {
    e.preventDefault();

    if (!user) {
      setNotice("Please log in before reporting a listing.");
      return;
    }

    const formData = new FormData(e.currentTarget);

    try {
      const { data } = await api.post("/reports", {
        productId: reporting.id,
        reason: formData.get("reason"),
        details: formData.get("details"),
      });

      setNotice(data.message || "Report submitted successfully.");
      setReporting(null);
    } catch (error) {
      setNotice(
        error.response?.data?.message ||
          "Could not send your report."
      );
    }
  }

  // SIDEBAR NAVIGATION

  function selectSection(label) {
    setSidebarOpen(false);
    setSection(label);
    setQuery("");
    setCategory("All");
    setMinPrice("");
    setMaxPrice("");
  }

  // MAIN HOMEPAGE

  return (
    <div className="app-shell">

      {/* TOP NAVIGATION */}

      <header className="topbar">

        <button
          className="icon-btn mobile-menu"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>

        <a href="/" className="brand">
          <span className="brand-mark">
            <ShoppingBag size={23} />
          </span>
          Campus <b>Chart</b>
        </a>

        <div className="topbar-title">
          Student Marketplace
        </div>

        <div className="account-area">
          {user && (
            <>
              <span className="user-chip">
                {user.full_name || user.name || user.email}
              </span>

              <button onClick={onLogout}>
                Logout
              </button>
            </>
          )}
        </div>

      </header>

      <div className="layout">

        {/* SIDEBAR */}

        <aside
          className={`sidebar ${
            sidebarOpen ? "sidebar-open" : ""
          }`}
        >

          <div className="side-caption">
            MARKETPLACE
          </div>

          {[
            ["Buy", ShoppingBag],
            ["Sell", Tag],
            ["WishList", Heart],
            ["Products", PackageOpen],
          ].map(([label, Icon]) => (

            <button
              key={label}
              className={`side-link ${
                section === label ? "active" : ""
              }`}
              onClick={() => selectSection(label)}
            >

              <Icon size={20} />

              <span>
                {label === "WishList" ? "Wishlist" : label}
              </span>

              {label === "WishList" &&
                favorites.length > 0 && (
                  <small>{favorites.length}</small>
                )}

            </button>

          ))}

          <div className="side-tip">

            <div className="tip-icon">
              <ShieldAlert size={20} />
            </div>

            <b>Shop safely</b>

            <p>
              Meet in public campus spaces and verify
              items before paying.
            </p>

          </div>

        </aside>

        {/* MAIN CONTENT */}

        <main className="main-content">

          {section === "Sell" ? (
            <SellPage
              user={user}
              onBack={() => setSection("Buy")}
            />
          ) : (
            <>

              {/* WELCOME BANNER */}

              <section className="welcome-banner">

                <div>
                  <span className="eyebrow">
                    THE CAMPUS MARKETPLACE
                  </span>

                  <h1>
                    Good finds. <span>Better prices.</span>
                  </h1>

                  <p>
                    Buy, sell, and discover useful things
                    around your campus.
                  </p>
                </div>

                <div className="banner-art">

                  <div className="banner-circle">🛍️</div>

                  <div className="banner-tag">
                    Student deals
                    <br />
                    <b>near you</b>
                  </div>

                </div>

              </section>

              {/* SEARCH */}

              <div className="search-row">

                <div className="search-box">
                  <Search size={20} />

                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search products, books, electronics..."
                  />
                </div>

                <button
                  className={`outline-btn ${
                    showMap ? "is-on" : ""
                  }`}
                  onClick={() => setShowMap(!showMap)}
                >
                  <MapPin size={17} />
                  {showMap ? "Hide map" : "Map view"}
                </button>

              </div>

              {/* FILTERS */}

              <div className="filter-row">

                <div className="category-tabs">
                  {categories.map((item) => (

                    <button
                      key={item}
                      className={
                        category === item ? "category-active" : ""
                      }
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>

                  ))}
                </div>

                <div className="price-filter">

                  <SlidersHorizontal size={16} />

                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min ₦"
                  />

                  <span>–</span>

                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max ₦"
                  />

                </div>

              </div>

              {/* NOTIFICATION */}

              {notice && (
                <div className="notice" role="status">
                  {notice}

                  <button onClick={() => setNotice("")}>
                    ×
                  </button>
                </div>
              )}

              {/* MAP */}

              {showMap && (

                <section className="map-panel">

                  <div className="section-heading">
                    <div>
                      <h2>Listings around campus</h2>
                      <p>
                        Markers show seller-provided locations.
                      </p>
                    </div>
                  </div>

                  <MapContainer
                    center={[6.5244, 3.3792]}
                    zoom={13}
                    scrollWheelZoom={false}
                    className="map-container"
                  >

                    <TileLayer
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {products
                      .filter(
                        (product) =>
                          Number.isFinite(product.latitude) &&
                          Number.isFinite(product.longitude)
                      )
                      .map((product) => (

                        <Marker
                          key={product.id}
                          position={[
                            product.latitude,
                            product.longitude,
                          ]}
                        >

                          <Popup>
                            <b>{product.name}</b>
                            <br />
                            {money(product.price)}
                            <br />
                            {product.locationName || "Campus"}
                          </Popup>

                        </Marker>

                      ))}

                  </MapContainer>

                  <p className="map-note">
                    Map locations are based on the coordinates
                    provided by sellers.
                  </p>

                </section>

              )}

              {/* PRODUCT HEADING */}

              <div className="section-heading product-heading">

                <div>

                  <h2>
                    {section === "WishList"
                      ? "Your wishlist"
                      : section === "Products"
                      ? "Your products"
                      : "Explore products"}
                  </h2>

                  <p>
                    {visibleProducts.length}{" "}
                    {visibleProducts.length === 1 ? "item" : "items"}{" "}
                    to discover
                  </p>

                </div>

                <span className="sort-label">
                  Latest listings ↓
                </span>

              </div>

              {/* PRODUCT LIST */}

              {loading ? (

                <div className="empty-state">
                  <p>Loading products...</p>
                </div>

              ) : visibleProducts.length === 0 ? (

                <div className="empty-state">

                  <PackageOpen size={42} />

                  <h3>No products found</h3>

                  <p>
                    Try another search or category, or add a listing.
                  </p>

                  <button
                    className="primary-btn"
                    onClick={() => {
                      setQuery("");
                      setCategory("All");
                      setMinPrice("");
                      setMaxPrice("");
                      setSection("Buy");
                    }}
                  >
                    Clear filters
                  </button>

                </div>

              ) : (

                <div className="product-grid">

                  {visibleProducts.map((product) => (

                    <article
                      className="product-card"
                      key={product.id}
                    >

                      <div className="product-photo">

                        <img
                          src={
                            product.image?.startsWith("data:")
                              ? product.image
                              : imageUrl(product.image)
                          }
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=900";
                          }}
                        />

                        <span className="product-category">
                          {product.category}
                        </span>

                        <button
                          className={`favorite-btn ${
                            favorites.includes(String(product.id))
                              ? "favorited"
                              : ""
                          }`}
                          title="Save to wishlist"
                          onClick={() => toggleFavorite(product.id)}
                        >

                          <Heart
                            size={18}
                            fill={
                              favorites.includes(String(product.id))
                                ? "currentColor"
                                : "none"
                            }
                          />

                        </button>

                      </div>

                      <div className="product-info">

                        <div className="product-title-line">

                          <h3>{product.name}</h3>

                          <b className="product-price">
                            {money(product.price)}
                          </b>

                        </div>

                        <p className="product-description">
                          {product.description}
                        </p>

                        <div className="seller-location">

                          <MapPin size={14} />

                          {product.locationName || "Campus"}

                          <span>·</span>

                          {product.sellerName}

                        </div>

                        <div className="product-actions">

                          <a
                            className="primary-btn contact-seller"
                            href={
                              product.contact?.includes("@")
                                ? `mailto:${product.contact}?subject=${encodeURIComponent(
                                    "Campus Chart enquiry: " + product.name
                                  )}`
                                : `https://wa.me/${product.contact?.replace(
                                    /\D/g,
                                    ""
                                  )}?text=${encodeURIComponent(
                                    "Hello, I am interested in your listing: " +
                                      product.name
                                  )}`
                            }
                            target="_blank"
                            rel="noreferrer"
                          >

                            <ShoppingCart size={16} />
                            Contact seller

                          </a>

                          {!product.localOnly && (

                            <button
                              className="report-btn"
                              title="Report listing"
                              onClick={() => setReporting(product)}
                            >
                              <ShieldAlert size={17} />
                            </button>

                          )}

                          {(String(user?.id) === String(product.sellerId) ||
                            user?.role === "admin") && (

                            <button
                              className="report-btn"
                              title="Delete listing"
                              onClick={() => removeListing(product.id)}
                            >
                              ×
                            </button>

                          )}

                        </div>

                      </div>

                    </article>

                  ))}

                </div>

              )}

              {/* FOOTER */}

              <footer className="footer">
                © {new Date().getFullYear()} Campus Chart ·
                Built for student communities
              </footer>

            </>
          )}

        </main>

      </div>
            {/* REPORT MODAL */}

      {reporting && (

        <div
          className="modal-backdrop"
          onClick={() => setReporting(null)}
        >

          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="modal-close"
              onClick={() => setReporting(null)}
            >
              ×
            </button>

            <span className="eyebrow purple">
              COMMUNITY SAFETY
            </span>

            <h2>Report this listing</h2>

            <p className="muted">
              Reports are sent to an administrator for review.
            </p>

            <form
              className="stack-form"
              onSubmit={submitReport}
            >

              <label>
                Reason

                <select
                  name="reason"
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Choose a reason
                  </option>

                  <option>Suspected fraud or scam</option>
                  <option>Misleading description</option>
                  <option>Prohibited item</option>
                  <option>Duplicate listing</option>
                  <option>Other</option>
                </select>

              </label>

              <label>
                Additional details

                <textarea
                  name="details"
                  rows="3"
                  placeholder="Tell us what seems wrong..."
                />
              </label>

              <button className="primary-btn full-btn">
                Submit report
              </button>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Homepage;
