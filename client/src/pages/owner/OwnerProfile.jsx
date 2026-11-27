import React, { useEffect, useState } from "react";
import OwnerLayout from "../../components/OwnerLayout";
import api from "../../api/axios";
import { toast } from "react-toastify";
import { FaStore, FaLock, FaSave } from "react-icons/fa";

const CUISINE_OPTIONS = ["Indian", "Italian", "Chinese", "Mexican", "Japanese"];

const OwnerProfile = () => {
  const [profile, setProfile] = useState({
    name: "",
    description: "",
    location: "",
    cuisines: [],
    image: "",
    deliveryTimeMins: 30,
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get("/restaurant/owner/profile");
        if (res.data) {
          setProfile({
            name: res.data.name || "",
            description: res.data.description || "",
            location: res.data.location || "",
            cuisines: res.data.cuisines || [],
            image: res.data.image || "",
            deliveryTimeMins: res.data.deliveryTimeMins || 30,
          });
        }
      } catch (err) {
        console.error("Error fetching restaurant profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleCuisineToggle = (c) => {
    setProfile((prev) => {
      const exists = prev.cuisines.includes(c);
      return {
        ...prev,
        cuisines: exists ? prev.cuisines.filter((x) => x !== c) : [...prev.cuisines, c],
      };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);

    try {
      await api.put("/restaurant/owner/profile", profile);
      toast.success("Restaurant profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      await api.put("/restaurant/owner/change-password", {
        currentPassword,
        newPassword,
      });
      toast.success("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Incorrect current password.");
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <OwnerLayout title="Restaurant Settings & Security">
      <div className="mb-6">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Restaurant Settings</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Update restaurant brand details, delivery estimates, and owner account password
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <span className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Restaurant Details Form */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-xs border border-gray-200">
            <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-3">
              <FaStore className="text-orange-500" />
              <h3 className="font-bold text-gray-900 text-base">Store Profile & Information</h3>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Restaurant Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Delivery Time (Minutes)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    value={profile.deliveryTimeMins}
                    onChange={(e) => setProfile({ ...profile, deliveryTimeMins: e.target.value })}
                    className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Location / Address
                </label>
                <input
                  type="text"
                  required
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={profile.description}
                  onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                  placeholder="Tell customers about your kitchen, chef specialties, or ingredients..."
                  className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                ></textarea>
              </div>

              {/* Cuisines Checkboxes */}
              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Featured Cuisines
                </label>
                <div className="flex flex-wrap gap-2">
                  {CUISINE_OPTIONS.map((c) => {
                    const isSelected = profile.cuisines.includes(c);
                    return (
                      <button
                        type="button"
                        key={c}
                        onClick={() => handleCuisineToggle(c)}
                        className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition ${
                          isSelected
                            ? "bg-orange-500 text-white shadow-xs"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Banner / Storefront Image URL
                </label>
                <input
                  type="url"
                  value={profile.image}
                  onChange={(e) => setProfile({ ...profile, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-md shadow-orange-500/20 cursor-pointer flex items-center gap-2"
                >
                  <FaSave />
                  <span>{savingProfile ? "Saving..." : "Save Profile"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Panel */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-200 h-fit">
            <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-3">
              <FaLock className="text-gray-700" />
              <h3 className="font-bold text-gray-900 text-base">Change Password</h3>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  New Password (min. 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full bg-gray-900 hover:bg-black text-white font-bold py-2.5 px-4 rounded-xl transition shadow-xs cursor-pointer"
                >
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
};

export default OwnerProfile;
