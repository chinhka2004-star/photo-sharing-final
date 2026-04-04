import React from "react";
import { AppBar, Toolbar, Typography, Box, FormControlLabel, Checkbox } from "@mui/material";
import { Routes, Route, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { AdvancedFeaturesContext } from "../../App";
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
    const STUDENT_NAME = "My Name";
    const { advancedFeatures, setAdvancedFeatures } = React.useContext(AdvancedFeaturesContext);

    return (
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar style={{ justifyContent: 'space-between' }}>
          <Box display="flex" alignItems="center">
             <Typography variant="h5" color="inherit" style={{ marginRight: '20px' }}>
               {STUDENT_NAME}
             </Typography>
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
            <Routes>
              <Route path="/users/:userId" element={<TopBarContext isPhotos={false} />} />
              <Route path="/photos/:userId" element={<TopBarContext isPhotos={true} />} />
              <Route path="*" element={<Typography variant="h5" color="inherit">Please select a user</Typography>} />
            </Routes>
          </Box>
        </Toolbar>
      </AppBar>
    );
}

export default TopBar;
