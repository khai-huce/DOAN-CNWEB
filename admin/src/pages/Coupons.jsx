import React, { useEffect, useState } from "react";
import axios from "axios";
import { backendUrl } from "../App";
import { toast } from "react-toastify";

const Coupons = ({ token }) => {
  // ===== CREATE STATE =====
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("percent");
  const [discountValue, setDiscountValue] = useState("");
  const [minOrder, setMinOrder] = useState("");
  const [maxUsage, setMaxUsage] = useState("");
  const [expireAt, setExpireAt] = useState("");

  // ===== LIST STATE =====
  const [coupons, setCoupons] = useState([]);

  // ===== FETCH LIST =====
  const fetchCoupons = async () => {
    try {
      const res = await axios.get(backendUrl + "/api/coupon/list", {
        headers: { token },
      });
      if (res.data.success) setCoupons(res.data.coupons);
    } catch (err) {
      toast.error("Failed to load coupons");
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  // ===== CREATE =====
  const onSubmitHandler = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        backendUrl + "/api/coupon/create",
        { code, discountType, discountValue, minOrder, maxUsage, expireAt },
        { headers: { token } }
      );

      if (res.data.success) {
        toast.success("Coupon created");
        setCode("");
        setDiscountValue("");
        setMinOrder("");
        setMaxUsage("");
        setExpireAt("");
        fetchCoupons();
      } else toast.error(res.data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  // ===== TOGGLE =====
  const toggleCoupon = async (id) => {
    await axios.post(
      backendUrl + "/api/coupon/toggle",
      { id },
      { headers: { token } }
    );
    fetchCoupons();
  };

  // ===== DELETE =====
  const deleteCoupon = async (id) => {
    if (!window.confirm("Delete this coupon?")) return;
    await axios.post(
      backendUrl + "/api/coupon/delete",
      { id },
      { headers: { token } }
    );
    fetchCoupons();
  };

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6">
      {/* ================= CREATE ================= */}
      <form
        onSubmit={onSubmitHandler}
        className="w-full lg:w-1/3 border p-4 rounded"
      >
        <h2 className=" mb-4">Create Coupon</h2>

        <label className="block mb-2 text-sm">Coupon Code</label>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="w-full border px-3 py-2 mb-4"
          required
        />

        <label className="block mb-2 text-sm">Discount Type</label>
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value)}
          className="w-full border px-3 py-2 mb-4"
        >
          <option value="percent">Percentage (%)</option>
          <option value="fixed">Fixed Amount</option>
        </select>

        <label className="block mb-2 text-sm">
          Discount Value {discountType === "percent" ? "(%)" : "(Amount)"}
        </label>
        <input
          type="number"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
          className="w-full border px-3 py-2 mb-4"
          required
        />

        <label className="block mb-2 text-sm">Minimum Order</label>
        <input
          type="number"
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          className="w-full border px-3 py-2 mb-4"
        />

        <label className="block mb-2 text-sm">Max Usage</label>
        <input
          type="number"
          value={maxUsage}
          onChange={(e) => setMaxUsage(e.target.value)}
          className="w-full border px-3 py-2 mb-4"
        />

        <label className="block mb-2 text-sm">Expire Date</label>
        <input
          type="date"
          value={expireAt}
          onChange={(e) => setExpireAt(e.target.value)}
          className="w-full border px-3 py-2 mb-4"
          required
        />

        <button className="w-full bg-black text-white py-2">
          ADD COUPON
        </button>
      </form>

      {/* ================= LIST ================= */}
      <div className="w-full lg:w-2/3 border p-4 rounded overflow-x-auto">
        <h2 className=" mb-4">Coupon List</h2>

        <table className="w-full text-sm min-w-[700px]">
          <thead className="border-b">
            <tr className="text-left">
              <th>Code</th>
              <th>Type</th>
              <th>Value</th>
              <th>Min Order</th>
              <th>Used</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {coupons.map((c) => (
              <tr key={c._id} className="border-b">
                <td className="font-medium">{c.code}</td>
                <td>{c.discountType}</td>
                <td>{c.discountValue}</td>
                <td>{c.minOrder || 0}</td>
                <td>
                  {c.usedCount}/{c.maxUsage}
                </td>
                <td>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      c.isActive ? "bg-green-200" : "bg-red-200"
                    }`}
                  >
                    {c.isActive ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="flex gap-2 py-2">
                  <button
                    onClick={() => toggleCoupon(c._id)}
                    className="px-2 py-1 border"
                  >
                    Toggle
                  </button>
                  <button
                    onClick={() => deleteCoupon(c._id)}
                    className="px-2 py-1 border text-red-500"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Coupons;