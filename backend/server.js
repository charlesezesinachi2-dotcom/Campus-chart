require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { createClient } = require("@supabase/supabase-js");

// ==========================================
// 1. APP AND SUPABASE CONFIGURATION
// ==========================================

const app = express();
const PORT = process.env.PORT || 5000;

if (
  !process.env.SUPABASE_URL ||
  !process.env.SUPABASE_SERVICE_ROLE_KEY ||
  !process.env.SUPABASE_ANON_KEY
) {
  console.error("Missing Supabase environment variables in .env");
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const supabaseAuth = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ==========================================
// 2. LOCAL DATABASE CONFIGURATION
// ==========================================

const DATA_DIR = path.join(__dirname, "data");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const DB_FILE = path.join(DATA_DIR, "database.json");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(
    DB_FILE,
    JSON.stringify(
      {
        users: [],
        favorites: [],
        reports: [],
        products: [
          {
            id: "demo-1",
            name: "Student Laptop",
            price: 180000,
            category: "Electronics",
            description: "Laptop suitable for student projects.",
            image:
              "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900",
            sellerId: "demo-seller",
            sellerName: "Campus Seller",
            contact: "seller@example.com",
            locationName: "University campus",
            latitude: 6.5244,
            longitude: 3.3792,
            createdAt: new Date().toISOString()
          },
          {
            id: "demo-2",
            name: "Textbooks Bundle",
            price: 12000,
            category: "Books",
            description: "Useful textbooks for university students.",
            image:
              "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=900",
            sellerId: "demo-seller",
            sellerName: "Campus Seller",
            contact: "seller@example.com",
            locationName: "Main library",
            latitude: 6.525,
            longitude: 3.38,
            createdAt: new Date().toISOString()
          },
          {
            id: "demo-3",
            name: "Digital Camera",
            price: 95000,
            category: "Electronics",
            description: "Camera for school projects and events.",
            image:
              "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900",
            sellerId: "demo-seller",
            sellerName: "Campus Seller",
            contact: "seller@example.com",
            locationName: "Student centre",
            latitude: 6.526,
            longitude: 3.378,
            createdAt: new Date().toISOString()
          }
        ]
      },
      null,
      2
    )
  );
}

const readDB = () =>
  JSON.parse(fs.readFileSync(DB_FILE, "utf8"));

const writeDB = (db) =>
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

// ==========================================
// 3. IMAGE UPLOAD CONFIGURATION
// ==========================================

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },

  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );

    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  }
});

// ==========================================
// 4. SUPABASE AUTHENTICATION MIDDLEWARE
// ==========================================

async function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || "").replace(
      /^Bearer\s+/i,
      ""
    );

    if (!token) {
      return res.status(401).json({
        message: "Please log in first."
      });
    }

    const {
      data: { user },
      error
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        message: "Your session has expired. Please log in again."
      });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      console.error("Profile lookup error:", profileError);

      return res.status(403).json({
        message: "Student profile could not be found."
      });
    }

    req.user = {
      id: user.id,
      name: profile.full_name,
      email: user.email,
      role: profile.role || "user"
    };

    next();
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      message: "Authentication failed."
    });
  }
}

// ==========================================
// 5. ADMINISTRATOR MIDDLEWARE
// ==========================================

function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Administrator access only."
    });
  }

  next();
}

// ==========================================
// 6. HEALTH CHECK
// ==========================================

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    message: "Campus Chart API is running"
  });
});

