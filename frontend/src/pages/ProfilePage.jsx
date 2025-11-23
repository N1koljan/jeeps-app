import { useState } from "react";
import {
  MdEdit,
  MdSettings,
  MdFeedback,
  MdLogout,
  MdChevronRight,
  MdClose,
  MdStar,
} from "react-icons/md";
import Navbar from "../components/layout/Navbar";
import "./ProfilePage.css";

const ProfilePage = () => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // User data
  const [userData, setUserData] = useState({
    name: "John Doe",
    email: "johndoe@gmail.com",
    initials: "JD",
  });

  // Form states
  const [editForm, setEditForm] = useState({
    name: userData.name,
    email: userData.email,
  });

  const [settings, setSettings] = useState({
    pushNotifications: true,
    darkMode: false,
  });

  // Activity data - default to 0
  const activityData = {
    favoriteRoutes: 0,
    reviewsGiven: 0,
    routesSearched: 0,
  };

  // Feedback history - empty by default
  const feedbackHistory = [];

  // Sample data for testing (uncomment to see with data)
  // const feedbackHistory = [
  //   {
  //     id: 1,
  //     route: '9G - Colon to Basak',
  //     comment: 'Clean jeepney, good driver!',
  //     rating: 5,
  //     date: '2025-01-15'
  //   },
  //   {
  //     id: 2,
  //     route: '62B - Pit-os - Talamban',
  //     comment: 'On time but a bit crowded',
  //     rating: 4,
  //     date: '2025-01-13'
  //   },
  //   {
  //     id: 3,
  //     route: '',
  //     comment: 'Very helpful conductor',
  //     rating: 5,
  //     date: '2025-01-13'
  //   }
  // ];

  const handleEditProfile = (e) => {
    e.preventDefault();
    setUserData({
      ...userData,
      name: editForm.name,
      email: editForm.email,
      initials: editForm.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase(),
    });
    setShowEditModal(false);
  };

  const handleSaveSettings = () => {
    // Save settings logic here
    setShowSettingsModal(false);
  };

  const handleLogout = () => {
    // Logout logic here
    console.log("Logging out...");
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <MdStar
        key={`star-${index}`}
        className={index < rating ? "star-filled" : "star-empty"}
      />
    ));
  };

  return (
    <div className="profile-page">
      <Navbar />

      {/* Header Section */}
      <div className="profile-header">
        <div className="profile-header-content">
          <h1 className="profile-title">
            <span className="profile-icon">👤</span> My Profile
          </h1>
          <p className="profile-subtitle">
            Manage your account and preferences
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-content">
        <div className="profile-container">
          {/* User Card */}
          <div className="user-card">
            <div className="user-avatar">{userData.initials}</div>
            <div className="user-info">
              <h2 className="user-name">{userData.name}</h2>
              <p className="user-email">{userData.email}</p>
            </div>
            <button
              className="edit-profile-btn"
              onClick={() => {
                setEditForm({ name: userData.name, email: userData.email });
                setShowEditModal(true);
              }}
            >
              <MdEdit /> Edit Profile
            </button>
          </div>

          <div className="profile-grid">
            {/* Account Settings Section */}
            <div className="profile-section">
              <h3 className="section-title">Account Settings</h3>
              <div className="settings-list">
                <button
                  className="setting-item"
                  onClick={() => setShowSettingsModal(true)}
                >
                  <div className="setting-item-left">
                    <MdSettings className="setting-icon" />
                    <span>Settings</span>
                  </div>
                  <MdChevronRight className="chevron-icon" />
                </button>
                <button
                  className="setting-item"
                  onClick={() => setShowFeedbackModal(true)}
                >
                  <div className="setting-item-left">
                    <MdFeedback className="setting-icon" />
                    <span>My Feedback</span>
                  </div>
                  <MdChevronRight className="chevron-icon" />
                </button>
              </div>
            </div>

            {/* Activity Section */}
            <div className="profile-section">
              <h3 className="section-title">Activity</h3>
              <div className="activity-list">
                <div className="activity-item">
                  <span className="activity-label">Favorite Routes</span>
                  <span className="activity-value">
                    {activityData.favoriteRoutes}
                  </span>
                </div>
                <div className="activity-item">
                  <span className="activity-label">Reviews Given</span>
                  <span className="activity-value">
                    {activityData.reviewsGiven}
                  </span>
                </div>
                <div className="activity-item">
                  <span className="activity-label">Routes Searched</span>
                  <span className="activity-value">
                    {activityData.routesSearched}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button className="logout-btn" onClick={handleLogout}>
            <MdLogout /> Log Out
          </button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowEditModal(false)}
          onKeyDown={(e) => e.key === "Escape" && setShowEditModal(false)}
          role="presentation"
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="edit-profile-title" className="modal-title">
                  Edit Profile
                </h2>
                <p className="modal-subtitle">
                  Update your profile information
                </p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowEditModal(false)}
                aria-label="Close modal"
              >
                <MdClose />
              </button>
            </div>
            <form onSubmit={handleEditProfile} className="modal-form">
              <div className="form-group">
                <label htmlFor="edit-name">Full Name</label>
                <input
                  id="edit-name"
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-email">Email</label>
                <input
                  id="edit-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-save">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowSettingsModal(false)}
          onKeyDown={(e) => e.key === "Escape" && setShowSettingsModal(false)}
          role="presentation"
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="settings-title" className="modal-title">
                  Settings
                </h2>
                <p className="modal-subtitle">Manage your app preferences</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowSettingsModal(false)}
                aria-label="Close modal"
              >
                <MdClose />
              </button>
            </div>
            <div className="settings-content">
              <div className="setting-toggle">
                <div>
                  <h4 id="push-notifications-label">Push Notifications</h4>
                  <p>Receive route updates and alerts</p>
                </div>
                <label
                  className="toggle-switch"
                  htmlFor="push-notifications"
                  aria-labelledby="push-notifications-label"
                >
                  <input
                    id="push-notifications"
                    type="checkbox"
                    checked={settings.pushNotifications}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pushNotifications: e.target.checked,
                      })
                    }
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-toggle">
                <div>
                  <h4 id="dark-mode-label">Dark Mode</h4>
                  <p>Toggle dark theme</p>
                </div>
                <label
                  className="toggle-switch"
                  htmlFor="dark-mode"
                  aria-labelledby="dark-mode-label"
                >
                  <input
                    id="dark-mode"
                    type="checkbox"
                    checked={settings.darkMode}
                    onChange={(e) =>
                      setSettings({ ...settings, darkMode: e.target.checked })
                    }
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn-cancel"
                onClick={() => setShowSettingsModal(false)}
              >
                Cancel
              </button>
              <button className="btn-save" onClick={handleSaveSettings}>
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback History Modal */}
      {showFeedbackModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowFeedbackModal(false)}
          onKeyDown={(e) => e.key === "Escape" && setShowFeedbackModal(false)}
          role="presentation"
        >
          <div
            className="modal-content modal-large"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="feedback-title" className="modal-title">
                  My Feedback History
                </h2>
                <p className="modal-subtitle">
                  Reviews and feedback you've submitted
                </p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowFeedbackModal(false)}
                aria-label="Close modal"
              >
                <MdClose />
              </button>
            </div>
            <div className="feedback-list">
              {feedbackHistory.length === 0 ? (
                <div className="no-feedback">
                  <p className="no-feedback-text">No feedback yet</p>
                  <p className="no-feedback-subtext">
                    Your reviews and feedback will appear here
                  </p>
                </div>
              ) : (
                <>
                  {feedbackHistory.map((feedback) => (
                    <div key={feedback.id} className="feedback-item">
                      {feedback.route && (
                        <h4 className="feedback-route">{feedback.route}</h4>
                      )}
                      <p className="feedback-comment">{feedback.comment}</p>
                      <div className="feedback-footer">
                        <span className="feedback-date">{feedback.date}</span>
                        <div className="feedback-rating">
                          {renderStars(feedback.rating)}
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
