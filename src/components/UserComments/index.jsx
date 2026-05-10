import React from "react";
import { Typography, Card, CardContent, CardMedia, CardActionArea } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserComments() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const [comments, setComments] = React.useState(null);

    React.useEffect(() => {
        fetchModel(`/commentsOfUser/${userId}`)
            .then(data => setComments(data))
            .catch(err => console.error(err));
    }, [userId]);

    if (!comments) return <Typography>Loading...</Typography>;
    if (comments.length === 0) return <Typography style={{ padding: "16px" }}>This user has not authored any comments.</Typography>;

    return (
      <div style={{ padding: "16px" }}>
        <Typography variant="h5" style={{ marginBottom: "20px" }}>Comments Authored By User</Typography>
        {comments.map(c => (
           <Card key={c._id} style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
              <CardActionArea 
                 style={{ width: '100px', height: '100px', flexShrink: 0 }}
                 onClick={() => navigate(`/photos/${c.photo_owner}`)}
              >
                  <CardMedia
                     component="img"
                     image={`/images/${c.photo_file_name}`}
                     alt="Photo thumbnail"
                     style={{ height: '100%', objectFit: 'cover' }}
                  />
              </CardActionArea>
              <CardContent style={{ flexGrow: 1 }}>
                 <Typography variant="body2" color="textSecondary">
                    {new Date(c.date_time).toLocaleString()}
                 </Typography>
                 <Typography 
                    variant="body1" 
                    style={{ cursor: 'pointer', marginTop: '5px' }}
                    onClick={() => navigate(`/photos/${c.photo_owner}`)}
                 >
                    {c.comment}
                 </Typography>
              </CardContent>
           </Card>
        ))}
      </div>
    );
}

export default UserComments;