// ==========================================
// 7. STUDENT REGISTRATION - SUPABASE
// ==========================================

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, fullName, email, password } = req.body;

    const studentName = String(fullName || name || "").trim();
    const studentEmail = String(email || "").trim().toLowerCase();

    if (!studentName || !studentEmail || !password) {
      return res.status(400).json({
        message: "Name, email and password are required."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters."
      });
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: studentEmail,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: studentName
      }
    });

    if (error) {
      return res.status(400).json({
        message: error.message
      });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: data.user.id,
          full_name: studentName,
          role: "user"
        },
        {
          onConflict: "id"
        }
      )
      .select("id, full_name, role")
      .single();

    if (profileError) {
      console.error("Profile creation error:", profileError);

      const { error: deleteError } =
        await supabase.auth.admin.deleteUser(data.user.id);

      if (deleteError) {
        console.error("Auth cleanup error:", deleteError);
      }

      return res.status(500).json({
        message: "Could not save the student profile.",
        error: profileError.message
      });
    }

    const { data: loginData, error: loginError } =
      await supabaseAuth.auth.signInWithPassword({
        email: studentEmail,
        password
      });

    if (loginError || !loginData.session) {
      return res.status(400).json({
        message: loginError?.message || "Account created, but login failed."
      });
    }

    return res.status(201).json({
      message: "Account created successfully.",
      token: loginData.session.access_token,
      user: {
        id: profile.id,
        name: profile.full_name,
        email: studentEmail,
        role: profile.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Could not create account.",
      error: error.message
    });
  }
});

// ==========================================
// 8. STUDENT LOGIN - SUPABASE
// ==========================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const { data, error } =
      await supabaseAuth.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
      });

    if (error || !data.session) {
      return res.status(401).json({
        message: error?.message || "Incorrect email or password."
      });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(403).json({
        message: "Student profile could not be found."
      });
    }

    res.json({
      message: "Login successful.",
      token: data.session.access_token,
      user: {
        id: profile.id,
        name: profile.full_name,
        email: data.user.email,
        role: profile.role || "user"
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Could not log in."
    });
  }
});

// ==========================================
// 9. SET UP ADMIN ACCOUNT
// ==========================================

app.post("/api/auth/setup-admin", async (req, res) => {
  try {
    const { email, setupKey } = req.body;

    if (!email || !setupKey) {
      return res.status(400).json({
        message: "Email and setup key are required."
      });
    }

    if (
      !process.env.ADMIN_SETUP_KEY ||
      setupKey !== process.env.ADMIN_SETUP_KEY
    ) {
      return res.status(403).json({
        message: "Invalid admin setup key."
      });
    }

    const adminEmail = email.trim().toLowerCase();

    const { data: userData, error: userError } =
      await supabase.auth.admin.listUsers();

    if (userError) {
      throw userError;
    }

    const adminUser = userData.users.find(
      (user) => user.email?.toLowerCase() === adminEmail
    );

    if (!adminUser) {
      return res.status(404).json({
        message: "No registered account was found with that email."
      });
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: adminUser.id,
          full_name:
            adminUser.user_metadata?.full_name || "Administrator",
          role: "admin"
        },
        {
          onConflict: "id"
        }
      );

    if (profileError) {
      throw profileError;
    }

    res.json({
      message: "Administrator role assigned successfully."
    });

  } catch (error) {
    console.error("Admin setup error:", error);

    res.status(500).json({
      message: "Could not set up administrator.",
      error: error.message
    });
  }
});

// ==========================================
// 10. GET ALL APPROVED PRODUCTS
// ==========================================

app.get("/api/products", (req, res) => {
  try {
    const db = readDB();

    // Only approved products are visible to students.
    // Older demo products without a status remain visible.
    let products = [...db.products].filter(
      (product) =>
        product.status === "Approved" || !product.status
    );

    const {
      q,
      category,
      minPrice,
      maxPrice
    } = req.query;

    if (q) {
      const search = q.toLowerCase();

      products = products.filter((product) =>
        [
          product.name,
          product.description,
          product.category,
          product.sellerName
        ]
          .join(" ")
          .toLowerCase()
          .includes(search)
      );
    }

    if (category && category !== "All") {
      products = products.filter(
        (product) => product.category === category
      );
    }

    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;

    products = products.filter(
      (product) =>
        Number(product.price) >= min &&
        Number(product.price) <= max
    );

    products.sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.json(products);
  } catch (error) {
    console.error("Get products error:", error);

    res.status(500).json({
      message: "Could not retrieve products."
    });
  }
});

