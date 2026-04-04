import React, { useState, useEffect, useContext } from "react";
import { Typography, Card, CardContent, CardMedia, CardHeader, Button } from "@mui/material";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { AdvancedFeaturesContext } from "../../App";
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

    useEffect(() => {
        fetchModel(`/photosOfUser/${userId}`)
            .then(data => setPhotos(data))
            .catch(err => console.error(err));
    }, [userId]);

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
             image={`/images/${photo.file_name}`}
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
