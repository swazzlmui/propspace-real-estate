import React from "react";
import { Property, User } from "../types";
import { MapPin, Building, Phone, User as UserIcon, Tag, Pencil, Trash2, Eye } from "lucide-react";
import { formatCurrencyByCountry } from "../utils/currency";

interface PropertyCardComponentProps {
  property: Property;
  currentUser: User | null;
  onViewDetails: (id: string) => void;
  onEdit: (property: Property) => void;
  onDelete: (id: string) => void;
}

export const PropertyCardComponent: React.FC<PropertyCardComponentProps> = ({
  property,
  currentUser,
  onViewDetails,
  onEdit,
  onDelete,
}) => {
  const isOwner = currentUser && property.userId === currentUser.id;

  // Format currency dynamically using country
  const formatPrice = (p: number) => {
    return formatCurrencyByCountry(p, property.country);
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case "Apartment":
        return "bg-cyan-50 text-cyan-700 border-cyan-100";
      case "House":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Studio":
        return "bg-violet-50 text-violet-700 border-violet-100";
      default:
        return "bg-gray-50 text-gray-700 border-gray-100";
    }
  };

  return (
    <div
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-lg hover:border-gray-200/80 transition-all duration-300 flex flex-col justify-between"
      id={`property-card-${property.id}`}
    >
      <div className="relative overflow-hidden aspect-video bg-gray-100">
        <img
          src={property.imageUrls[0] || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800"}
          alt={property.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />

        {/* Floating price indicator */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg shadow-sm border border-gray-100/50">
          <span className="text-sm font-bold text-emerald-600">
            {formatPrice(property.price)}
            <span className="text-[10px] font-normal text-gray-500 font-sans ml-0.5">/ mo</span>
          </span>
        </div>

        {/* Property Type Badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${getBadgeColor(
              property.propertyType
            )}`}
          >
            <Building className="h-3 w-3" />
            {property.propertyType}
          </span>
        </div>
      </div>

      {/* Content Space */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location details */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium mb-2.5">
            <MapPin className="h-3.5 w-3.5 text-emerald-500 flex-none" />
            <span className="truncate">{property.city}, {property.country}</span>
          </div>

          <h3 className="text-base font-bold text-gray-900 group-hover:text-emerald-700 transition-colors duration-200 line-clamp-1 mb-2">
            {property.title}
          </h3>

          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-4">
            {property.description}
          </p>
        </div>

        {/* Landlord attributes */}
        <div className="pt-3 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 text-[10px] font-bold">
              {property.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-[11px] font-semibold text-gray-700 leading-none truncate max-w-[100px]">
                {property.username}
              </p>
              <p className="text-[9px] text-gray-400 mt-0.5 leading-none">Registered Owner</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isOwner ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onEdit(property)}
                  title="Edit listing details"
                  id={`btn-edit-${property.id}`}
                  className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDelete(property.id)}
                  title="Remove this listing"
                  id={`btn-delete-${property.id}`}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}

            <button
              onClick={() => onViewDetails(property.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 text-xs font-semibold rounded-lg transition-all border border-gray-100 hover:border-emerald-200 cursor-pointer"
              id={`btn-view-${property.id}`}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
