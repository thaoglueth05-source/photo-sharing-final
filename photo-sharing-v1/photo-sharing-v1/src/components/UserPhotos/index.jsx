import React, { useState, useEffect } from "react";
import {
  Typography,
  Card,
  CardContent,
  CardMedia,
  Box,
  Divider,
  TextField,
  Button,
} from "@mui/material";
import { Link, useParams } from "react-router-dom";
import "./styles.css";
import fetchModel, { BACKEND_URL } from "../../lib/fetchModelData";

function UserPhotos({ loggedInUser }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [user, setUser] = useState(null);
  const [newComments, setNewComments] = useState({}); // photoId -> comment text

  const loadPhotos = () => {
    fetchModel(`/api/photo/photosOfUser/${userId}`)
      .then((data) => {
        if (data) setPhotos(data);
      })
      .catch(() => setPhotos([]));
  };

  useEffect(() => {
    loadPhotos();
    fetchModel(`/api/user/${userId}`)
      .then((data) => setUser(data))
      .catch(() => setUser(null));
  }, [userId]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleString();
  };

  const handleCommentChange = (photoId, text) => {
    setNewComments((prev) => ({ ...prev, [photoId]: text }));
  };

  const handleAddComment = async (photoId) => {
    const commentText = newComments[photoId]?.trim();
    if (!commentText) return;

    try {
      await fetchModel(`/commentsOfPhoto/${photoId}`, {
        method: "POST",
        body: JSON.stringify({ comment: commentText }),
      });
      // Clear input and reload photos to show new comment
      setNewComments((prev) => ({ ...prev, [photoId]: "" }));
      loadPhotos();
    } catch (err) {
      alert("Failed to add comment: " + (err.message || "Error"));
    }
  };

  if (!photos || photos.length === 0) {
    return <Typography>No photos for this user or loading...</Typography>;
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" gutterBottom>
        Photos of {user?.first_name} {user?.last_name}
      </Typography>

      {photos.map((photo) => (
        <Card key={photo._id} sx={{ mb: 4, maxWidth: 600 }}>
          <CardMedia
            component="img"
            image={`${BACKEND_URL}/images/${photo.file_name}`}
            alt="photo"
            sx={{ maxHeight: 400, objectFit: "contain" }}
          />
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Posted: {formatDate(photo.date_time)}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6">Comments</Typography>
            {photo.comments && photo.comments.length > 0 ? (
              photo.comments.map((comment) => (
                <Box key={comment._id} sx={{ mt: 1, pl: 2 }}>
                  <Typography variant="body2">
                    <Link to={`/users/${comment.user?._id || comment.user_id}`}>
                      {comment.user?.first_name} {comment.user?.last_name}
                    </Link>
                    {" — "}
                    {formatDate(comment.date_time)}
                  </Typography>
                  <Typography variant="body1">{comment.comment}</Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No comments yet.
              </Typography>
            )}

            {loggedInUser && (
              <Box sx={{ mt: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Add a comment..."
                  value={newComments[photo._id] || ""}
                  onChange={(e) => handleCommentChange(photo._id, e.target.value)}
                  multiline
                  maxRows={3}
                />
                <Button
                  variant="contained"
                  size="small"
                  sx={{ mt: 1 }}
                  onClick={() => handleAddComment(photo._id)}
                  disabled={!newComments[photo._id]?.trim()}
                >
                  Add Comment
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export default UserPhotos;