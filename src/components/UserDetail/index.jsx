import React from "react";
import { Typography, Paper, Button } from "@mui/material";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

/**
 * Define UserDetail, a React component of Project 4.
 */
function UserDetail() {
    const { userId } = useParams();
    const [user, setUser] = React.useState(null);

    React.useEffect(() => {
        fetchModel(`/user/${userId}`)
            .then(data => setUser(data))
            .catch(err => console.error(err));
    }, [userId]);

    if (!user) return <Typography>Loading...</Typography>;

    return (
        <Paper style={{ padding: '20px' }}>
          <Typography variant="h4">{user.first_name} {user.last_name}</Typography>
          <Typography variant="body1"><strong>Location:</strong> {user.location}</Typography>
          <Typography variant="body1"><strong>Occupation:</strong> {user.occupation}</Typography>
          <Typography variant="body1"><strong>Description:</strong> {user.description}</Typography>
          <Button variant="contained" component={Link} to={`/photos/${user._id}`} style={{ marginTop: '20px' }}>
             View Photos
          </Button>
        </Paper>
    );
}

export default UserDetail;
