import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Users,
  ShieldAlert,
  CheckCircle,
  LogOut,
  PlusCircle,
  LayoutDashboard,
  ImagePlus,
  MapPin
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents
} from "react-leaflet";

import { api, imageUrl } from "../Api";

const categories = [
  "Electronics",
  "Books",
  "Utensils",
  "Cycles",
  "Others"
];

const money = (value) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);


// Click the map to choose the pickup location.
function LocationPicker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition({
        latitude: e.latlng.lat.toFixed(6),
        longitude: e.latlng.lng.toFixed(6)
      });
    }
  });

  if (!position.latitude || !position.longitude) {
    return null;
  }

  return (
    <Marker
      position={[
        Number(position.latitude),
        Number(position.longitude)
      ]}
    />
  );
}


export default function Admin({ user, onLogout }) {
  const [tab, setTab] = useState("overview");

  const [summary, setSummary] = useState({
    users: 0,
    products: 0,
    reports: 0,
    pendingReports: 0
  });

  const [reports, setReports] = useState([]);
  const [products, setProducts] = useState([]);
  const [pendingProducts, setPendingProducts] = useState([]);

  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "Electronics",
    description: "",
    contact: user.email,
    locationName: "Campus",
    latitude: "6.524400",
    longitude: "3.379200"
  });


  // LOAD ADMIN DATA

  async function refresh() {
    try {
      const [
        summaryResponse,
        reportsResponse,
        productsResponse,
        pendingResponse
      ] = await Promise.all([
        api.get("/admin/summary"),
        api.get("/admin/reports"),
        api.get("/admin/products"),
        api.get("/admin/products/pending")
      ]);

      setSummary(summaryResponse.data);
      setReports(reportsResponse.data);
      setProducts(productsResponse.data);
      setPendingProducts(pendingResponse.data);

    } catch (error) {
      setNotice(
        error.response?.data?.message ||
          "Could not load admin information."
      );
    }
  }


  useEffect(() => {
    refresh();
  }, []);


  // UPDATE FORM

  function update(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }


  // CHOOSE PRODUCT IMAGE

  function chooseImage(e) {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        setNotice("Please select an image file.");
        return;
      }

      if (selectedFile.size > 5 * 1024 * 1024) {
        setNotice("The image must be smaller than 5MB.");
        return;
      }

      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setNotice("");
    }
  }


  // PUBLISH PRODUCT

  async function submitProduct(e) {
    e.preventDefault();

    setBusy(true);
    setNotice("");

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (file) {
        formData.append("image", file);
      }

      await api.post("/products", formData);

      setNotice("Product published successfully.");

      setForm({
        name: "",
        price: "",
        category: "Electronics",
        description: "",
        contact: user.email,
        locationName: "Campus",
        latitude: "6.524400",
        longitude: "3.379200"
      });

      setFile(null);
      setPreview("");

      await refresh();
      setTab("products");

    } catch (error) {
      setNotice(
        error.response?.data?.message ||
          "Could not publish product."
      );

    } finally {
      setBusy(false);
    }
  }


  // APPROVE OR REJECT A STUDENT PRODUCT

  async function reviewProduct(id, status) {
    try {
      await api.patch(`/admin/products/${id}/review`, { status });
      await refresh();
      setNotice(
        status === "Approved"
          ? "Product approved and published successfully."
          : "Product rejected successfully."
      );
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not review product."
      );
    }
  }


  // RESOLVE REPORT

  async function resolveReport(id, status) {
    try {
      await api.patch(`/admin/reports/${id}`, {
        status
      });

      await refresh();

      setNotice(`Report marked ${status.toLowerCase()}.`);

    } catch {
      setNotice("Could not update report.");
    }
  }


  // DELETE PRODUCT

  async function deleteProduct(id) {
    if (!window.confirm("Delete this product listing?")) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);

      await refresh();

      setNotice("Listing deleted.");

    } catch (error) {
      setNotice(
        error.response?.data?.message ||
          "Could not delete listing."
      );
    }
  }


  return (
    <div className="admin-shell">

      {/* INTERNAL CSS FOR FIXED ADMIN SIDEBAR */}

      <style>{`

        .admin-shell {
          min-height: 100vh;
          background: #f5f6fb;
        }

        /* FIXED TOP NAVIGATION */

        .admin-shell .topbar {
          position: sticky !important;
          top: 0;
          left: 0;
          width: 100%;
          height: 68px;
          z-index: 1100;
          box-sizing: border-box;
          background: #ffffff;
        }

        /* ADMIN LAYOUT */

        .admin-shell .admin-layout {
          display: block;
          min-height: calc(100vh - 68px);
        }

        /* FIXED SIDEBAR */

        .admin-shell .admin-sidebar {
          position: fixed !important;
          top: 68px;
          left: 0;
          bottom: 0;

          width: 250px;
          height: calc(100vh - 68px);

          overflow-y: auto;
          overflow-x: hidden;

          background: #ffffff;
          border-right: 1px solid #e8eaf0;

          box-sizing: border-box;
          z-index: 1000;

          padding-bottom: 20px;

          overscroll-behavior: contain;
        }

        /* SIDEBAR SCROLLBAR */

        .admin-shell .admin-sidebar::-webkit-scrollbar {
          width: 5px;
        }

        .admin-shell .admin-sidebar::-webkit-scrollbar-thumb {
          background: #dedede;
          border-radius: 10px;
        }

        /* MAIN DASHBOARD CONTENT */

        .admin-shell .admin-main {
          margin-left: 250px !important;

          width: calc(100% - 250px);
          min-width: 0;

          min-height: calc(100vh - 68px);

          box-sizing: border-box;

          padding: 30px;
        }

        /* RESPONSIVE TABLET */

        @media (max-width: 900px) {

          .admin-shell .admin-sidebar {
            width: 220px;
          }

          .admin-shell .admin-main {
            margin-left: 220px !important;
            width: calc(100% - 220px);
            padding: 22px;
          }

        }

        /* RESPONSIVE MOBILE */

        @media (max-width: 600px) {

          .admin-shell .admin-sidebar {
            width: 190px;
          }

          .admin-shell .admin-main {
            margin-left: 190px !important;
            width: calc(100% - 190px);
            padding: 15px;
          }

          .admin-shell .topbar-title {
            font-size: 14px;
          }

          .admin-shell .admin-page-head {
            flex-wrap: wrap;
            gap: 15px;
          }

          .admin-shell .stats-grid {
            grid-template-columns: 1fr !important;
          }

        }

      `}</style>


      {/* TOP NAVIGATION */}

      <header className="topbar">

        <Link to="/" className="brand">

          <span className="brand-mark">
            <ShoppingBag size={23} />
          </span>

          Campus <b>Chart</b>

        </Link>


        <div className="topbar-title">
          Admin Dashboard
        </div>


        <div className="account-area">

          <span className="user-chip">
            <Users size={17} />
            {user.name || user.full_name || user.email}
          </span>

          <button
            className="icon-btn"
            onClick={onLogout}
            title="Sign out"
          >
            <LogOut size={19} />
          </button>

        </div>

      </header>


      <div className="admin-layout">

        {/* SIDEBAR */}

        <aside className="admin-sidebar">

          <div className="side-caption">
            ADMIN TOOLS
          </div>


          {[
            ["overview", "Overview", LayoutDashboard],
            ["add", "Add product", PlusCircle],
            ["approvals", "Product approvals", CheckCircle],
            ["products", "Products", ShoppingBag],
            ["reports", "Reports", ShieldAlert]
          ].map(([id, label, Icon]) => (

            <button
              key={id}
              className={`side-link ${
                tab === id ? "active" : ""
              }`}
              onClick={() => setTab(id)}
            >

              <Icon size={19} />

              {label}

              {id === "reports" &&
                summary.pendingReports > 0 && (
                  <small>{summary.pendingReports}</small>
                )}

              {id === "approvals" && pendingProducts.length > 0 && (
                <small>{pendingProducts.length}</small>
              )}

            </button>

          ))}


          <div className="admin-side-bottom">

            <span className="status-dot" />

            Administrator access

          </div>

        </aside>


        {/* MAIN DASHBOARD CONTENT */}

        <main className="admin-main">


          {/* PAGE HEADER */}

          <div className="admin-page-head">

            <div>

              <span className="eyebrow purple">
                CAMPUS CHART CONTROL CENTRE
              </span>

              <h1>
                {{
                  overview: "Dashboard overview",
                  add: "Publish a product",
                  approvals: "Product approvals",
                  products: "Manage products",
                  reports: "Listing reports"
                }[tab]}
              </h1>

              <p className="muted">
                Manage marketplace listings and help
                keep the community safe.
              </p>

            </div>


            <Link to="/" className="outline-btn">
              View marketplace ↗
            </Link>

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


          {/* OVERVIEW TAB */}

          {tab === "overview" && (

            <>

              <div className="stats-grid">

                <div className="stat-card">

                  <span className="stat-icon violet">
                    <ShoppingBag />
                  </span>

                  <p>Total listings</p>

                  <strong>{summary.products}</strong>

                  <small>Items in marketplace</small>

                </div>


                <div className="stat-card">

                  <span className="stat-icon blue">
                    <Users />
                  </span>

                  <p>Registered users</p>

                  <strong>{summary.users}</strong>

                  <small>Student accounts and admins</small>

                </div>


                <div className="stat-card">

                  <span className="stat-icon orange">
                    <ShieldAlert />
                  </span>

                  <p>Pending reports</p>

                  <strong>{summary.pendingReports}</strong>

                  <small>Need administrator review</small>

                </div>

              </div>


              <section className="admin-panel">

                <div className="section-heading">

                  <div>
                    <h2>Recently listed products</h2>

                    <p>
                      Latest items available to students
                    </p>
                  </div>

                  <button
                    className="text-btn"
                    onClick={() => setTab("products")}
                  >
                    Manage all →
                  </button>

                </div>


                <div className="admin-product-list">

                  {products.slice(0, 5).map((product) => (

                    <div
                      className="admin-product-row"
                      key={product.id}
                    >

                      <img
                        src={imageUrl(product.image)}
                        alt={product.name}
                      />

                      <div>
                        <b>{product.name}</b>

                        <small>
                          {product.category} · {product.sellerName}
                        </small>
                      </div>

                      <strong>
                        {money(product.price)}
                      </strong>

                    </div>

                  ))}

                </div>

              </section>

            </>

          )}
                    {/* ADD PRODUCT TAB */}

          {tab === "add" && (

            <section className="admin-panel form-panel">

              <div className="section-heading">

                <div>
                  <h2>Upload to sell</h2>

                  <p>
                    Add clear details so students know
                    what they are buying.
                  </p>
                </div>

              </div>


              <form
                onSubmit={submitProduct}
                className="product-form"
              >

                <label className="upload-area">

                  {preview ? (

                    <img
                      className="upload-preview"
                      src={preview}
                      alt="Product preview"
                    />

                  ) : (

                    <>
                      <ImagePlus size={34} />

                      <b>Add product picture</b>

                      <span>
                        JPG, PNG or WEBP · up to 5MB
                      </span>
                    </>

                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={chooseImage}
                  />

                </label>


                <div className="form-two-col">

                  <label>
                    Product name

                    <input
                      name="name"
                      value={form.name}
                      onChange={update}
                      placeholder="e.g. Scientific calculator"
                      required
                    />
                  </label>


                  <label>
                    Price (₦)

                    <input
                      name="price"
                      type="number"
                      min="1"
                      value={form.price}
                      onChange={update}
                      placeholder="e.g. 15000"
                      required
                    />
                  </label>


                  <label>
                    Category

                    <select
                      name="category"
                      value={form.category}
                      onChange={update}
                    >
                      {categories.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>


                  <label>
                    Seller contact

                    <input
                      name="contact"
                      value={form.contact}
                      onChange={update}
                      placeholder="Email or phone"
                      required
                    />
                  </label>

                </div>


                <label>
                  Product description

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={update}
                    rows="3"
                    placeholder="Condition, features, collection details..."
                    required
                  />

                </label>


                <label>
                  Campus pickup location

                  <input
                    name="locationName"
                    value={form.locationName}
                    onChange={update}
                    placeholder="e.g. Student centre, Odim"
                  />

                </label>


                <div className="map-label">

                  <MapPin size={18} />

                  <div>
                    <b>Pin the pickup location</b>

                    <small>
                      Click the map to set the coordinates.
                    </small>
                  </div>

                </div>


                <MapContainer
                  center={[
                    Number(form.latitude),
                    Number(form.longitude)
                  ]}
                  zoom={13}
                  scrollWheelZoom={false}
                  className="picker-map"
                >

                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <LocationPicker
                    position={form}
                    setPosition={(position) =>
                      setForm({ ...form, ...position })
                    }
                  />

                </MapContainer>


                <div className="form-two-col">

                  <label>
                    Latitude

                    <input
                      name="latitude"
                      value={form.latitude}
                      onChange={update}
                    />
                  </label>


                  <label>
                    Longitude

                    <input
                      name="longitude"
                      value={form.longitude}
                      onChange={update}
                    />
                  </label>

                </div>


                <button
                  className="primary-btn full-btn"
                  disabled={busy}
                >
                  {busy
                    ? "Publishing..."
                    : "Publish product listing"}
                </button>

              </form>

            </section>

          )}


          {/* PRODUCT APPROVALS TAB */}

          {tab === "approvals" && (
            <section className="admin-panel">
              <div className="section-heading">
                <div>
                  <h2>Pending product approvals</h2>
                  <p>Review student listings before they appear on the marketplace.</p>
                </div>
                <span className="report-status">{pendingProducts.length} Pending</span>
              </div>

              {pendingProducts.length === 0 ? (
                <div className="empty-state">
                  <CheckCircle size={40} />
                  <h3>All caught up!</h3>
                  <p>There are no products waiting for approval.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Seller</th>
                        <th>Contact</th>
                        <th>Review</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingProducts.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <div className="table-product">
                              <img src={imageUrl(product.image)} alt={product.name} />
                              <div>
                                <b>{product.name}</b>
                                <small>{product.description}</small>
                              </div>
                            </div>
                          </td>
                          <td>{product.category}</td>
                          <td>{money(product.price)}</td>
                          <td>{product.sellerName}</td>
                          <td>{product.contact}</td>
                          <td>
                            <div className="report-buttons">
                              <button
                                className="primary-btn compact"
                                onClick={() => reviewProduct(product.id, "Approved")}
                              >Approve</button>
                              <button
                                className="danger-btn"
                                onClick={() => reviewProduct(product.id, "Rejected")}
                              >Reject</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
                    {/* PRODUCTS TAB */}

          {tab === "products" && (

            <section className="admin-panel">

              <div className="section-heading">

                <div>
                  <h2>All listings</h2>

                  <p>
                    Remove products that violate marketplace
                    rules.
                  </p>
                </div>


                <button
                  className="primary-btn compact"
                  onClick={() => setTab("add")}
                >
                  <PlusCircle size={16} />
                  Add product
                </button>

              </div>


              <div className="table-wrap">

                <table>

                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Seller</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>


                  <tbody>

                    {products.map((product) => (

                      <tr key={product.id}>

                        <td>
                          <div className="table-product">

                            <img
                              src={imageUrl(product.image)}
                              alt=""
                            />

                            <b>{product.name}</b>

                          </div>
                        </td>

                        <td>{product.category}</td>

                        <td>{money(product.price)}</td>

                        <td>{product.sellerName}</td>

                        <td>{product.locationName}</td>

                        <td>{product.status || "Approved"}</td>

                        <td>
                          <button
                            className="danger-btn"
                            onClick={() => deleteProduct(product.id)}
                          >
                            Delete
                          </button>
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </section>

          )}


          {/* REPORTS TAB */}

          {tab === "reports" && (

            <section className="admin-panel">

              <div className="section-heading">

                <div>
                  <h2>Fraud and safety reports</h2>

                  <p>
                    Review reports submitted by marketplace
                    users.
                  </p>
                </div>

              </div>


              {reports.length === 0 ? (

                <div className="empty-state">

                  <CheckCircle size={40} />

                  <h3>No reports yet</h3>

                  <p>
                    Reports appear here when users flag a
                    listing.
                  </p>

                </div>

              ) : (

                <div className="report-list">

                  {reports.map((report) => (

                    <div
                      className="report-row"
                      key={report.id}
                    >

                      <div className="report-icon">
                        <ShieldAlert />
                      </div>


                      <div className="report-content">

                        <b>{report.product}</b>

                        <p>{report.reason}</p>

                        {report.details && (
                          <small>{report.details}</small>
                        )}

                        <span
                          className={`report-status ${
                            report.status === "Resolved"
                              ? "resolved"
                              : ""
                          }`}
                        >
                          {report.status}
                        </span>

                      </div>


                      <div className="report-buttons">

                        {report.status !== "Resolved" && (

                          <button
                            className="primary-btn compact"
                            onClick={() =>
                              resolveReport(report.id, "Resolved")
                            }
                          >
                            Mark resolved
                          </button>

                        )}


                        <button
                          className="outline-btn compact"
                          onClick={() =>
                            resolveReport(report.id, "Pending")
                          }
                        >
                          Pending
                        </button>

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </section>

          )}

        </main>

      </div>

    </div>
  );
}