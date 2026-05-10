import React, { useState, useEffect, useContext } from "react";
import { Typography, Card, CardContent, CardMedia, CardHeader, Button, TextField } from "@mui/material";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import fetchModel, { BACKEND_URL } from "../../lib/fetchModelData";
import { AdvancedFeaturesContext } from "../../App";
import axios from "axios";
import "./styles.css";

/**
 * Define UserPhotos, a React component of Project 4.
 */
function UserPhotos () {
    const { userId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [photos, setPhotos] = useState(null);
    const { advancedFeatures } = useContext(AdvancedFeaturesContext);
    const [commentTexts, setCommentTexts] = useState({});

    const loadPhotos = () => {
        fetchModel(`/photosOfUser/${userId}`)
            .then(data => setPhotos(data))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        loadPhotos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId]);

    const submitComment = async (photoId) => {
       const text = commentTexts[photoId];
       if (!text || text.trim() === "") return;
       try {
           await axios.post(`/commentsOfPhoto/${photoId}`, { comment: text });
           setCommentTexts(prev => ({ ...prev, [photoId]: "" }));
           loadPhotos(); // Refresh comments
       } catch(err) {
           console.error("Failed to post comment", err);
       }
    };

    const getCurrentPhotoIndex = () => {
        const searchParams = new URLSearchParams(location.search);
        const p = parseInt(searchParams.get("photoId"), 10);
        return isNaN(p) ? 0 : p;
    };

    const currentPhotoIdx = getCurrentPhotoIndex();

    if (!photos) return <Typography>Loading...</Typography>;
    if (photos.length === 0) return <Typography>No photos found.</Typography>;

    const renderPhoto = (photo) => (
       <Card key={photo._id} style={{ marginBottom: '20px' }}>
          <CardHeader 
             title={`Uploaded on ${new Date(photo.date_time).toLocaleString()}`} 
          />
          <CardMedia
             component="img"
             image={`${BACKEND_URL}/images/${photo.file_name}`}
             alt="User photo"
          />
          <CardContent>
             <Typography variant="h6">Comments</Typography>
             {photo.comments ? photo.comments.map(comment => (
                <div key={comment._id} style={{ marginTop: '10px', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
                    <Typography variant="body2" color="textSecondary">
                        {new Date(comment.date_time).toLocaleString()}
                    </Typography>
                    <Typography variant="body1">
                        <Link to={`/users/${comment.user._id}`}>
                            {comment.user.first_name} {comment.user.last_name}
                        </Link>: {comment.comment}
                    </Typography>
                </div>
             )) : <Typography variant="body2">No comments.</Typography>}
             
             <div style={{ marginTop: '15px', display: 'flex' }}>
                <TextField 
                   size="small" 
                   fullWidth 
                   variant="outlined" 
                   placeholder="Add a comment..." 
                   value={commentTexts[photo._id] || ""}
                   onChange={e => setCommentTexts(prev => ({ ...prev, [photo._id]: e.target.value }))}
                />
                <Button variant="contained" color="primary" style={{ marginLeft: '10px' }} onClick={() => submitComment(photo._id)}>
                   Post
                </Button>
             </div>
          </CardContent>
       </Card>
    );

    if (advancedFeatures) {
       const photo = photos[currentPhotoIdx];
       return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
               <Button 
                   variant="contained" 
                   disabled={currentPhotoIdx === 0}
                   onClick={() => navigate(`/photos/${userId}?photoId=${currentPhotoIdx - 1}`)}
               >
                   Previous
               </Button>
               <Typography variant="h6">{currentPhotoIdx + 1} of {photos.length}</Typography>
               <Button 
                   variant="contained" 
                   disabled={currentPhotoIdx === photos.length - 1}
                   onClick={() => navigate(`/photos/${userId}?photoId=${currentPhotoIdx + 1}`)}
               >
                   Next
               </Button>
            </div>
            {photo && renderPhoto(photo)}
          </div>
       );
    }

    return (
      <div>
        {photos.map(photo => renderPhoto(photo))}
      </div>
    );
}

export default UserPhotos;
