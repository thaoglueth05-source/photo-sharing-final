import React, { useState, useEffect } from "react";
import { Typography, Card, CardContent, CardMedia, Box } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import fetchModel, { BACKEND_URL } from "../../lib/fetchModelData";

function UserComments() {
  const { userId } = useParams();
  const [comments, setComments] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchModel(`/api/user/${userId}/comments`).then((data) => {
      if (data) setComments(data);
    });
    fetchModel(`/api/user/${userId}`).then((data) => setUser(data));
  }, [userId]);

  if (!comments.length) {
    return <Typography sx={{ p: 3 }}>No comments found for this user.</Typography>;
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" gutterBottom>
        Comments by {user?.first_name} {user?.last_name}
      </Typography>

      {comments.map((item) => (
        <Card key={item._id} sx={{ mb: 3, display: "flex", maxWidth: 600 }}>
          <CardMedia
            component="img"
            sx={{ width: 120, objectFit: "cover" }}
            image={`${BACKEND_URL}/images/${item.photo.file_name}`}
            alt="thumbnail"
          />
          <CardContent sx={{ flex: 1 }}>
            <Typography variant="body1" gutterBottom>
              {item.comment}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {new Date(item.date_time).toLocaleString()}
            </Typography>
            <Link to={`/photos/${item.photo.user_id}`}>
              <Typography variant="body2" sx={{ mt: 1, color: "primary.main" }}>
                View photo
              </Typography>
            </Link>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export default UserComments;