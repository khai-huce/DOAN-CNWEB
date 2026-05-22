import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";

const SubscribePopup = ({ show, onClose, email }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const { backendUrl } = useContext(ShopContext);

  useEffect(() => {
    if (!show || !email) return;

    const fetchCoupons = async () => {
      try {
        setLoading(true);
        const res = await axios.post(
          backendUrl + "/api/subscribe",
          { email }
        );

        if (res.data.success) {
          setCoupons(res.data.coupons);
          toast.success("Subscribed successfully 🎉");
        }
      } catch (err) {
        toast.error("Failed to subscribe");
      } finally {
        setLoading(false);
      }
    };

    fetchCoupons();
  }, [show, email]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-3">
      <div className="bg-white w-full max-w-md rounded-lg p-5 relative">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 text-gray-500"
        >
          ✕
        </button>

        <h2 className="text-lg font-semibold mb-3 text-center">
          Your Discount Codes 🎁
        </h2>

        {loading && (
          <p className="text-center text-sm text-gray-500">
            Loading coupons...
          </p>
        )}

        {!loading && coupons.length === 0 && (
          <p className="text-center text-sm text-gray-500">
            No coupons available
          </p>
        )}

        <div className="flex flex-col gap-2">
          {coupons.map((c) => (
            <div
              key={c.code}
              className="border p-3 rounded flex justify-between items-center"
            >
              <div>
                <p className="font-semibold">{c.code}</p>
                <p className="text-xs text-gray-500">
                  {c.discountType === "percent"
                    ? `${c.discountValue}% OFF`
                    : `-${c.discountValue}`}
                </p>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(c.code);
                  toast.success("Copied!");
                }}
                className="text-sm border px-3 py-1 rounded"
              >
                Copy
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SubscribePopup;