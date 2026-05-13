"use client";

import { useState } from "react";
import { FEATURED_PRODUCTS } from "../../data/siteData";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function ProductDetail() {
  const params = useParams();
  const productId = parseInt(params.id as string);
  const product = FEATURED_PRODUCTS.find((p) => p.id === productId);

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("Standard");

  if (!product) {
    return (
      <div className="min-h-screen bg-[#fcf9f8] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#1c1b1b] mb-4">Product Not Found</h1>
          <Link href="/shop" className="text-[#b90064] hover:underline">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    alert(`Added ${quantity} ${product.name} to cart!`);
  };

  return (
    <div className="min-h-screen bg-[#fcf9f8] pt-24 pb-20">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-[#8e6f77] mb-8">
          <Link href="/" className="hover:text-[#b90064]">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#b90064]">Shop</Link>
          <span>/</span>
          <span className="text-[#1c1b1b]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="relative">
            {product.badge && (
              <span className="absolute top-4 left-4 bg-[#e6007e] text-white text-xs font-bold px-3 py-1 rounded-full">
                {product.badge}
              </span>
            )}
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-[500px] object-cover rounded-2xl shadow-lg"
            />
          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-center">
            <span className="font-['DM_Sans'] text-[14px] tracking-[0.05em] font-semibold text-[#e6007e] bg-[#ffd9e2] px-3 py-1 rounded-full w-fit mb-4">
              {product.category}
            </span>
            <h1 className="font-['EB_Garamond'] text-[48px] leading-[56px] text-[#1c1b1b] mb-4">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex text-[#ffb400]">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-5 h-5 ${i < Math.floor(product.rating) ? "fill-current" : "fill-none"}`}
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                    />
                  </svg>
                ))}
              </div>
              <span className="text-sm text-[#8e6f77]">
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4 mb-8">
              <span className="text-[36px] font-bold text-[#b90064]">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-[20px] text-[#8e6f77] line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="font-['DM_Sans'] text-[16px] leading-[28px] text-[#5a3f47] mb-8">
              Hand-crafted with the freshest seasonal blooms, this exquisite arrangement is designed to bring joy and elegance to any space. Each stem is carefully selected and arranged by our expert florists to ensure lasting beauty and fragrance.
            </p>

            {/* Size Selection */}
            <div className="mb-6">
              <span className="font-['DM_Sans'] text-[14px] font-semibold text-[#1c1b1b] uppercase tracking-widest mb-3 block">
                Size
              </span>
              <div className="flex gap-3">
                {["Standard", "Premium", "Luxury"].map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-6 py-3 rounded-xl border-2 transition-all ${
                      selectedSize === size
                        ? "border-[#b90064] bg-[#ffd9e2] text-[#b90064] font-semibold"
                        : "border-[#e2bdc7] text-[#5a3f47] hover:border-[#b90064]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <span className="font-['DM_Sans'] text-[14px] font-semibold text-[#1c1b1b] uppercase tracking-widest mb-3 block">
                Quantity
              </span>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 rounded-xl border-2 border-[#e2bdc7] text-[#5a3f47] hover:border-[#b90064] hover:text-[#b90064] transition-all text-xl font-bold"
                >
                  -
                </button>
                <span className="text-[20px] font-semibold text-[#1c1b1b] w-12 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 rounded-xl border-2 border-[#e2bdc7] text-[#5a3f47] hover:border-[#b90064] hover:text-[#b90064] transition-all text-xl font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              className="w-full bg-[#b90064] hover:bg-[#8e004b] text-white font-['DM_Sans'] font-bold text-[16px] py-4 rounded-full transition-all hover:scale-105 active:scale-95 mb-4"
            >
              Add to Cart - ${(product.price * quantity).toFixed(2)}
            </button>

            {/* Wishlist Button */}
            <button className="w-full border-2 border-[#b90064] text-[#b90064] font-['DM_Sans'] font-bold text-[16px] py-4 rounded-full hover:bg-[#ffd9e2] transition-all">
              Add to Wishlist
            </button>

            {/* Delivery Info */}
            <div className="mt-8 p-6 bg-[#ffd9e2] rounded-xl">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-[#b90064] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                <div>
                  <h4 className="font-['DM_Sans'] font-bold text-[#1c1b1b] mb-1">Free Same-Day Delivery</h4>
                  <p className="font-['DM_Sans'] text-[14px] text-[#5a3f47]">
                    Order by 2 PM for delivery today. Available in select areas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Section */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="w-12 h-12 bg-[#ffd9e2] rounded-full flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-[#b90064]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h3 className="font-['EB_Garamond'] text-[20px] font-medium text-[#1c1b1b] mb-2">Freshness Guaranteed</h3>
            <p className="font-['DM_Sans'] text-[14px] text-[#5a3f47]">
              Our flowers are sourced daily from local farms to ensure maximum freshness and longevity.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="w-12 h-12 bg-[#ffd9e2] rounded-full flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-[#b90064]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-['EB_Garamond'] text-[20px] font-medium text-[#1c1b1b] mb-2">7-Day Freshness</h3>
            <p className="font-['DM_Sans'] text-[14px] text-[#5a3f47]">
              With proper care, our arrangements stay fresh for up to 7 days. Care instructions included.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="w-12 h-12 bg-[#ffd9e2] rounded-full flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-[#b90064]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="font-['EB_Garamond'] text-[20px] font-medium text-[#1c1b1b] mb-2">Hand-Tied with Love</h3>
            <p className="font-['DM_Sans'] text-[14px] text-[#5a3f47]">
              Each bouquet is hand-crafted by our expert florists with attention to every detail.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
