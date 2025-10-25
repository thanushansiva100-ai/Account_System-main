import { useState } from "react";
import ProductForm from "./ProductForm";
import ProductTable from "./ProductTable";

import "./products.css";
import "./ProductsPage.css";
import { ProductsAPI } from "../../services/api";

export default function ProductsPage({ type }) {
  const [tab, setTab] = useState("manage");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    try {
      setLoading(true);
      if (editing) {
        await ProductsAPI.update(editing._id, data);
      } else {
        await ProductsAPI.create(data);
      }
      setEditing(null);
      setTab("manage");
    } catch (err) {
      console.error("Failed to save product:", err);
      alert("Error saving product. Check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="products-page-container">
      <div className="products-page-header ">
        <h2 className="products-page-title">
          {type === "sales" ? "Sales" : "Purchase"} Products
        </h2>
        <div className="products-page-subtitle">
          Manage your {type} product inventory
        </div>
      </div>

      <div className="products-page-tab-container">
        <button
          className={`products-page-tab-button ${
            tab === "manage"
              ? "products-page-tab-button-active"
              : "products-page-tab-button-inactive"
          }`}
          onClick={() => {
            setTab("manage");
            setEditing(null);
          }}
        >
          📋 Manage Products
        </button>
        <button
          className={`products-page-tab-button ${
            tab === "add"
              ? "products-page-tab-button-active"
              : "products-page-tab-button-inactive"
          }`}
          onClick={() => {
            setTab("add");
            setEditing(null);
          }}
        >
          ➕ Add Product
        </button>
      </div>

      <div className="products-page-content">
        {tab === "manage" ? (
          <ProductTable
            type={type}
            onEdit={(r) => {
              setEditing(r);
              setTab("add");
            }}
          />
        ) : (
          <ProductForm
            type={type}
            editing={editing}
            onSubmit={handleSubmit}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}