// ==========================================
// 11. CREATE PRODUCT LISTING
// ==========================================

app.post(
  "/api/products",
  auth,
  upload.single("image"),
  (req, res) => {
    try {
      const {
        name,
        price,
        category,
        description,
        contact,
        locationName,
        latitude,
        longitude
      } = req.body;

      if (!name || !price || !category || !description || !contact) {
        return res.status(400).json({
          message: "Complete all required product fields."
        });
      }

      const db = readDB();

      const product = {
        id: `p-${Date.now()}`,
        name,
        price: Number(price),
        category,
        description,
        image: req.file
          ? `http://localhost:${PORT}/uploads/${req.file.filename}`
          : req.body.imageUrl || "",
        sellerId: req.user.id,
        sellerName: req.user.name,
        contact,
        locationName: locationName || "Campus location",
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,

        // Student listings must be approved by an admin.
        status: req.user.role === "admin" ? "Approved" : "Pending",

        createdAt: new Date().toISOString()
      };

      db.products.push(product);
      writeDB(db);

      res.status(201).json(product);
    } catch (error) {
      console.error("Product creation error:", error);

      res.status(500).json({
        message: "Could not create product."
      });
    }
  }
);

// ==========================================
// 12. ADMIN PRODUCT LISTS AND APPROVALS
// ==========================================

// Admin can see every listing, including pending and rejected products.
app.get("/api/admin/products", auth, adminOnly, (_req, res) => {
  try {
    const db = readDB();

    const products = [...db.products].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.json(products);
  } catch (error) {
    console.error("Admin products error:", error);

    res.status(500).json({
      message: "Could not retrieve admin products."
    });
  }
});

// Return only products waiting for approval.
app.get("/api/admin/products/pending", auth, adminOnly, (_req, res) => {
  try {
    const db = readDB();

    res.json(
      db.products
        .filter((product) => product.status === "Pending")
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    );
  } catch (error) {
    console.error("Pending products error:", error);

    res.status(500).json({
      message: "Could not retrieve pending products."
    });
  }
});

// Approve or reject a student's product.
app.patch("/api/admin/products/:id/review", auth, adminOnly, (req, res) => {
  try {
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Choose Approved or Rejected."
      });
    }

    const db = readDB();

    const product = db.products.find(
      (item) => item.id === req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    product.status = status;
    product.reviewedAt = new Date().toISOString();
    product.reviewedBy = req.user.id;

    writeDB(db);

    return res.json({
      message: status === "Approved"
        ? "Product approved and published."
        : "Product rejected.",
      product
    });
  } catch (error) {
    console.error("Product review error:", error);

    return res.status(500).json({
      message: "Could not review product."
    });
  }
});

// ==========================================
// 13. DELETE PRODUCT
// ==========================================

