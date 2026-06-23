import React, { useState } from "react";
import { Property } from "../types";
import { X, MapPin, Building, DollarSign, Phone, Mail, User as UserIcon, Calendar, Share2, Check } from "lucide-react";
import { formatCurrencyByCountry } from "../utils/currency";

interface PropertyDetailModalProps {
  property: Property;
  onClose: () => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  onClose,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const formatPrice = (p: number) => {
    return formatCurrencyByCountry(p, property.country);
  };

  const handleShare = () => {
    // Simulate share link creation
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-gray-100 shadow-2xl overflow-hidden animate-fade-in relative flex flex-col md:flex-row h-auto md:h-[580px]">
        {/* Closed click wrapper */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/90 backdrop-blur-xs shadow-md border border-gray-100 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
          id="detail-close-btn"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Slider / Image side */}
        <div className="w-full md:w-1/2 bg-gray-900 flex flex-col justify-between relative h-64 md:h-full">
          <div className="w-full h-full relative">
            <img
              src={property.imageUrls[activeImageIndex] || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800"}
              alt={property.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {/* Dark gradient shadow */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Mini carousel dot indicator selection */}
          {property.imageUrls.length > 1 && (
            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 overflow-x-auto py-1">
              {property.imageUrls.map((url, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    activeImageIndex === idx ? "border-emerald-500 scale-105" : "border-white/45 hover:border-white/80"
                  }`}
                >
                  <img src={url} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Info Section */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto h-auto md:h-full">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] uppercase font-extrabold tracking-wider bg-emerald-50 border border-emerald-100 text-emerald-800">
                <Building className="h-3 w-3" />
                {property.propertyType}
              </span>
              <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1 ml-auto">
                <Calendar className="h-3 w-3" />
                Listed {new Date(property.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight leading-tight mb-2">
              {property.title}
            </h1>

            <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium mb-4">
              <MapPin className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>{property.city}, {property.country}</span>
            </div>

            <div className="p-4 bg-emerald-50/50 border border-emerald-100/30 rounded-xl mb-5 flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-0.5">
                  Monthly Rent Rate
                </span>
                <span className="text-2xl font-black text-emerald-700">
                  {formatPrice(property.price)}
                  <span className="text-xs font-medium text-gray-500 font-sans ml-1">/ Month</span>
                </span>
              </div>

              <button
                onClick={handleShare}
                className="p-2 bg-white rounded-lg border border-gray-100 hover:bg-gray-50 text-gray-600 hover:text-emerald-700 transition-colors shadow-xs cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Share Listing
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-widest leading-none">
                Detailed Property Specs
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-normal bg-gray-50/30 p-3 rounded-lg border border-gray-50">
                {property.description}
              </p>
            </div>
          </div>

          {/* Landlord Contact Drawer */}
          <div className="pt-6 border-t border-gray-100">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100/80 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 font-extrabold text-sm shadow-inner">
                  {property.username?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 leading-none">
                    {property.username}
                  </h4>
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    Certified Landlord
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1 text-right">
                <a
                  href={`tel:${property.phone || ""}`}
                  id="btn-call-landlord"
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  <Phone className="h-3 w-3" />
                  {property.phone || "+1 555-0199"}
                </a>
                <span className="text-[9px] text-gray-400 font-medium">Click to dial agent</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
