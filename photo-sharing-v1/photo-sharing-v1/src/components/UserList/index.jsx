import React, { useState, useEffect } from "react";
import { List, ListItem, ListItemText, Divider, Typography, Chip, Box } from "@mui/material";
import { Link } from "react-router-dom";
import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList({ isLoggedIn }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!isLoggedIn) {
      setUsers([]);
      return;
    }
    fetchModel("/api/user/list")
      .then((data) => {
        if (data) setUsers(data);
      })
      .catch(() => setUsers([]));
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div>
        <Typography variant="h6" sx={{ p: 2 }}>
          Users
        </Typography>
        <Typography sx={{ p: 2 }} color="text.secondary">
          Please login to see users.
        </Typography>
      </div>
    );
  }

  return (
    <div>
      <Typography variant="h6" sx={{ p: 2 }}>
        Users
      </Typography>
      <List component="nav">
        {users.map((user) => (
          <React.Fragment key={user._id}>
            <ListItem
              button
              component={Link}
              to={`/users/${user._id}`}
              sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <ListItemText primary={`${user.first_name} ${user.last_name}`} />
              <Box sx={{ display: "flex", gap: 1 }}>
                <Chip
                  label={user.photoCount || 0}
                  size="small"
                  sx={{ backgroundColor: "#4caf50", color: "white", fontWeight: "bold" }}
                />
                <Chip
                  label={user.commentCount || 0}
                  size="small"
                  component={Link}
                  to={`/comments/${user._id}`}
                  clickable
                  sx={{ backgroundColor: "#f44336", color: "white", fontWeight: "bold" }}
                  onClick={(e) => e.stopPropagation()}
                />
              </Box>
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}

export default UserList;