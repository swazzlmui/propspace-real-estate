import React, { useState, useEffect } from "react";
import { Property, PropertyType } from "../types";
import { InputFieldComponent } from "./InputFieldComponent";
import { X, Building, DollarSign, MapPin, AlignLeft, Image as ImageIcon, Upload, Link } from "lucide-react";
import { getCurrencySymbolHintForCountry } from "../utils/currency";

interface PropertyFormComponentProps {
  propertyToEdit?: Property | null;
  onSave: (data: {
    title: string;
    description: string;
    price: number;
    city: string;
    country: string;
    propertyType: PropertyType;
    imageUrls: string[];
  }) => Promise<void>;
  onClose: () => void;
}

export const PropertyFormComponent: React.FC<PropertyFormComponentProps> = ({
  propertyToEdit,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType>("Apartment");
  
  // Image URLs management
  const [imageInput, setImageInput] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageInputMode, setImageInputMode] = useState<"upload" | "link">("upload");
  const [uploadError, setUploadError] = useState("");
  
  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    if (file.size > 8 * 1024 * 1024) { // 8MB constraint
      setUploadError("Image file must be under 8MB.");
      return;
    }
    
    setUploadError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      const b64 = event.target?.result as string;
      if (b64) {
        setImageUrls(prev => [...prev, b64]);
      }
    };
    reader.onerror = () => {
      setUploadError("Unable to read image file.");
    };
    reader.readAsDataURL(file);
  };

  // Populate form if editing
  useEffect(() => {
    if (propertyToEdit) {
      setTitle(propertyToEdit.title);
      setDescription(propertyToEdit.description);
      setPrice(propertyToEdit.price.toString());
      setCity(propertyToEdit.city);
      setCountry(propertyToEdit.country);
      setPropertyType(propertyToEdit.propertyType);
      setImageUrls(propertyToEdit.imageUrls || []);
    } else {
      // Clear form
      setTitle("");
      setDescription("");
      setPrice("");
      setCity("");
      setCountry("");
      setPropertyType("Apartment");
      setImageUrls([]);
    }
    setErrors({});
  }, [propertyToEdit]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Property Title is required.";
    } else if (title.trim().length < 5) {
      newErrors.title = "Title must be at least 5 characters long.";
    }

    if (!description.trim()) {
      newErrors.description = "Detailed Description is required.";
    } else if (description.trim().length < 15) {
      newErrors.description = "Description must be at least 15 characters long to attract tenants.";
    }

    const priceNum = parseFloat(price);
    if (!price) {
      newErrors.price = "Monthly rental budget is required.";
    } else if (isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = "Please specify a valid, positive monthly rent budget.";
    }

    if (!city.trim()) {
      newErrors.city = "City location is required.";
    }

    if (!country.trim()) {
      newErrors.country = "Country location is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddImageUrl = () => {
    if (!imageInput.trim()) return;
    setImageUrls([...imageUrls, imageInput.trim()]);
    setImageInput("");
  };

  const handleRemoveImageUrl = (index: number) => {
    setImageUrls(imageUrls.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
        city: city.trim(),
        country: country.trim(),
        propertyType,
        imageUrls: imageUrls.length > 0 ? imageUrls : []
      });
    } catch (err: any) {
      setErrors({ form: err.message || "An unexpected error occurred." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-gray-100 shadow-2xl overflow-hidden animate-fade-in relative">
        {/* Header bar */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 rounded-lg text-[10px] uppercase font-bold tracking-wider text-emerald-800 mb-2">
              <Building className="h-3 w-3" />
              Listing Engine
            </span>
            <h2 className="text-lg font-bold text-gray-900 leading-none">
              {propertyToEdit ? "Modify Rental Property" : "List New Real Estate"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            id="form-close-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Global Error message */}
        {errors.form && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-100 rounded-lg text-xs font-semibold text-red-600 animate-fade-in">
            {errors.form}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <InputFieldComponent
            id="form-title"
            label="Property Listing Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            placeholder="e.g. Modern Sunlight Studio near London Tube Station"
            icon={<Building className="h-4.5 w-4.5" />}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputFieldComponent
              id="form-price"
              label={`Monthly rent (${getCurrencySymbolHintForCountry(country)})`}
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              error={errors.price}
              placeholder={`e.g. ${country.toLowerCase().includes("cameroon") ? "350000" : "1500"}`}
              icon={<DollarSign className="h-4.5 w-4.5" />}
            />

            <div>
              <label
                htmlFor="form-propertyType"
                className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5"
              >
                Category / Format
              </label>
              <div className="relative rounded-lg shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Building className="h-4.5 w-4.5" />
                </div>
                <select
                  id="form-propertyType"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                  className="block w-full rounded-lg border text-sm pl-10 pr-4 py-3 bg-gray-50 text-gray-900 border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all duration-200 appearance-none font-medium"
                >
                  <option value="Apartment">Apartment Suite</option>
                  <option value="House">Residential Family House</option>
                  <option value="Studio">Compact Lofty Studio</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                  {/* Dropdown marker placeholder */}
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputFieldComponent
              id="form-city"
              label="City Location"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              error={errors.city}
              placeholder="e.g. Paris"
              icon={<MapPin className="h-4.5 w-4.5 text-emerald-500" />}
            />

            <InputFieldComponent
              id="form-country"
              label="Country Location"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              error={errors.country}
              placeholder="e.g. France"
              icon={<MapPin className="h-4.5 w-4.5 text-emerald-500" />}
            />
          </div>

          <div>
            <label
              htmlFor="form-description"
              className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5"
            >
              Detailed Listing Description
            </label>
            <div className="relative rounded-lg shadow-xs">
              <div className="absolute top-3 left-3 pointer-events-none text-gray-400">
                <AlignLeft className="h-4.5 w-4.5" />
              </div>
              <textarea
                id="form-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Give a thorough depiction of high-speed Wi-Fi, proximity to public transportation, surrounding amenities, parking configurations, etc."
                className={`block w-full rounded-lg border text-sm pl-10 pr-4 py-2.5 bg-gray-50 text-gray-900 border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all duration-200 resize-none
                  ${errors.description ? "border-red-300 bg-red-50/50" : ""}
                `}
              />
            </div>
            {errors.description && (
              <p className="mt-1.5 text-xs text-red-600 font-medium">{errors.description}</p>
            )}
          </div>

          {/* Picture Gallery with file upload and image links */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Property Image Gallery
              </label>
              
              {/* Tab toggles */}
              <div className="flex p-0.5 bg-gray-100 rounded-lg border border-gray-200/50">
                <button
                  type="button"
                  onClick={() => setImageInputMode("upload")}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                    imageInputMode === "upload" 
                      ? "bg-white text-emerald-800 shadow-xs" 
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  <Upload className="h-3 w-3" />
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode("link")}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                    imageInputMode === "link" 
                      ? "bg-white text-emerald-800 shadow-xs" 
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  <Link className="h-3 w-3" />
                  Image Link URL
                </button>
              </div>
            </div>

            {imageInputMode === "upload" ? (
              <div className="mb-3">
                <label className="relative border-2 border-dashed border-gray-200 hover:border-emerald-500/60 bg-gray-50/50 hover:bg-emerald-50/10 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition-all">
                  <Upload className="h-6 w-6 text-emerald-600 mb-2 animate-bounce" />
                  <span className="text-xs font-bold text-gray-700">Click to select property image</span>
                  <span className="text-[10px] text-gray-400 mt-1">Supports JPG, PNG, WEBP (max 8MB)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {uploadError && (
                  <p className="text-[11px] text-red-600 font-medium mt-1.5">{uploadError}</p>
                )}
              </div>
            ) : (
              <div className="flex gap-2 mb-3">
                <div className="relative flex-1 rounded-lg shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <ImageIcon className="h-4.5 w-4.5" />
                  </div>
                  <input
                    type="url"
                    id="form-image-input"
                    value={imageInput}
                    onChange={(e) => setImageInput(e.target.value)}
                    placeholder="https://images.unsplash.com/... or paste image link"
                    className="block w-full rounded-lg border text-sm pl-10 pr-4 py-2.5 bg-gray-50 text-gray-900 border-gray-200 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddImageUrl();
                      }
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  id="btn-add-image"
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Add URL
                </button>
              </div>
            )}

            {/* Added image thumbnails preview with delete button */}
            {imageUrls.length > 0 ? (
              <div className="grid grid-cols-4 gap-2 border border-gray-100 rounded-xl p-3 bg-gray-50/50">
                {imageUrls.map((url, idx) => (
                  <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200">
                    <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImageUrl(idx)}
                      className="absolute top-1 right-1 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors cursor-pointer shadow-xs"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-gray-400 italic">
                No images added yet. Upload local images or add image links to showcase your property.
              </p>
            )}
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              id="form-submit-btn"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow transition-all duration-150 cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {isSubmitting ? "Processing..." : propertyToEdit ? "Update Listing" : "Deploy Listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
