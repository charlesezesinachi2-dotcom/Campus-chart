
import { useState } from "react";
import "./SellPage.css";

function SellPage({ user, onBack, onProductPosted }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [contact, setContact] = useState("");
  const [image, setImage] = useState("");
  const [message, setMessage] = useState("");

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name || !price || !description || !category || !contact || !image) {
      setMessage("Please complete all fields and upload an image.");
      return;
    }

    const newProduct = {
      id: Date.now().toString(),
      name,
      price: Number(price),
      description,
      category,
      contact,
      image,
      sellerId: user?.id || "",
      sellerName: user?.full_name || user?.name || user?.email || "Campus seller",
      createdAt: new Date().toISOString()
    };

    try {
      const existingProducts = JSON.parse(
        localStorage.getItem("campusChartProducts") || "[]"
      );

      const updatedProducts = [newProduct, ...existingProducts];

      localStorage.setItem(
        "campusChartProducts",
        JSON.stringify(updatedProducts)
      );

      onProductPosted(newProduct);

      setMessage("Your item has been posted successfully!");
      setName("");
      setPrice("");
      setDescription("");
      setCategory("");
      setContact("");
      setImage("");
    } catch (error) {
      setMessage("Could not save the item. The image may be too large.");
    }
  };

  return (
    <div className="sell-page">
      <div className="sell-card">
        <h2>Upload to Sell</h2>

        <form onSubmit={handleSubmit}>
          <label className="image-upload">
            {image ? (
              <img src={image} alt="Product preview" />
            ) : (
              <span>Add Picture Here</span>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={handleImage}
              hidden
            />
          </label>

          <input
            type="text"
            placeholder="Item name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="number"
            placeholder="Price (₦)"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Category</option>
            <option value="Electronics">Electronics</option>
            <option value="Books">Books</option>
            <option value="Utensils">Utensils</option>
            <option value="Cycles">Cycles</option>
            <option value="Others">Others</option>
          </select>

          <input
            type="text"
            placeholder="Contact (phone number or email)"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />

          {message && <p className="sell-message">{message}</p>}

          <button type="submit">POST ITEM</button>

          <button
            type="button"
            className="back-button"
            onClick={onBack}
          >
            Back to Homepage
          </button>
        </form>
      </div>
    </div>
  );
}

export default SellPage;
