import React, { useRef } from "react";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import "./styles.css";
import fetchModel, { BACKEND_URL } from "../../lib/fetchModelData";

function TopBar({ loggedInUser, onLogout }) {
  const location = useLocation();
  const { userId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  let rightContent = "Photo Sharing App";

  if (loggedInUser && location.pathname.startsWith("/users/") && userId) {
    // We could fetch user, but for simplicity show generic or pass more
    rightContent = "User Details";
  } else if (loggedInUser && location.pathname.startsWith("/photos/") && userId) {
    rightContent = "Photos";
  }

  const handleLogout = async () => {
    try {
      await fetchModel("/admin/logout", { method: "POST" });
    } catch (e) {
      console.error(e);
    }
    onLogout();
    navigate("/");
  };

  const handleAddPhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("uploadedphoto", file);

    try {
      const result = await fetchModel("/photos/new", {
        method: "POST",
        body: formData,
      });
      if (result && result._id) {
        alert("Photo uploaded successfully!");
        // Navigate to own photos to see it
        if (loggedInUser) {
          navigate(`/photos/${loggedInUser._id}`);
          // Force refresh by navigating
          window.location.reload(); // simple way to refresh photos
        }
      } else {
        alert("Failed to upload photo");
      }
    } catch (err) {
      alert("Upload failed: " + (err.message || "Unknown error"));
    }
    // Reset input
    e.target.value = "";
  };

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar>
        <Typography variant="h6" color="inherit" sx={{ flexGrow: 1 }}>
          Trần Phương Thảo
        </Typography>

        {loggedInUser ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="h6" color="inherit">
              Hi {loggedInUser.first_name}
            </Typography>
            <Button color="inherit" onClick={handleAddPhotoClick}>
              Add Photo
            </Button>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        ) : (
          <Typography variant="h6" color="inherit">
            Please Login
          </Typography>
        )}

        <Typography variant="h6" color="inherit" sx={{ ml: 2 }}>
          {rightContent}
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;