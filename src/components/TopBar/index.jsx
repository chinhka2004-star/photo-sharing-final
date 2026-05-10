import React, { useState, useContext } from "react";
import { AppBar, Toolbar, Typography, Box, FormControlLabel, Checkbox, Button, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { Routes, Route, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { AdvancedFeaturesContext, AuthContext } from "../../App";
import axios from "axios";
import "./styles.css";

function TopBarContext({ isPhotos }) {
    const { userId } = useParams();
    const [user, setUser] = React.useState(null);

    React.useEffect(() => {
        if (userId) {
            fetchModel(`/user/${userId}`)
               .then(data => setUser(data))
               .catch(err => console.error(err));
        }
    }, [userId]);

    if (!user) return <Typography variant="h5" color="inherit">Loading...</Typography>;

    return (
        <Typography variant="h5" color="inherit">
            {isPhotos ? `Photos of ${user.first_name} ${user.last_name}` : `${user.first_name} ${user.last_name}`}
        </Typography>
    );
}

/**
 * Define TopBar, a React component of Project 4.
 */
function TopBar () {
    const { advancedFeatures, setAdvancedFeatures } = useContext(AdvancedFeaturesContext);
    const { currentUser, setCurrentUser } = useContext(AuthContext);

    const [uploadOpen, setUploadOpen] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);

    const handleLogout = async () => {
        try {
            await axios.post("/admin/logout");
            setCurrentUser(null);
        } catch (err) {
            console.error("Logout failed", err);
        }
    };

    const handleUpload = async () => {
        if (!uploadFile) return;
        const formData = new FormData();
        formData.append("uploadedphoto", uploadFile);
        try {
            await axios.post("/photos/new", formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setUploadOpen(false);
            setUploadFile(null);
            alert("Photo uploaded successfully!");
        } catch (err) {
            console.error("Upload failed", err);
        }
    };

    return (
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar style={{ justifyContent: 'space-between' }}>
          <Box display="flex" alignItems="center">
             {currentUser ? (
               <Box display="flex" alignItems="center" mr={3}>
                 <Typography variant="h6" color="inherit" style={{ marginRight: '15px' }}>
                   Hi {currentUser.first_name}
                 </Typography>
                 <Button color="inherit" variant="outlined" style={{ marginRight: '10px' }} onClick={() => setUploadOpen(true)}>Add Photo</Button>
                 <Button color="inherit" variant="outlined" onClick={handleLogout}>Logout</Button>
               </Box>
             ) : (
               <Typography variant="h6" color="inherit" style={{ marginRight: '20px' }}>
                 Please Login
               </Typography>
             )}

             <FormControlLabel
                control={
                   <Checkbox 
                      checked={advancedFeatures}
                      onChange={(e) => setAdvancedFeatures(e.target.checked)}
                      name="advancedFeatures"
                      style={{ color: 'white' }}
                   />
                }
                label="Enable Advanced Features"
             />
          </Box>
          <Box>
            {currentUser && (
              <Routes>
                <Route path="/users/:userId" element={<TopBarContext isPhotos={false} />} />
                <Route path="/photos/:userId" element={<TopBarContext isPhotos={true} />} />
                <Route path="*" element={<Typography variant="h5" color="inherit">Please select a user</Typography>} />
              </Routes>
            )}
          </Box>
        </Toolbar>

        {/* Upload Photo Dialog */}
        <Dialog open={uploadOpen} onClose={() => setUploadOpen(false)}>
            <DialogTitle>Upload a New Photo</DialogTitle>
            <DialogContent>
                <input type="file" accept="image/*" onChange={e => setUploadFile(e.target.files[0])} />
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setUploadOpen(false)} color="primary">Cancel</Button>
                <Button onClick={handleUpload} color="primary" variant="contained" disabled={!uploadFile}>Upload</Button>
            </DialogActions>
        </Dialog>
      </AppBar>
    );
}

export default TopBar;