app.delete("/api/products/:id", auth, (req, res) => {
  try {
    const db = readDB();

    const product = db.products.find(
      (p) => p.id === req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    if (
      req.user.role !== "admin" &&
      product.sellerId !== req.user.id
    ) {
      return res.status(403).json({
        message: "You can only remove your own listing."
      });
    }

    db.products = db.products.filter(
      (p) => p.id !== req.params.id
    );

    db.favorites = db.favorites.filter(
      (f) => f.productId !== req.params.id
    );

    writeDB(db);

    res.json({
      message: "Listing removed."
    });
  } catch (error) {
    console.error("Delete product error:", error);

    res.status(500).json({
      message: "Could not delete product."
    });
  }
});

// ==========================================
// 14. GET FAVORITE PRODUCTS
// ==========================================

app.get("/api/favorites", auth, (req, res) => {
  try {
    const db = readDB();

    const ids = db.favorites
      .filter((f) => f.userId === req.user.id)
      .map((f) => f.productId);

    res.json(
      db.products.filter((p) => ids.includes(p.id))
    );
  } catch (error) {
    console.error("Get favorites error:", error);

    res.status(500).json({
      message: "Could not retrieve favorites."
    });
  }
});

// ==========================================
// 15. ADD OR REMOVE FAVORITE
// ==========================================

app.post("/api/favorites/:productId", auth, (req, res) => {
  try {
    const db = readDB();

    const productExists = db.products.some(
      (p) => p.id === req.params.productId
    );

    if (!productExists) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    const exists = db.favorites.some(
      (f) =>
        f.userId === req.user.id &&
        f.productId === req.params.productId
    );

    if (exists) {
      db.favorites = db.favorites.filter(
        (f) =>
          !(
            f.userId === req.user.id &&
            f.productId === req.params.productId
          )
      );
    } else {
      db.favorites.push({
        userId: req.user.id,
        productId: req.params.productId
      });
    }

    writeDB(db);

    res.json({
      favorited: !exists
    });
  } catch (error) {
    console.error("Favorite update error:", error);

    res.status(500).json({
      message: "Could not update favorites."
    });
  }
});

// ==========================================
// 16. REPORT A PRODUCT
// ==========================================

app.post("/api/reports", auth, (req, res) => {
  try {
    const { productId, reason, details } = req.body;
    const db = readDB();

    if (!db.products.some((p) => p.id === productId)) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    if (!reason) {
      return res.status(400).json({
        message: "Choose a report reason."
      });
    }

    db.reports.push({
      id: `r-${Date.now()}`,
      productId,
      reason,
      details: details || "",
      reporterId: req.user.id,
      createdAt: new Date().toISOString(),
      status: "Pending"
    });

    writeDB(db);

    res.status(201).json({
      message: "Report sent to the administrator."
    });
  } catch (error) {
    console.error("Report submission error:", error);

    res.status(500).json({
      message: "Could not submit report."
    });
  }
});

// ==========================================
// 17. ADMIN DASHBOARD SUMMARY
// ==========================================

app.get(
  "/api/admin/summary",
  auth,
  adminOnly,
  async (_req, res) => {
    try {
      const { count: userCount, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      if (error) {
        throw error;
      }

      const db = readDB();

      res.json({
        users: userCount || 0,
        products: db.products.length,
        reports: db.reports.length,
        pendingReports: db.reports.filter(
          (r) => r.status === "Pending"
        ).length
      });
    } catch (error) {
      console.error("Admin summary error:", error);

      res.status(500).json({
        message: "Could not retrieve dashboard statistics."
      });
    }
  }
);

// ==========================================
// 18. GET ALL REPORTS
// ==========================================

app.get(
  "/api/admin/reports",
  auth,
  adminOnly,
  (_req, res) => {
    try {
      const db = readDB();

      res.json(
        db.reports.map((r) => ({
          ...r,
          product:
            db.products.find((p) => p.id === r.productId)?.name ||
            "Listing removed"
        }))
      );
    } catch (error) {
      console.error("Get reports error:", error);

      res.status(500).json({
        message: "Could not retrieve reports."
      });
    }
  }
);

// ==========================================
// 19. UPDATE REPORT STATUS
// ==========================================

app.patch(
  "/api/admin/reports/:id",
  auth,
  adminOnly,
  (req, res) => {
    try {
      const db = readDB();

      const report = db.reports.find(
        (r) => r.id === req.params.id
      );

      if (!report) {
        return res.status(404).json({
          message: "Report not found."
        });
      }

      report.status =
        req.body.status === "Resolved" ? "Resolved" : "Pending";

      writeDB(db);

      res.json(report);
    } catch (error) {
      console.error("Update report error:", error);

      res.status(500).json({
        message: "Could not update report."
      });
    }
  }
);

// ==========================================
// 20. ERROR HANDLER
// ==========================================

app.use((err, _req, res, _next) => {
  console.error("Server error:", err);

  res.status(400).json({
    message: err.message || "Request failed."
  });
});

// ==========================================
// 21. START SERVER
// ==========================================

app.listen(PORT, () => {
  console.log(
    `Campus Chart API running at http://localhost:${PORT}`
  );
});